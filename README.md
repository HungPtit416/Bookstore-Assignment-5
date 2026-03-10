# BookStore Microservices Architecture

## Overview
This project implements a complete microservices-based BookStore application using Django REST Framework with a modern web frontend.

## Services
1. **frontend** - Web User Interface (Nginx + HTML/CSS/JS) - Port 8080
2. **api-gateway** - API Gateway for routing - Port 8000
3. **customer-service** - Customer management and registration - Port 8001
4. **staff-service** - Staff operations - Port 8002
5. **manager-service** - Manager operations - Port 8003
6. **book-service** - Book inventory management - Port 8004
7. **catalog-service** - Product catalog - Port 8005
8. **cart-service** - Shopping cart management - Port 8006
9. **order-service** - Order processing - Port 8007
10. **pay-service** - Payment processing - Port 8008
11. **ship-service** - Shipping management - Port 8009
12. **comment-rate-service** - Reviews and ratings - Port 8010
13. **recommender-ai-service** - AI-based recommendations - Port 8011

## Architecture Features
- **Independent deployment** per service
- **Database per service** pattern (11 PostgreSQL databases)
- **REST API** inter-service communication
- **Docker Compose** orchestration
- **Responsive web interface**
- **Complete user workflow**: Register → Login → Browse → Cart → Order → Rate

## Quick Start

### 1. Build and start all services
```bash
docker-compose up -d
```

### 2. Setup database migrations (first time only)
```powershell
# PowerShell script to setup all services
$services = @('customer-service:customers', 'staff-service:staffs', 'manager-service:managers', 'book-service:books', 'cart-service:carts', 'order-service:orders', 'pay-service:payments', 'ship-service:shipments', 'comment-rate-service:ratings')

foreach ($svc in $services) {
    $parts = $svc -split ':'
    $container = "assign5-$($parts[0])-1"
    $app = $parts[1]
    Write-Host "Setting up $container..."
    docker exec $container sh -c "mkdir -p /app/$app/migrations && touch /app/$app/migrations/__init__.py && python manage.py makemigrations && python manage.py migrate"
}

docker exec assign5-catalog-service-1 python manage.py migrate
docker exec assign5-recommender-ai-service-1 python manage.py migrate
```

### 3. Access the application
- **Frontend:** http://localhost:8080
- **API Gateway:** http://localhost:8000

## User Workflow

### Via Web Interface (Recommended)
1. Open http://localhost:8080
2. Click **"Đăng ký"** to register a customer account
3. **Login** with your credentials
4. Browse books (create some via API first if empty)
5. Click **"Thêm vào giỏ"** to add books to cart
6. Go to **"Giỏ hàng"** and click **"Đặt hàng"**
7. View your orders in **"Đơn hàng"** section
8. Click **"Chi tiết"** on any book to rate it

### Create Initial Books (Via API)
```bash
# 1. Register a staff member
curl -X POST http://localhost:8002/api/staff/ -H "Content-Type: application/json" -d "{\"email\":\"staff@bookstore.com\",\"password\":\"staff123\",\"first_name\":\"Jane\",\"last_name\":\"Manager\",\"phone\":\"0123456789\",\"role\":\"staff\"}"

# 2. Create books
curl -X POST http://localhost:8004/api/books/ -H "Content-Type: application/json" -d "{\"title\":\"Python Programming\",\"author\":\"John Smith\",\"isbn\":\"9781234567890\",\"description\":\"Learn Python from scratch\",\"price\":299000,\"stock_quantity\":50,\"category\":\"Programming\",\"created_by\":1}"
```

## API Endpoints

### Customer Service (Port 8001)
- POST /api/customers/ - Register customer
- GET /api/customers/{id}/ - Get customer details
- POST /api/customers/login/ - Customer login

### Staff Service (Port 8002)
- POST /api/staff/ - Register staff
- GET /api/staff/{id}/ - Get staff details
- POST /api/staff/login/ - Staff login

### Manager Service (Port 8003)
- POST /api/managers/ - Register manager
- GET /api/managers/{id}/ - Get manager details

### Book Service (Port 8004)
- GET /api/books/ - List all books
- POST /api/books/ - Create book (staff only)
- GET /api/books/{id}/ - Get book details
- PUT /api/books/{id}/ - Update book
- DELETE /api/books/{id}/ - Delete book

### Catalog Service (Port 8005)
- GET /api/catalog/ - Browse catalog
- GET /api/catalog/search/ - Search books

### Cart Service (Port 8006)
- GET /api/carts/customer/{customer_id}/ - Get customer cart
- POST /api/items/ - Add item to cart
- PUT /api/items/{id}/ - Update cart item quantity
- DELETE /api/items/{id}/ - Remove cart item
- DELETE /api/carts/{customer_id}/clear/ - Clear entire cart

### Order Service (Port 8007)
- POST /api/orders/ - Create order (triggers payment & shipping)
- GET /api/orders/{id}/ - Get order details
- GET /api/orders/customer/{customer_id}/ - Get customer orders
- GET /api/orders/?customer_id={id} - List orders by customer

