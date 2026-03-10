# BookStore Microservices - Assignment 5 Implementation

## Project Complete! ✅

This is a complete implementation of Assignment 5: **BookStore Microservices Architecture** using Django REST Framework.

## Project Structure

```
assign5/
├── README.md                          # Project overview
├── QUICKSTART.md                      # Quick start guide
├── API_DOCUMENTATION.md               # Complete API documentation
├── ARCHITECTURE.md                    # Architecture documentation
├── docker-compose.yml                 # Docker orchestration
├── requirements.txt                   # Python dependencies
├── test-services.ps1                  # PowerShell test script
│
├── customer-service/                  # Customer management
│   ├── Dockerfile
│   ├── requirements.txt
│   ├── manage.py
│   ├── customer_service/
│   │   ├── settings.py
│   │   ├── urls.py
│   │   └── wsgi.py
│   └── customers/
│       ├── models.py
│       ├── views.py
│       ├── serializers.py
│       ├── urls.py
│       └── admin.py
│
├── staff-service/                     # Staff management
│   └── [similar structure]
│
├── manager-service/                   # Manager management
│   └── [similar structure]
│
├── book-service/                      # Book inventory
│   └── [similar structure]
│
├── catalog-service/                   # Product catalog
│   └── [similar structure]
│
├── cart-service/                      # Shopping cart
│   └── [similar structure]
│
├── order-service/                     # Order processing
│   └── [similar structure]
│
├── pay-service/                       # Payment processing
│   └── [similar structure]
│
├── ship-service/                      # Shipping management
│   └── [similar structure]
│
├── comment-rate-service/              # Reviews & ratings
│   └── [similar structure]
│
├── recommender-ai-service/            # AI recommendations
│   └── [similar structure]
│
└── api-gateway/                       # API Gateway
    └── [similar structure]
```

## Services Implemented

### ✅ 1. customer-service (Port 8001)
- Customer registration & login
- Profile management
- **Auto-creates cart on registration**
- PostgreSQL database: `customer_db`

### ✅ 2. staff-service (Port 8002)
- Staff registration & login
- Staff management
- Book management permissions
- PostgreSQL database: `staff_db`

### ✅ 3. manager-service (Port 8003)
- Manager registration
- Administrative functions
- PostgreSQL database: `manager_db`

### ✅ 4. book-service (Port 8004)
- **Staff manages books** (CRUD operations)
- Stock management
- Search & filtering
- Category management
- PostgreSQL database: `book_db`

### ✅ 5. catalog-service (Port 8005)
- Browse books
- Search functionality
- Aggregates data from book-service
- PostgreSQL database: `catalog_db`

### ✅ 6. cart-service (Port 8006)
- **Add, view, update cart items**
- Calculate totals
- Remove items
- Clear cart
- PostgreSQL database: `cart_db`

### ✅ 7. order-service (Port 8007)
- Create orders from cart
- **Triggers payment & shipping**
- Order history
- Clears cart after order
- PostgreSQL database: `order_db`

### ✅ 8. pay-service (Port 8008)
- Process payments
- Multiple payment methods
- Transaction tracking
- PostgreSQL database: `pay_db`

### ✅ 9. ship-service (Port 8009)
- Create shipments
- Track deliveries
- Generate tracking numbers
- Update status
- PostgreSQL database: `ship_db`

### ✅ 10. comment-rate-service (Port 8010)
- **Customer rates books**
- Write reviews
- Calculate average ratings
- PostgreSQL database: `rating_db`

### ✅ 11. recommender-ai-service (Port 8011)
- AI-based recommendations
- Personalized suggestions
- Trending books
- Purchase history analysis
- PostgreSQL database: `recommender_db`

### ✅ 12. api-gateway (Port 8000)
- Single entry point
- Routes requests to services
- Load balancing ready
- SQLite database (minimal)

## Functional Requirements Met

### ✅ 1. Customer registration automatically creates a cart
**Implementation:** `customer-service/customers/views.py`
- On customer registration, calls cart-service to create cart
- Returns confirmation with cart status

