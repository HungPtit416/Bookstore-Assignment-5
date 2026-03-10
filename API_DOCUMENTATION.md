# BookStore Microservices - API Documentation

## Base URLs

### Through API Gateway (Recommended)
- **Base URL:** `http://localhost:8000/api/`
- **Example:** `http://localhost:8000/api/books/`

### Direct Service Access
- **Customer Service:** `http://localhost:8001/api/`
- **Staff Service:** `http://localhost:8002/api/`
- **Manager Service:** `http://localhost:8003/api/`
- **Book Service:** `http://localhost:8004/api/`
- **Catalog Service:** `http://localhost:8005/api/`
- **Cart Service:** `http://localhost:8006/api/`
- **Order Service:** `http://localhost:8007/api/`
- **Payment Service:** `http://localhost:8008/api/`
- **Shipping Service:** `http://localhost:8009/api/`
- **Rating Service:** `http://localhost:8010/api/`
- **Recommender Service:** `http://localhost:8011/api/`

## 🚀 Quick Start Guide - Staff Add Books via Postman

### Step 1: Register Staff Account

**Request:**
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

**Response:**
```json
{
    "id": 1,
    "email": "staff@bookstore.com",
    "first_name": "Jane",
    "last_name": "Manager",
    "phone": "0123456789",
    "role": "staff",
    "is_active": true,
    "created_at": "2026-03-10T08:00:00Z"
}
```

### Step 2: Staff Login (Optional - for verification)

**Request:**
```
POST http://localhost:8002/api/staff/login/
Content-Type: application/json

{
    "email": "staff@bookstore.com",
    "password": "staff123"
}
```

**Response:**
```json
{
    "message": "Login successful",
    "staff_id": 1,
    "email": "staff@bookstore.com",
    "first_name": "Jane",
    "last_name": "Manager",
    "role": "staff"
}
```

### Step 3: Create Books (Use staff_id from registration)

**Request:**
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

**Response:**
```json
{
    "id": 1,
    "title": "Python Programming",
    "author": "John Smith",
    "isbn": "9781234567890",
    "description": "Learn Python from scratch",
    "price": 299000,
    "stock_quantity": 50,
    "category": "Programming",
    "is_available": true,
    "created_by": 1,
    "created_at": "2026-03-10T08:05:00Z"
}
```

### Step 4: Create More Books

**Request:**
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

**More Example Books:**
```
POST http://localhost:8004/api/books/
Content-Type: application/json

{
    "title": "Đắc Nhân Tâm",
    "author": "Dale Carnegie",
    "isbn": "9788935235564",
    "description": "Cuốn sách về nghệ thuật giao tiếp và ứng xử",
    "price": 85000,
    "stock_quantity": 100,
    "category": "Kỹ năng sống",
    "created_by": 1
}
```

```
POST http://localhost:8004/api/books/
Content-Type: application/json

{
    "title": "Sapiens: Lược sử loài người",
    "author": "Yuval Noah Harari",
    "isbn": "9786041134249",
    "description": "Từ khi xuất hiện đến nay, loài người đã trải qua những thay đổi như thế nào?",
    "price": 189000,
    "stock_quantity": 45,
    "category": "Lịch sử",
    "created_by": 1
}
```

---

## Service Endpoints

### 1. Customer Service (Port 8001)

#### Register Customer
**Full URL:** `http://localhost:8001/api/customers/`

**Request:**
```
POST http://localhost:8001/api/customers/

**Request:**
```
POST http://localhost:8001/api/customers/
Content-Type: application/json

{
    "email": "customer@example.com",
    "password": "password123",
    "first_name": "John",
    "last_name": "Doe",
    "phone": "0987654321",
    "address": "123 Main Street, Hanoi"
}
```

**Response:**
```json
{
    "customer": {
        "id": 1,
        "email": "customer@example.com",
        "first_name": "John",
        "last_name": "Doe",
        "phone": "0987654321",
        "address": "123 Main Street, Hanoi"
    },
    "message": "Customer registered successfully and cart created",
    "cart_created": true
}
```

**Note:** Automatically creates a cart for the customer.

#### Customer Login
**Full URL:** `http://localhost:8001/api/customers/login/`

