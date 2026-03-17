# API Documentation - Hệ thống BookStore Microservices

Hệ thống Bookstore được xây dựng theo kiến trúc Microservices, trong đó mỗi dịch vụ phụ trách một domain riêng và giao tiếp với nhau thông qua REST API.

- **Base URL (local):** `http://localhost:<port>`
- **Content-Type mặc định:** `application/json`

---

## 1. API Gateway (Port 8000)

API Gateway đóng vai trò entry point duy nhất cho toàn bộ hệ thống. Gateway chịu trách nhiệm xử lý session, xác thực người dùng và chuyển tiếp request đến các microservice phía sau.

**Authentication:**
- **GET /login/** : Hiển thị trang đăng nhập.
- **POST /login/** : Đăng nhập bằng email và password. Tạo session với customer_id, customer_name, jwt_token và user_role, sau đó redirect về trang chủ.
- **GET /register/** : Hiển thị trang đăng ký.
- **POST /register/** : Đăng ký tài khoản mới. Gateway gọi Customer Service tạo customer và gọi Auth Service đăng ký xác thực.
- **GET /logout/** : Xóa session và chuyển về trang đăng nhập.

**Shop APIs:**
- **GET /** : Trang chủ hiển thị danh sách sách từ Book Service.
- **POST /add-to-cart/{book_id}/** : Thêm sách vào giỏ hàng.
- **GET /cart/** : Hiển thị giỏ hàng của người dùng.
- **POST /checkout/** : Đặt hàng, gọi Order Service kích hoạt Saga transaction và xóa giỏ hàng sau khi thành công.
- **GET /my-orders/** : Hiển thị lịch sử đơn hàng.
- **GET /book/{book_id}/** : Hiển thị chi tiết sách và danh sách đánh giá.
- **POST /add-review/{book_id}/** : Gửi đánh giá cho sách (rating 1-5 và comment).

**Admin Panel:**
- **GET /admin-panel/** : Trang quản trị cho admin/manager/staff. Tổng hợp dữ liệu từ nhiều service.
- **POST /admin/books/add/** : Thêm sách mới.
- **POST /admin/books/{book_id}/edit/** : Cập nhật thông tin sách.
- **POST /admin/books/{book_id}/delete/** : Xóa sách.

---

## 2. Customer Service (Port 8001)

Quản lý thông tin khách hàng và xác thực. Dữ liệu lưu trữ bằng SQLite.

- **POST /api/customers/** : Đăng ký tài khoản khách hàng mới. Hệ thống tự động hash password và tạo giỏ hàng.
- **POST /api/customers/login/** : Đăng nhập với email và password.
- **GET /api/customers/{id}/** : Lấy thông tin chi tiết khách hàng.
- **GET /api/customers/** : Lấy danh sách tất cả khách hàng (dành cho admin).
- **GET /health/** : Kiểm tra trạng thái service.

---

## 3. Staff Service (Port 8002)

Service quản lý nhân viên và quyền truy cập của staff.

- **POST /api/staff/** : Đăng ký tài khoản nhân viên mới.
- **POST /api/staff/login/** : Đăng nhập cho nhân viên.
- **GET /api/staff/** : Lấy danh sách nhân viên.
- **GET /health/** : Kiểm tra trạng thái service.

---

## 4. Manager Service (Port 8003)

Service quản lý thông tin người quản lý và quyền admin.

- **POST /api/managers/** : Đăng ký tài khoản quản lý mới.
- **GET /api/managers/** : Lấy danh sách quản lý.
- **GET /health/** : Kiểm tra trạng thái service.

---

## 5. Book Service (Port 8004)

Quản lý danh mục sách. Dữ liệu được lưu bằng in-memory dictionary.

- **GET /api/books/** : Lấy danh sách tất cả sách.
- **POST /api/books/** : Thêm sách mới (yêu cầu staff). Bao gồm title, author, isbn, description, price, stock_quantity, category.
- **GET /api/books/{id}/** : Lấy thông tin chi tiết một cuốn sách.
- **PUT /api/books/{id}/** : Cập nhật thông tin sách (partial update).
- **DELETE /api/books/{id}/** : Xóa sách khỏi hệ thống.
- **GET /api/books/search/?q={query}** : Tìm kiếm sách theo từ khóa.
- **GET /api/books/by_category/?category={category}** : Lọc sách theo category.
- **GET /health/** : Kiểm tra trạng thái service.

---

## 6. Catalog Service (Port 8005)

Service hỗ trợ duyệt và tìm kiếm catalog sách.

- **GET /api/catalog/** : Duyệt danh mục sách.
- **GET /api/catalog/search/?q={query}** : Tìm kiếm trong catalog theo từ khóa hoặc category.
- **GET /api/catalog/{book_id}/** : Lấy chi tiết sách từ catalog.
- **GET /health/** : Kiểm tra trạng thái service.

---

## 7. Cart Service (Port 8006)

Quản lý giỏ hàng của khách hàng. Dữ liệu lưu bằng in-memory dictionary.

- **POST /api/carts/** : Tạo giỏ hàng trống cho khách hàng.
- **GET /api/carts/customer/{customer_id}/** : Lấy toàn bộ sản phẩm trong giỏ hàng.
- **POST /api/items/** : Thêm sách vào giỏ hàng. Service gọi Book Service để lấy thông tin sách.
- **PUT /api/items/{item_id}/** : Cập nhật số lượng sản phẩm trong giỏ.
- **DELETE /api/items/{item_id}/** : Xóa một sản phẩm khỏi giỏ hàng.
- **DELETE /api/carts/{customer_id}/clear/** : Xóa toàn bộ giỏ hàng (thường sau khi checkout thành công).
- **GET /health/** : Kiểm tra trạng thái service.

---

## 8. Order Service (Port 8007)

Điều phối quá trình tạo đơn hàng thông qua Saga Pattern.

- **POST /api/orders/** : Tạo đơn hàng mới từ giỏ hàng. Quy trình bao gồm: tạo order PENDING, gọi Pay Service reserve, gọi Ship Service reserve. Nếu thành công chuyển sang CONFIRMED.
- **GET /api/orders/** : Lấy danh sách đơn hàng, có thể filter theo customer_id.
- **GET /api/orders/{id}/** : Lấy chi tiết đơn hàng.
- **GET /api/orders/customer/{customer_id}/** : Lấy lịch sử đơn hàng của khách.
- **GET /health/** : Kiểm tra trạng thái service.

---

## 9. Payment Service (Port 8008)

Xử lý thanh toán trong Saga transaction.

- **POST /api/payments/** : Xử lý thanh toán cho đơn hàng.
- **POST /api/payments/reserve/** : Tạm giữ số tiền cho đơn hàng (được gọi trong Saga).
- **POST /api/payments/confirm/** : Xác nhận thanh toán khi đơn hàng thành công.
- **POST /api/payments/cancel/** : Hủy reservation khi đơn hàng thất bại.
- **GET /api/payments/{id}/** : Kiểm tra trạng thái thanh toán.
- **GET /health/** : Kiểm tra trạng thái service.

---

## 10. Shipping Service (Port 8009)

Xử lý vận chuyển trong Saga transaction.

- **POST /api/shipments/** : Tạo lịch giao hàng mới.
- **POST /api/shipments/reserve/** : Đặt chỗ vận chuyển cho đơn hàng (được gọi trong Saga).
- **POST /api/shipments/confirm/** : Xác nhận giao hàng khi đơn hàng thành công.
- **POST /api/shipments/cancel/** : Hủy vận chuyển khi đơn hàng thất bại.
- **PUT /api/shipments/{id}/** : Cập nhật trạng thái vận chuyển (pending, processing, shipped, delivered, cancelled).
- **GET /api/shipments/{id}/** : Kiểm tra trạng thái giao hàng.
- **GET /health/** : Kiểm tra trạng thái service.

---

## 11. Rating Service (Port 8010)

Quản lý đánh giá và bình luận sách. Dữ liệu lưu bằng SQLite.

- **GET /api/reviews/** : Lấy danh sách review, có thể lọc theo book_id.
- **POST /api/reviews/** : Tạo đánh giá mới gồm book_id, customer_id, rating (1-5) và comment.
- **GET /health/** : Kiểm tra trạng thái service.

---

## 12. Recommender Service (Port 8011)

Service dự phòng cho hệ thống gợi ý sách bằng AI.

- **GET /api/recommender/** : Endpoint placeholder cho chức năng gợi ý.
- **GET /health/** : Kiểm tra trạng thái service.

**Request:**
```
GET http://localhost:8009/api/shipments/1/
```

---

### 10. Comment-Rate Service (Port 8010)

#### Rate a Book
**Full URL:** `http://localhost:8010/api/ratings/`

**Request:**
```
POST http://localhost:8010/api/ratings/
Content-Type: application/json

{
    "book_id": 1,
    "customer_id": 1,
    "rating": 5,
    "comment": "Excellent book! Highly recommended for Python beginners."
}
```

**Rating Values:** 1-5 (Integer)

#### Get Book Ratings
**Full URL:** `http://localhost:8010/api/ratings/book/{book_id}/`

**Request:**
```
GET http://localhost:8010/api/ratings/book/1/
```

**Response:**
```json
{
    "book_id": 1,
    "average_rating": 4.67,
    "total_ratings": 3,
    "ratings": [
        {
            "id": 1,
            "customer_id": 1,
            "rating": 5,
            "comment": "Excellent book!",
            "created_at": "2026-03-10T11:00:00Z"
        }
    ]
}
```

#### Get Customer Ratings
**Full URL:** `http://localhost:8010/api/ratings/customer/{customer_id}/`

**Request:**
GET /api/ratings/customer/{customer_id}/
**Request:**
```
GET http://localhost:8010/api/ratings/customer/1/
```

---

### 11. Recommender AI Service (Port 8011)

#### Get Personalized Recommendations
**Full URL:** `http://localhost:8011/api/recommendations/customer/{customer_id}/`

**Request:**
```
GET http://localhost:8011/api/recommendations/customer/1/
```

**Response:**
Returns AI-based book recommendations based on:
- Customer's purchase history
- Customer's ratings
- Popular books

#### Get Popular Books
**Full URL:** `http://localhost:8011/api/recommendations/popular/`

**Request:**
```
GET http://localhost:8011/api/recommendations/popular/
```

---

## 📋 Postman Testing Guide

### Import into Postman

You can test all APIs using Postman with the following steps:

#### 1. Create a New Collection
- Open Postman
- Click **New** → **Collection**
- Name it "BookStore Microservices"

#### 2. Add Environment Variables (Optional)
- Click **Environments** → **Create Environment**
- Add variables:
  - `base_url`: `http://localhost:8000`
  - `staff_url`: `http://localhost:8002`
  - `book_url`: `http://localhost:8004`
  - `cart_url`: `http://localhost:8006`
  - `order_url`: `http://localhost:8007`

### Testing Workflow in Postman

#### Test 1: Register Staff and Create Books

**Request 1: Register Staff**
```
POST http://localhost:8002/api/staff/
Content-Type: application/json

{
    "email": "staff@bookstore.com",
    "password": "staff123",
    "first_name": "Jane",
    "last_name": "Manager",
    "phone": "0123456789",
    "role": "staff"
}
```
✅ Save `id` from response (e.g., `staff_id = 1`)

**Request 2: Create First Book**
```
POST http://localhost:8004/api/books/
Content-Type: application/json

{
    "title": "Python Programming",
    "author": "John Smith",
    "isbn": "9781234567890",
    "description": "Learn Python from scratch",
    "price": 299000,
    "stock_quantity": 50,
    "category": "Programming",
    "created_by": 1
}
```
✅ Save `id` from response (e.g., `book_id = 1`)

**Request 3: Create More Books**
```
POST http://localhost:8004/api/books/
Content-Type: application/json

{
    "title": "Clean Code",
    "author": "Robert C. Martin",
    "isbn": "9780132350884",
    "description": "A Handbook of Agile Software Craftsmanship",
    "price": 450000,
    "stock_quantity": 30,
    "category": "Programming",
    "created_by": 1
}
```

**Request 4: Verify Books Created**
```
GET http://localhost:8004/api/books/
```

#### Test 2: Customer Registration and Shopping

**Request 1: Register Customer**
```
POST http://localhost:8001/api/customers/
Content-Type: application/json

{
    "email": "customer@example.com",
    "password": "pass123",
    "first_name": "John",
    "last_name": "Doe",
    "phone": "0987654321",
    "address": "123 Main Street, Hanoi"
}
```
✅ Save `customer.id` from response (e.g., `customer_id = 1`)

**Request 2: Customer Login**
```
POST http://localhost:8001/api/customers/login/
Content-Type: application/json

{
    "email": "customer@example.com",
    "password": "pass123"
}
```

**Request 3: Add Book to Cart**
```
POST http://localhost:8006/api/items/
Content-Type: application/json

{
    "customer_id": 1,
    "book_id": 1,
    "quantity": 2
}
```

**Request 4: View Cart**
```
GET http://localhost:8006/api/carts/customer/1/
```

**Request 5: Create Order (Checkout)**
```
POST http://localhost:8007/api/orders/
Content-Type: application/json

{
    "customer_id": 1,
    "shipping_address": "123 Main Street, Hanoi, Vietnam",
    "payment_method": "credit_card",
    "shipping_method": "standard"
}
```
✅ This automatically creates payment and shipment

**Request 6: View Orders**
```
GET http://localhost:8007/api/orders/customer/1/
```

**Request 7: Rate the Book**
```
POST http://localhost:8010/api/ratings/
Content-Type: application/json

{
    "book_id": 1,
    "customer_id": 1,
    "rating": 5,
    "comment": "Excellent book for Python beginners!"
}
```

---

## Complete User Flow Example (cURL)

### 1. Customer Registration
```bash
curl -X POST http://localhost:8001/api/customers/ \
  -H "Content-Type: application/json" \
  -d '{
    "email": "customer@example.com",
    "password": "pass123",
    "first_name": "John",
    "last_name": "Doe",
    "phone": "0987654321",
    "address": "123 Main Street, Hanoi"
  }'
```

### 2. Staff Creates Books
```bash
curl -X POST http://localhost:8004/api/books/ \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Python Programming",
    "author": "John Smith",
    "isbn": "9781234567890",
    "description": "Learn Python from scratch",
    "price": 299000,
    "stock_quantity": 50,
    "category": "Programming",
    "created_by": 1
  }'
```

### 3. Customer Browses Catalog
```bash
curl http://localhost:8005/api/catalog/
```

### 4. Customer Adds to Cart
```bash
curl -X POST http://localhost:8006/api/items/ \
  -H "Content-Type: application/json" \
  -d '{
    "customer_id": 1,
    "book_id": 1,
    "quantity": 2
  }'
```

### 5. Customer Creates Order
```bash
curl -X POST http://localhost:8007/api/orders/ \
  -H "Content-Type: application/json" \
  -d '{
    "customer_id": 1,
    "shipping_address": "123 Main Street, Hanoi, Vietnam",
    "payment_method": "credit_card",
    "shipping_method": "standard"
  }'
```

### 6. Customer Rates Book
```bash
curl -X POST http://localhost:8010/api/ratings/ \
  -H "Content-Type: application/json" \
  -d '{
    "book_id": 1,
    "customer_id": 1,
    "rating": 5,
    "comment": "Excellent book for Python beginners!"
  }'
```

### 7. Get Recommendations
```bash
curl http://localhost:8011/api/recommendations/customer/1/
```

---

## Error Responses

All services return standard HTTP status codes:
- `200 OK` - Success
- `201 Created` - Resource created
- `400 Bad Request` - Invalid input
- `401 Unauthorized` - Authentication failed
- `404 Not Found` - Resource not found
- `500 Internal Server Error` - Server error
- `503 Service Unavailable` - Service down

Error response format:
```json
{
    "error": "Description of the error"
}
```

---

## Architecture Highlights

### Microservices Principles
1. **Database per Service** - Each service has its own PostgreSQL database
2. **Independent Deployment** - Services can be deployed independently
3. **REST Communication** - Services communicate via REST APIs
4. **Loose Coupling** - Services are independent and fault-tolerant
5. **Fault Isolation** - If one service fails, others continue working

### Inter-Service Communication
- **Customer Service → Cart Service** - Auto-create cart on registration
- **Order Service → Cart Service** - Fetch cart items
- **Order Service → Payment Service** - Trigger payment
- **Order Service → Shipping Service** - Create shipment
- **Catalog Service → Book Service** - Fetch book data
- **Cart Service → Book Service** - Get book prices
- **Recommender Service → Multiple Services** - Aggregate data for AI

### API Gateway Pattern
All external requests go through the API Gateway (port 8000), which routes them to appropriate microservices. This provides:
- Single entry point
- Request routing
- Load balancing capability
- Centralized authentication (future enhancement)

---

## ⚠️ Important Notes for Postman Users

### 1. Content-Type Header
Always include `Content-Type: application/json` for POST/PUT requests:
```
Headers:
Content-Type: application/json
```

### 2. Cart API Endpoint
⚠️ **IMPORTANT:** Use `/api/items/` NOT `/api/carts/items/`
```
✅ Correct: POST http://localhost:8006/api/items/
❌ Wrong:   POST http://localhost:8006/api/carts/items/
```

### 3. Staff Management of Books
- Only staff accounts can create/update/delete books
- Use `created_by` field with the staff ID when creating books
- Save the staff ID from registration response for use in book creation

### 4. Price Format
Prices are in VNĐ (Vietnamese Dong), use integers without decimals:
```json
{
    "price": 299000,    // ✅ Correct (299,000 VNĐ)
    "price": 299000.00  // ❌ Avoid (use integer)
}
```

### 5. Sequential Testing Best Practices
When testing the complete flow:
1. Register Staff → Save `staff_id`
2. Create Books with `created_by: staff_id`
3. Register Customer → Save `customer_id`
4. Add items to cart with `customer_id` and `book_id`
5. Create order with `customer_id`
6. Rate books with `customer_id` and `book_id`

### 6. Database is Empty on First Run
After fresh setup:
- No books exist initially
- Staff must create books first
- Customers can only buy existing books
- Use the "Staff Add Books" workflow above

### 7. Auto-created Resources
Some resources are created automatically:
- ✅ Cart is created when customer registers
- ✅ Payment is created when order is placed
- ✅ Shipment is created when order is placed

---

## Common Issues & Solutions

### Issue: 404 Not Found on `/api/books/`
**Solution:** Make sure you're hitting the correct port:
- Via Gateway: `http://localhost:8000/api/books/`
- Direct: `http://localhost:8004/api/books/`

### Issue: 400 Bad Request on Order Creation
**Cause:** Missing required fields or invalid customer_id
**Solution:** Ensure all required fields are present:
```json
{
    "customer_id": 1,           // Required
    "shipping_address": "...",  // Required
    "payment_method": "...",    // Required
    "shipping_method": "..."    // Required
}
```

### Issue: Empty Books List
**Cause:** No books in database
**Solution:** Register staff and create books first (see Quick Start Guide above)

### Issue: 405 Method Not Allowed on Cart
**Cause:** Using wrong URL `/api/carts/items/`
**Solution:** Use correct URL `/api/items/`

---

## Sample Postman Collection Structure

```
BookStore Microservices/
├── 1. Staff Management/
│   ├── Register Staff
│   └── Staff Login
├── 2. Book Management/
│   ├── Create Book
│   ├── Get All Books
│   ├── Get Book by ID
│   ├── Search Books
│   ├── Update Book
│   └── Delete Book
├── 3. Customer Management/
│   ├── Register Customer
│   ├── Customer Login
│   └── Get Customer Details
├── 4. Shopping Cart/
│   ├── Get Cart
│   ├── Add Item to Cart
│   ├── Update Cart Item
│   ├── Remove Cart Item
│   └── Clear Cart
├── 5. Orders/
│   ├── Create Order
│   ├── Get Order Details
│   └── Get Customer Orders
├── 6. Ratings/
│   ├── Rate a Book
│   ├── Get Book Ratings
│   └── Get Customer Ratings
└── 7. Catalog & Search/
    ├── Browse Catalog
    ├── Search Books
    └── Get Book Details
```

---

## Quick Reference - All Endpoints

| Service | Port | Endpoint | Method | Purpose |
|---------|------|----------|--------|---------|
| Customer | 8001 | `/api/customers/` | POST | Register customer |
| Customer | 8001 | `/api/customers/login/` | POST | Customer login |
| Staff | 8002 | `/api/staff/` | POST | Register staff |
| Staff | 8002 | `/api/staff/login/` | POST | Staff login |
| Book | 8004 | `/api/books/` | POST | Create book (staff) |
| Book | 8004 | `/api/books/` | GET | List all books |
| Book | 8004 | `/api/books/{id}/` | GET | Get book details |
| Book | 8004 | `/api/books/search/?q=` | GET | Search books |
| Cart | 8006 | `/api/items/` | POST | Add to cart |
| Cart | 8006 | `/api/carts/customer/{id}/` | GET | Get customer cart |
| Cart | 8006 | `/api/items/{id}/` | PUT | Update cart item |
| Cart | 8006 | `/api/items/{id}/` | DELETE | Remove from cart |
| Order | 8007 | `/api/orders/` | POST | Create order |
| Order | 8007 | `/api/orders/customer/{id}/` | GET | Get customer orders |
| Rating | 8010 | `/api/ratings/` | POST | Rate a book |
| Rating | 8010 | `/api/ratings/book/{id}/` | GET | Get book ratings |

---

## Testing Checklist

- [ ] Staff can register and login
- [ ] Staff can create books
- [ ] Customer can register (cart auto-created)
- [ ] Customer can login
- [ ] Customer can browse books
- [ ] Customer can add books to cart
- [ ] Customer can view cart
- [ ] Customer can create order (payment & shipment auto-created)
- [ ] Customer can view orders
- [ ] Customer can rate books
- [ ] Book ratings show average and count

---

## Support

For issues or questions:
1. Check this documentation first
2. Review [README.md](README.md) for architecture overview
3. Check [QUICKSTART.md](QUICKSTART.md) for setup instructions
4. Verify all containers are running: `docker-compose ps`
5. Check service logs: `docker-compose logs [service-name]`