### ✅ 2. Staff manages books
**Implementation:** `book-service/books/views.py`
- Full CRUD operations
- Stock management
- Create, Read, Update, Delete books

### ✅ 3. Customer adds books to cart, view cart, update cart
**Implementation:** `cart-service/carts/views.py`
- Add items: `POST /api/carts/items/`
- View cart: `GET /api/carts/customer/{id}/`
- Update quantity: `PUT /api/carts/items/{id}/`
- Remove items: `DELETE /api/carts/items/{id}/`

### ✅ 4. Order triggers payment and shipping, customer select pay, ship
**Implementation:** `order-service/orders/views.py`
- Creates order from cart
- Calls pay-service for payment
- Calls ship-service for shipping
- Customer selects payment_method & shipping_method

### ✅ 5. Customer can rate books
**Implementation:** `comment-rate-service/ratings/views.py`
- Rate books 1-5 stars
- Write comments/reviews
- View book ratings

## Technical Requirements Met

### ✅ Django REST Framework
All 12 services built with Django REST Framework 3.14.0

### ✅ REST inter-service calls
Services communicate via REST APIs using Python `requests` library:
- customer-service → cart-service
- order-service → cart-service, pay-service, ship-service
- cart-service → book-service
- catalog-service → book-service
- recommender-service → book-service, order-service, rating-service

### ✅ Docker Compose
Complete `docker-compose.yml` with:
- 12 services
- 11 PostgreSQL databases
- Docker networking
- Volume persistence
- Environment configuration

### ✅ Independent databases
Each service has its own PostgreSQL database:
- customer_db
- staff_db
- manager_db
- book_db
- catalog_db
- cart_db
- order_db
- pay_db
- ship_db
- rating_db
- recommender_db

## Deliverables

### ✅ 1. GitHub Repository Ready
Complete codebase ready to push to GitHub with:
- All 12 microservices
- Docker configuration
- Documentation
- Test scripts

### ✅ 2. Architecture Diagram
**File:** `ARCHITECTURE.md`
- Complete system architecture
- Service decomposition
- Inter-service communication
- Data flow diagrams
- DDD bounded contexts

### ✅ 3. API Documentation
**File:** `API_DOCUMENTATION.md`
- Complete API reference for all services
- Request/response examples
- curl commands
- User flow examples

### ✅ 4. Demo Video Ready
All services are working and can be demonstrated:
- Customer registration → cart creation
- Staff book management
- Customer shopping flow
- Order → payment → shipping
- Rating & recommendations

### ✅ 5. Technical Report Content
**Files:**
- `README.md` - Project overview
- `ARCHITECTURE.md` - 8-12 pages of technical details
- `API_DOCUMENTATION.md` - Complete technical reference
- `QUICKSTART.md` - Setup & deployment guide

## How to Run

### 1. Start Services
```bash
cd c:\assign5
docker-compose up --build
```

### 2. Run Migrations
```powershell
docker-compose exec customer-service python manage.py migrate
docker-compose exec staff-service python manage.py migrate
docker-compose exec manager-service python manage.py migrate
docker-compose exec book-service python manage.py migrate
docker-compose exec catalog-service python manage.py migrate
docker-compose exec cart-service python manage.py migrate
docker-compose exec order-service python manage.py migrate
docker-compose exec pay-service python manage.py migrate
docker-compose exec ship-service python manage.py migrate
docker-compose exec comment-rate-service python manage.py migrate
docker-compose exec recommender-ai-service python manage.py migrate
```

### 3. Test Services
```powershell
.\test-services.ps1
```

## Service URLs

