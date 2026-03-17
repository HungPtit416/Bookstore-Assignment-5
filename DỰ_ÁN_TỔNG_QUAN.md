# DỰ ÁN BOOKSTORE MICROSERVICES - TỔNG QUAN CHI TIẾT

## 5.1. Tổng Quan Dự Án

Dự án **BookStore Microservice System** là hệ thống nhà sách trực tuyến được xây dựng hoàn toàn theo kiến trúc **Microservices**. Hệ thống bao gồm **13 dịch vụ độc lập** (Customer, Staff, Manager, Book, Catalog, Cart, Order, Pay, Ship, Comment-Rate, Recommender-AI, API Gateway, và Frontend) với mỗi service phụ trách một domain nghiệp vụ riêng biệt.

Dự án không chỉ hoàn thiện các luồng nghiệp vụ E-commerce từ đầu đến cuối (đăng ký → đăng nhập → duyệt sản phẩm → giỏ hàng → đặt hàng → thanh toán → giao hàng → đánh giá) mà còn áp dụng thành công các **design pattern quan trọng** trong hệ thống phân tán:
- **Database per Service** (11 PostgreSQL databases độc lập)
- **API Gateway Pattern** (single entry point)
- **Service Orchestration** (Order Service điều phối thanh toán và giao hàng)
- **Inter-service Communication** (REST HTTP đồng bộ)

---

## 5.2. Điểm Nhấn Kiến Trúc & Kỹ Thuật (Key Highlights)

### ● Giao tiếp Phân tán (Synchronous Communication):
- **REST HTTP API**: Toàn bộ giao tiếp giữa các service sử dụng REST API qua HTTP để đảm bảo phản hồi tức thì và đồng bộ
- **Request/Response Pattern**: API Gateway nhận request từ client và chuyển tiếp đến các downstream services thông qua HTTP calls
- **Service-to-Service Communication**: Các service gọi trực tiếp lẫn nhau qua REST endpoints:
  - Order Service → Cart Service (lấy giỏ hàng)
  - Order Service → Book Service (cập nhật tồn kho)
  - Order Service → Pay Service (xử lý thanh toán)
  - Order Service → Ship Service (tạo đơn giao hàng)
  - Customer Service → Cart Service (tự động tạo giỏ hàng khi đăng ký)

### ● Service Orchestration Pattern:
**Order Service** đóng vai trò **orchestrator** trong luồng đặt hàng, điều phối 6 bước quan trọng:
1. **Lấy giỏ hàng** từ Cart Service
2. **Tạo đơn hàng** với trạng thái 'pending'
3. **Tạo các order items** từ cart items
4. **Cập nhật tồn kho** sách tại Book Service
5. **Kích hoạt thanh toán** qua Pay Service
6. **Tạo đơn giao hàng** qua Ship Service
7. **Xóa giỏ hàng** sau khi hoàn tất

Nếu một bước thất bại, hệ thống vẫn hoàn tất các bước đã thực hiện và đánh dấu trạng thái tương ứng.

### ● Database per Service Pattern:
Áp dụng nghiêm ngặt nguyên tắc **mỗi service một database riêng** để đảm bảo:
- **Độc lập dữ liệu**: Không service nào truy cập trực tiếp database của service khác
- **Tự chủ công nghệ**: Mỗi service có thể chọn database engine phù hợp
- **Khả năng mở rộng**: Scale từng service độc lập dựa trên nhu cầu
- **Fault Isolation**: Lỗi database của một service không ảnh hưởng service khác

**11 PostgreSQL databases độc lập:**
- `customer_db` - Dữ liệu khách hàng
- `staff_db` - Dữ liệu nhân viên
- `manager_db` - Dữ liệu quản lý
- `book_db` - Kho sách
- `catalog_db` - Catalog tổng hợp
- `cart_db` - Giỏ hàng
- `order_db` - Đơn hàng
- `pay_db` - Thanh toán
- `ship_db` - Giao hàng
- `rating_db` - Đánh giá
- `recommender_db` - Gợi ý AI