**Request:**
```
POST http://localhost:8001/api/customers/login/
Content-Type: application/json

{
    "email": "customer@example.com",
    "password": "password123"
}
```

**Response:**
```json
{
    "message": "Login successful",
    "id": 1,
    "customer_id": 1,
    "email": "customer@example.com",
    "first_name": "John",
    "last_name": "Doe",
    "phone": "0987654321",
    "address": "123 Main Street, Hanoi"
}
```

#### Get Customer Details
**Full URL:** `http://localhost:8001/api/customers/{id}/`

**Request:**
```
GET http://localhost:8001/api/customers/1/
```

---

### 2. Staff Service (Port 8002)

#### Register Staff
**Full URL:** `http://localhost:8002/api/staff/`

**Request:**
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

#### Staff Login
**Full URL:** `http://localhost:8002/api/staff/login/`

**Request:**
```
POST http://localhost:8002/api/staff/login/
Content-Type: application/json

{
    "email": "staff@bookstore.com",
    "password": "staff123"
}
```

---

### 3. Manager Service (Port 8003)

#### Register Manager
**Full URL:** `http://localhost:8003/api/managers/`

**Request:**
```
POST http://localhost:8003/api/managers/
Content-Type: application/json

{
    "email": "manager@bookstore.com",
    "password": "manager123",
    "first_name": "Mike",
    "last_name": "Johnson",
    "phone": "0111222333",
    "department": "Operations"
}
```

---

### 4. Book Service (Port 8004)

#### Create Book (Staff Only)
**Full URL:** `http://localhost:8004/api/books/`

**Request:**
```
POST http://localhost:8004/api/books/
Content-Type: application/json

{
    "title": "The Great Gatsby",
    "author": "F. Scott Fitzgerald",
    "isbn": "9780743273565",
    "description": "A classic American novel set in the Jazz Age",
    "price": 350000,
    "stock_quantity": 100,
    "category": "Fiction",
    "created_by": 1
}
```

#### Get All Books
**Full URL:** `http://localhost:8004/api/books/`

**Request:**
```
GET http://localhost:8004/api/books/
```

#### Get Book by ID
**Full URL:** `http://localhost:8004/api/books/{id}/`

**Request:**
```
GET http://localhost:8004/api/books/1/
```

#### Search Books
**Full URL:** `http://localhost:8004/api/books/search/?q={query}`

**Request:**
```
GET http://localhost:8004/api/books/search/?q=python
GET http://localhost:8004/api/books/search/?q=gatsby
```

#### Get Books by Category
**Full URL:** `http://localhost:8004/api/books/by_category/?category={category}`

**Request:**
```
GET http://localhost:8004/api/books/by_category/?category=Programming
GET http://localhost:8004/api/books/by_category/?category=Fiction
```

#### Update Book
**Full URL:** `http://localhost:8004/api/books/{id}/`

**Request:**
```
PUT http://localhost:8004/api/books/1/
Content-Type: application/json

{
    "price": 320000,
    "stock_quantity": 150
}
```

#### Delete Book
**Full URL:** `http://localhost:8004/api/books/{id}/`

**Request:**
```
DELETE http://localhost:8004/api/books/1/
```

---

### 5. Catalog Service (Port 8005)

#### Browse Catalog
**Full URL:** `http://localhost:8005/api/catalog/`

**Request:**
```
GET http://localhost:8005/api/catalog/
```

#### Search Catalog
**Full URL:** `http://localhost:8005/api/catalog/search/?q={query}`

**Request:**
```
GET http://localhost:8005/api/catalog/search/?q=python
GET http://localhost:8005/api/catalog/search/?category=Programming
```