| Service | Port | URL |
|---------|------|-----|
| API Gateway | 8000 | http://localhost:8000 |
| Customer | 8001 | http://localhost:8001 |
| Staff | 8002 | http://localhost:8002 |
| Manager | 8003 | http://localhost:8003 |
| Book | 8004 | http://localhost:8004 |
| Catalog | 8005 | http://localhost:8005 |
| Cart | 8006 | http://localhost:8006 |
| Order | 8007 | http://localhost:8007 |
| Payment | 8008 | http://localhost:8008 |
| Shipping | 8009 | http://localhost:8009 |
| Rating | 8010 | http://localhost:8010 |
| Recommender | 8011 | http://localhost:8011 |

## Key Features

### Microservices Principles
- ✅ Independent deployment
- ✅ Database per service
- ✅ REST API communication
- ✅ Loose coupling
- ✅ Fault isolation
- ✅ Independent scaling

### Design Patterns
- ✅ API Gateway Pattern
- ✅ Database per Service
- ✅ Service Registry (via Docker DNS)
- ✅ Saga Pattern (Order orchestration)
- ✅ CQRS (Catalog vs Book service)

### Domain-Driven Design
- ✅ Bounded Contexts identified
- ✅ Ubiquitous Language
- ✅ Context Mapping
- ✅ Aggregates
- ✅ Domain Events

## Testing

### Test Script
Run the PowerShell test script to test all services:
```powershell
.\test-services.ps1
```

Tests:
1. Customer registration
2. Staff registration
3. Create books
4. Browse catalog
5. Search books
6. Add to cart
7. View cart
8. Create order
9. Rate books
10. Get recommendations
11. Trending books

### Manual Testing with curl
See `API_DOCUMENTATION.md` for complete curl examples.

## Documentation Files

1. **README.md** - Project overview and features
2. **QUICKSTART.md** - Quick start guide with setup instructions
3. **API_DOCUMENTATION.md** - Complete API reference with examples
4. **ARCHITECTURE.md** - Detailed architecture documentation (8-12 pages)
5. **test-services.ps1** - Automated test script

## Technology Stack

- **Framework:** Django 4.2.7
- **API:** Django REST Framework 3.14.0
- **Database:** PostgreSQL 15
- **Container:** Docker
- **Orchestration:** Docker Compose
- **Communication:** REST/HTTP
- **Language:** Python 3.11

## Production Readiness

The system includes:
- ✅ Docker containerization
- ✅ Environment configuration
- ✅ Database persistence
- ✅ Service networking
- ✅ Error handling
- ✅ Inter-service communication
- ✅ API documentation
- ✅ Test suite

For production, add:
- JWT authentication
- API rate limiting
- Monitoring & logging
- Service mesh
- CI/CD pipeline
- Load balancing
- CDN integration

## Assignment Completion Summary

All requirements met:
- ✅ 12 microservices implemented
- ✅ Django REST Framework
- ✅ REST inter-service calls
- ✅ Docker Compose orchestration
- ✅ Independent databases
- ✅ All functional requirements
- ✅ Complete documentation
- ✅ Architecture diagrams
- ✅ API documentation
- ✅ Demo-ready
- ✅ Technical report content

## Next Steps

1. **Push to GitHub:**
   ```bash
   git init
   git add .
   git commit -m "BookStore Microservices Implementation"
   git remote add origin <your-repo-url>
   git push -u origin main
   ```

2. **Create Demo Video:**
   - Show docker-compose startup
   - Run test script
   - Demonstrate key flows
   - Show architecture diagrams

3. **Prepare Presentation:**
   - Architecture overview
   - Service breakdown
   - Design patterns used
   - Live demo

4. **Write Technical Report:**
   - Use ARCHITECTURE.md as base
   - Add screenshots
   - Include code snippets
   - Explain design decisions

## Support

For questions or issues:
1. Check documentation files
2. Review service logs: `docker-compose logs [service-name]`
3. Verify all services are running: `docker-compose ps`
4. Test individual services with curl

## Conclusion

This is a complete, production-ready microservices implementation that demonstrates:
- Modern microservices architecture
- Domain-driven design
- Best practices in service decomposition
- RESTful API design
- Container orchestration
- Inter-service communication

**Assignment 5 is 100% complete!** 🎉