### ● API Gateway Pattern:
**API Gateway** (Port 8000) là **single entry point** duy nhất cho toàn bộ hệ thống với các trách nhiệm:
- **Request Routing**: Định tuyến request đến đúng microservice backend
- **Service Discovery**: Quản lý địa chỉ và endpoint của các downstream services
- **Centralized Authentication**: Xử lý session và xác thực tập trung
- **Load Balancing Capability**: Khả năng cân bằng tải (sẵn sàng mở rộng)
- **Error Handling**: Xử lý timeout và connection errors một cách thống nhất
- **Response Aggregation**: Tổng hợp dữ liệu từ nhiều services cho admin panel

**Routing Configuration:**
```
/api/customers/*     → customer-service:8001
/api/staff/*         → staff-service:8002
/api/managers/*      → manager-service:8003
/api/books/*         → book-service:8004
/api/catalog/*       → catalog-service:8005
/api/carts/*         → cart-service:8006
/api/orders/*        → order-service:8007
/api/payments/*      → pay-service:8008
/api/shipments/*     → ship-service:8009
/api/ratings/*       → comment-rate-service:8010
/api/recommendations/* → recommender-ai-service:8011
```

### ● Bảo mật Toàn diện:
- **Xác thực JWT**: Sử dụng `djangorestframework-simplejwt` để tạo và xác thực JSON Web Tokens
- **Mã hóa mật khẩu**: Password được hash bằng SHA256 trước khi lưu trữ
- **Phân quyền Role-based**: Hỗ trợ các vai trò Customer, Staff, Manager với quyền hạn khác nhau
- **CORS Protection**: Cấu hình `django-cors-headers` để bảo vệ API
- **Database Isolation**: Mỗi service có credentials database riêng biệt

### ● Observability (Khả năng quan sát):
- **Health Checks**: Mỗi service đều có endpoint `/health/` để kiểm tra trạng thái
- **Logging**: Structured logging trong Order Service để theo dõi các bước transaction
- **Service Monitoring**: Theo dõi status qua Docker Compose health checks
- **Database Connection Monitoring**: Tự động kiểm tra kết nối database

---

## 5.3. Kiến Trúc Chi Tiết

### Domain-Driven Design (DDD) Contexts

#### 1. Identity Context
**Mục đích:** Quản lý danh tính và xác thực người dùng

- **customer-service (Port 8001)**
  - Đăng ký và đăng nhập khách hàng
  - Quản lý hồ sơ khách hàng
  - Tự động tạo giỏ hàng khi đăng ký (gọi Cart Service)

- **staff-service (Port 8002)**
  - Quản lý tài khoản nhân viên
  - Cấp quyền quản lý sách

- **manager-service (Port 8003)**
  - Quản lý tài khoản quản lý
  - Chức năng quản trị cấp cao

#### 2. Catalog Context
**Mục đích:** Quản lý thông tin sản phẩm và khám phá sách

- **book-service (Port 8004)**
  - CRUD operations trên kho sách
  - Quản lý tồn kho (stock management)
  - Tìm kiếm và lọc theo category
  - Staff có quyền thêm/sửa/xóa sách

- **catalog-service (Port 8005)**
  - Aggregates dữ liệu từ Book Service
  - Cung cấp API duyệt catalog
  - Tìm kiếm sách cho người dùng cuối
  - Có thể thêm caching layer

#### 3. Ordering Context
**Mục đích:** Quản lý giỏ hàng và đơn hàng

- **cart-service (Port 8006)**
  - Quản lý giỏ hàng theo customer
  - Thêm/xóa/cập nhật items
  - Tính tổng tiền tự động
  - Gọi Book Service để lấy giá

- **order-service (Port 8007)**
  - Tạo đơn hàng từ cart
  - **Orchestrator** điều phối Payment và Shipping
  - Tracking trạng thái đơn hàng
  - Lịch sử đơn hàng của khách
  - Gọi Cart Service → Pay Service → Ship Service → Book Service