#### Get Book Details
**Full URL:** `http://localhost:8005/api/catalog/{book_id}/`

**Request:**
```
GET http://localhost:8005/api/catalog/1/
```

---

### 6. Cart Service (Port 8006)

#### Get Customer Cart
**Full URL:** `http://localhost:8006/api/carts/customer/{customer_id}/`

**Request:**
```
GET http://localhost:8006/api/carts/customer/1/
```

#### Add Item to Cart
**Full URL:** `http://localhost:8006/api/items/`

**Request:**
```
POST http://localhost:8006/api/items/
Content-Type: application/json

{
    "customer_id": 1,
    "book_id": 1,
    "quantity": 2
}
```

#### Update Cart Item
**Full URL:** `http://localhost:8006/api/items/{item_id}/`

**Request:**
```
PUT http://localhost:8006/api/items/1/
Content-Type: application/json

{
    "quantity": 3
}
```

#### Remove Item from Cart
**Full URL:** `http://localhost:8006/api/items/{item_id}/`

**Request:**
```
DELETE http://localhost:8006/api/items/1/
```

#### Clear Cart
**Full URL:** `http://localhost:8006/api/carts/{customer_id}/clear/`

**Request:**
```
DELETE http://localhost:8006/api/carts/1/clear/
```

---

### 7. Order Service (Port 8007)

#### Create Order
**Full URL:** `http://localhost:8007/api/orders/`

**Request:**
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

**Payment Methods:** `credit_card`, `cash`, `bank_transfer`, `momo`, `vnpay`  
**Shipping Methods:** `standard`, `express`, `same_day`

**Response:**
```json
{
    "id": 1,
    "customer_id": 1,
    "total_amount": 598000,
    "shipping_address": "123 Main Street, Hanoi, Vietnam",
    "payment_method": "credit_card",
    "shipping_method": "standard",
    "status": "confirmed",
    "payment_id": 1,
    "shipment_id": 1,
    "created_at": "2026-03-10T10:00:00Z"
}
```

**Note:** This automatically:
- Creates order from cart items
- Triggers payment processing
- Creates shipment
- Clears the cart

#### Get Order Details
**Full URL:** `http://localhost:8007/api/orders/{id}/`

**Request:**
```
GET http://localhost:8007/api/orders/1/
```

#### Get Customer Orders
**Full URL:** `http://localhost:8007/api/orders/customer/{customer_id}/`

**Request:**
```
GET http://localhost:8007/api/orders/customer/1/
```

---

### 8. Payment Service (Port 8008)

#### Process Payment
**Full URL:** `http://localhost:8008/api/payments/`

**Request:**
```
POST http://localhost:8008/api/payments/
Content-Type: application/json

{
    "order_id": 1,
    "customer_id": 1,
    "amount": 598000,
    "payment_method": "credit_card"
}
```

#### Get Payment Status
**Full URL:** `http://localhost:8008/api/payments/{id}/`

**Request:**
```
GET http://localhost:8008/api/payments/1/
```

---

### 9. Shipping Service (Port 8009)

#### Create Shipment
**Full URL:** `http://localhost:8009/api/shipments/`

**Request:**
```
POST http://localhost:8009/api/shipments/
Content-Type: application/json

{
    "order_id": 1,
    "customer_id": 1,
    "shipping_address": "123 Main Street, Hanoi, Vietnam",
    "shipping_method": "express"
}
```

#### Update Shipment Status
**Full URL:** `http://localhost:8009/api/shipments/{id}/`

**Request:**
```
PUT http://localhost:8009/api/shipments/1/
Content-Type: application/json

{
    "status": "shipped",
    "tracking_number": "VN123456789",
    "carrier": "Viettel Post"
}
```

**Status Values:** `pending`, `processing`, `shipped`, `delivered`, `cancelled`

#### Get Shipment Status
**Full URL:** `http://localhost:8009/api/shipments/{id}/`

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