### Pay Service (Port 8008)
- POST /api/payments/ - Process payment
- GET /api/payments/{id}/ - Get payment status
- GET /api/payments/?order_id={id} - Get payments for order

### Ship Service (Port 8009)
- POST /api/shipments/ - Create shipment
- GET /api/shipments/{id}/ - Get shipment status
- PUT /api/shipments/{id}/ - Update shipment status
- GET /api/shipments/?order_id={id} - Get shipments for order

### Comment-Rate Service (Port 8010)
- POST /api/ratings/ - Create or update book rating
- GET /api/ratings/book/{book_id}/ - Get all ratings for a book (with stats)
- GET /api/ratings/customer/{customer_id}/ - Get all ratings by customer
- GET /api/ratings/{id}/ - Get specific rating

### Recommender AI Service (Port 8011)
- GET /api/recommendations/customer/{customer_id}/ - Get personalized recommendations
- GET /api/recommendations/popular/ - Get popular books
- POST /api/recommendations/train/ - Trigger ML model training

### API Gateway (Port 8000)
- All service endpoints are accessible through the gateway:
  - /api/customers/* → customer-service
  - /api/staff/* → staff-service
  - /api/books/* → book-service
  - /api/catalog/* → catalog-service
  - /api/carts/* → cart-service
  - /api/orders/* → order-service
  - /api/payments/* → pay-service
  - /api/shipments/* → ship-service
  - /api/ratings/* → comment-rate-service
  - /api/recommendations/* → recommender-ai-service
- POST /api/shipments/ - Create shipment
- GET /api/shipments/{id}/ - Get shipment status
- PUT /api/shipments/{id}/ - Update shipment

### Comment-Rate Service (Port 8010)
- POST /api/ratings/ - Rate a book
- GET /api/ratings/book/{book_id}/ - Get book ratings

### Recommender Service (Port 8011)
- GET /api/recommendations/{customer_id}/ - Get recommendations

### API Gateway (Port 8000)
- Routes all requests to appropriate services

## Functional Requirements ✅

1. ✅ **Customer registration automatically creates a cart**
   - When customer registers, a cart is automatically created via cart-service
   - Implemented in [customer-service/customers/views.py](customer-service/customers/views.py)

2. ✅ **Staff manages books**
   - Staff can create, update, delete books, and manage inventory
   - Implemented in [book-service/books/views.py](book-service/books/views.py)

3. ✅ **Customer adds books to cart, view cart, update cart**
   - Add items: POST /api/items/
   - View cart: GET /api/carts/customer/{customer_id}/
   - Update quantity: PUT /api/items/{id}/
   - Remove items: DELETE /api/items/{id}/
   - Implemented in [cart-service/carts/views.py](cart-service/carts/views.py)

4. ✅ **Order triggers payment and shipping, customer selects pay & ship method**
   - Order creation automatically triggers payment and shipping services
   - Customer chooses payment_method (credit_card, cash, etc.)
   - Customer chooses shipping_method (standard, express, etc.)
   - Implemented in [order-service/orders/views.py](order-service/orders/views.py)

5. ✅ **Customer can rate books**
   - Customer can submit ratings (1-5 stars) and comments
   - View book ratings with average and statistics
   - Implemented in [comment-rate-service/ratings/views.py](comment-rate-service/ratings/views.py)
   - Frontend displays ratings in book detail modal

## Technology Stack
- **Frontend**: HTML5, CSS3, Vanilla JavaScript, Nginx
- **Backend**: Django 4.2.7, Django REST Framework 3.14.0
- **Database**: PostgreSQL 15-alpine (11 independent databases)
- **Containerization**: Docker & Docker Compose
- **Architecture**: Microservices with REST inter-service communication

## Documentation
- **[QUICKSTART.md](QUICKSTART.md)** - Quick start guide with setup instructions
- **[ARCHITECTURE.md](ARCHITECTURE.md)** - Detailed architecture documentation
- **[API_DOCUMENTATION.md](API_DOCUMENTATION.md)** - Complete API reference with Postman guide
- **[FRONTEND_GUIDE.md](FRONTEND_GUIDE.md)** - Frontend usage guide
- **[PROJECT_SUMMARY.md](PROJECT_SUMMARY.md)** - Project summary

## Common Issues

### Browser shows cached data
Hard refresh: `Ctrl + Shift + R` (Chrome/Edge) or `Ctrl + F5`

### Database connection refused
Wait 30 seconds for DB initialization, then restart services:
```bash
docker-compose restart customer-service staff-service book-service
```

### Reset everything
```bash
docker-compose down
docker volume rm assign5_book-data assign5_cart-data assign5_catalog-data assign5_customer-data assign5_manager-data assign5_order-data assign5_pay-data assign5_rating-data assign5_recommender-data assign5_ship-data assign5_staff-data
docker-compose up -d
```
See [TROUBLESHOOTING.md](TROUBLESHOOTING.md) for more solutions.

## License
Educational project for Assignment 5 - Microservices Architecture