#### 4. Payment Context
**Mục đích:** Xử lý thanh toán

- **pay-service (Port 8008)**
  - Xử lý giao dịch thanh toán
  - Theo dõi trạng thái payment
  - Ghi nhận transaction records
  - Hỗ trợ nhiều phương thức thanh toán

#### 5. Shipping Context
**Mục đích:** Quản lý giao hàng

- **ship-service (Port 8009)**
  - Tạo và quản lý shipments
  - Theo dõi trạng thái giao hàng
  - Tạo tracking numbers
  - Cập nhật delivery status
  - Tính toán thời gian dự kiến

#### 6. Review Context
**Mục đích:** Đánh giá và phản hồi

- **comment-rate-service (Port 8010)**
  - Gửi đánh giá sách (1-5 sao)
  - Viết reviews/comments
  - Tính trung bình rating
  - Lấy danh sách ratings theo sách

#### 7. Recommendation Context
**Mục đích:** Gợi ý thông minh

- **recommender-ai-service (Port 8011)**
  - Gợi ý sách cá nhân hóa
  - Collaborative filtering
  - Sách trending
  - Phân tích lịch sử mua hàng
  - Gọi Book Service, Order Service, Rating Service

---

## 5.4. Công Nghệ & Vận Hành

### ● Tech Stack:
**Backend:**
- **Python 3.11** - Ngôn ngữ lập trình chính
- **Django 4.2.7** - Web framework
- **Django REST Framework 3.14.0** - RESTful API framework
- **djangorestframework-simplejwt 5.3.0** - JWT authentication
- **PostgreSQL 15** - Database cho 11 services
- **psycopg2-binary 2.9.9** - PostgreSQL adapter
- **Gunicorn 21.2.0** - WSGI HTTP Server

**Supporting Libraries:**
- **requests 2.31.0** - HTTP library cho inter-service communication
- **python-decouple 3.8** - Quản lý environment variables
- **django-cors-headers 4.3.1** - CORS middleware

**Frontend:**
- **HTML5/CSS3/JavaScript** - Web interface
- **Nginx** - Web server
- **Responsive Design** - Tương thích mọi thiết bị

**Infrastructure:**
- **Docker** - Container hóa từng service
- **Docker Compose** - Orchestration 13 containers
- **Docker Networks** - Isolated network communication

### ● Deployment - Containerization:
Toàn bộ 13 services được **container hóa** và triển khai đồng bộ:

```bash
docker-compose up --build
```

**Quy trình deployment:**
1. Build 13 Docker images cho từng service
2. Khởi tạo 11 PostgreSQL containers
3. Chạy migrations cho từng service
4. Start all services trong isolated Docker network
5. API Gateway sẵn sàng nhận request tại port 8000
6. Frontend web interface tại port 8080

**Docker Compose orchestrates:**
- 13 application services
- 11 PostgreSQL database containers
- Custom Docker network `bookstore-network`
- Volume persistence cho databases
- Dependency management (services đợi databases sẵn sàng)
- Environment variables injection
- Port mappings

### ● Service Dependencies:
```
api-gateway
    ├─> customer-service ─> customer-db
    ├─> staff-service ─> staff-db
    ├─> manager-service ─> manager-db
    ├─> book-service ─> book-db
    ├─> catalog-service ─> catalog-db
    ├─> cart-service ─> cart-db
    ├─> order-service ─> order-db
    ├─> pay-service ─> pay-db
    ├─> ship-service ─> ship-db
    ├─> comment-rate-service ─> rating-db
    └─> recommender-ai-service ─> recommender-db
```

### ● Ports Allocation:
```
8000 - API Gateway (Entry Point)
8001 - Customer Service
8002 - Staff Service
8003 - Manager Service
8004 - Book Service
8005 - Catalog Service
8006 - Cart Service
8007 - Order Service
8008 - Pay Service
8009 - Ship Service
8010 - Comment-Rate Service
8011 - Recommender-AI Service
8080 - Frontend Web Interface
```

---

## 5.5. Luồng Nghiệp Vụ Chính (Business Flows)

### Flow 1: Đăng ký & Đăng nhập
```
Client → API Gateway → Customer Service
                    ↓
                Cart Service (auto-create cart)
```

### Flow 2: Duyệt & Tìm kiếm sách
```
Client → API Gateway → Catalog Service → Book Service
```

### Flow 3: Thêm vào giỏ hàng
```
Client → API Gateway → Cart Service → Book Service (get price)
```

### Flow 4: Đặt hàng (Order Orchestration)
```
Client → API Gateway → Order Service
                    ↓
            1. Cart Service (get items)
            2. Book Service (update stock)
            3. Pay Service (process payment)
            4. Ship Service (create shipment)
            5. Cart Service (clear cart)
```

### Flow 5: Đánh giá sách
```
Client → API Gateway → Comment-Rate Service
```

### Flow 6: Gợi ý AI
```
Client → API Gateway → Recommender Service
                    ↓
        1. Book Service (get books)
        2. Order Service (get history)
        3. Rating Service (get ratings)
```

---

## 5.6. Ưu Điểm Kiến Trúc

### ✅ Scalability (Khả năng mở rộng)
- Mỗi service scale độc lập dựa trên load
- Có thể deploy nhiều instances của service cần thiết
- Database riêng cho từng service tránh bottleneck

### ✅ Maintainability (Dễ bảo trì)
- Code base nhỏ, tập trung cho từng service
- Team có thể làm việc độc lập trên các services
- Bug của một service không ảnh hưởng toàn hệ thống

### ✅ Technology Flexibility
- Mỗi service có thể chọn tech stack phù hợp
- Dễ dàng nâng cấp một service mà không ảnh hưởng các service khác
- Có thể thay đổi database engine cho từng service

### ✅ Deployment Independence
- Deploy từng service độc lập
- Rollback dễ dàng nếu có vấn đề
- Continuous deployment cho từng service

### ✅ Fault Isolation
- Lỗi tại một service không làm sập toàn hệ thống
- Circuit breaker pattern sẵn sàng implement
- Graceful degradation

---

## 5.7. Điểm Nổi Bật So Với Monolithic

| Tiêu chí | Monolithic | Microservices (Dự án này) |
|----------|-----------|---------------------------|
| **Deployment** | Deploy toàn bộ app | Deploy từng service độc lập |
| **Database** | 1 database chung | 11 databases độc lập |
| **Scalability** | Scale toàn bộ | Scale service cần thiết |
| **Technology** | 1 tech stack | Linh hoạt cho mỗi service |
| **Team Structure** | 1 team lớn | Teams nhỏ cho mỗi service |
| **Fault Tolerance** | Single point of failure | Isolated failures |
| **Code Coupling** | Tight coupling | Loose coupling |

---

## 5.8. Kết Luận

Dự án **BookStore Microservices** thể hiện một implementation hoàn chỉnh của kiến trúc Microservices với:

✅ **13 services độc lập** với responsibilities rõ ràng  
✅ **Database per Service pattern** được implement nghiêm ngặt  
✅ **Service Orchestration** thông qua Order Service  
✅ **API Gateway** làm single entry point  
✅ **REST API** communication giữa các services  
✅ **Containerization** hoàn toàn với Docker  
✅ **Bảo mật** với JWT và password hashing  
✅ **Complete E-commerce flow** từ đầu đến cuối  
✅ **Responsive web interface** cho người dùng cuối  

Hệ thống đã sẵn sàng cho production deployment, có khả năng scale và dễ dàng maintain trong tương lai.

---

**Demo:** `http://localhost:8080`  
**API Gateway:** `http://localhost:8000`  
**Command to start:** `docker-compose up --build`
