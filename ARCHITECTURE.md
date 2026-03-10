# BookStore Microservices Architecture

## System Architecture Overview

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         Client Layer                            │
│              (Web Browser, Mobile App, etc.)                    │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         │ HTTP/REST
                         │
┌────────────────────────▼────────────────────────────────────────┐
│                      API Gateway (Port 8000)                    │
│  - Single Entry Point                                           │
│  - Request Routing                                              │
│  - Load Balancing                                               │
└────────────────────────┬────────────────────────────────────────┘
                         │
         ┌───────────────┼───────────────┐
         │               │               │
┌────────▼─────────┐ ┌──▼──────────┐ ┌──▼───────────┐
│ Identity Context │ │   Catalog   │ │   Ordering   │
│                  │ │   Context   │ │   Context    │
│ - customer-      │ │             │ │              │
│   service        │ │ - catalog-  │ │ - cart-      │
│ - staff-         │ │   service   │ │   service    │
│   service        │ │ - book-     │ │ - order-     │
│ - manager-       │ │   service   │ │   service    │
│   service        │ │             │ │              │
└──────────────────┘ └─────────────┘ └──────┬───────┘
                                             │
                     ┌───────────────────────┼────────────┐
                     │                       │            │
             ┌───────▼────────┐    ┌────────▼──────┐ ┌──▼──────────┐
             │ Payment Context│    │   Shipping    │ │  Review     │
             │                │    │   Context     │ │  Context    │
             │ - pay-service  │    │               │ │             │
             │                │    │ - ship-       │ │ - comment-  │
             └────────────────┘    │   service     │ │   rate-     │
                                  └───────────────┘ │   service   │
                                                    └─────────────┘
                     ┌────────────────────────┐
                     │  Recommendation        │
                     │  Context               │
                     │                        │
                     │ - recommender-ai-      │
                     │   service              │
                     └────────────────────────┘
```

## Service Decomposition by Domain-Driven Design

### 1. Identity Context
**Bounded Context:** User Management & Authentication

#### customer-service (Port 8001)
- **Responsibility:** Manage customer accounts
- **Database:** customer_db (PostgreSQL)
- **Key Features:**
  - Customer registration
  - Customer login
  - Profile management
  - Auto-creates cart on registration (calls cart-service)
- **API Endpoints:**
  - POST /api/customers/ - Register
  - POST /api/customers/login/ - Login
  - GET /api/customers/{id}/ - Get profile

#### staff-service (Port 8002)
- **Responsibility:** Manage staff accounts
- **Database:** staff_db (PostgreSQL)
- **Key Features:**
  - Staff registration
  - Staff login
  - Staff management
  - Book management permissions
- **API Endpoints:**
  - POST /api/staff/ - Register staff
  - POST /api/staff/login/ - Login
  - GET /api/staff/{id}/ - Get profile

#### manager-service (Port 8003)
- **Responsibility:** Manage manager accounts
- **Database:** manager_db (PostgreSQL)
- **Key Features:**
  - Manager registration
  - Manager operations
  - Administrative functions
- **API Endpoints:**
  - POST /api/managers/ - Register manager
  - GET /api/managers/{id}/ - Get profile

### 2. Catalog Context
**Bounded Context:** Product Information & Discovery

#### book-service (Port 8004)
- **Responsibility:** Core book inventory management
- **Database:** book_db (PostgreSQL)
- **Key Features:**
  - CRUD operations on books
  - Stock management
  - Book search and filtering
  - Category management
- **API Endpoints:**
  - GET /api/books/ - List all books
  - POST /api/books/ - Create book (staff)
  - PUT /api/books/{id}/ - Update book
  - DELETE /api/books/{id}/ - Delete book
  - GET /api/books/search/ - Search books
  - GET /api/books/by_category/ - Filter by category

#### catalog-service (Port 8005)
- **Responsibility:** Product catalog aggregation & presentation
- **Database:** catalog_db (PostgreSQL)
- **Key Features:**
  - Acts as proxy to book-service
  - Can add caching layer
  - Aggregates book data
  - Search functionality
- **Inter-Service Communication:**
  - Calls book-service for data
- **API Endpoints:**
  - GET /api/catalog/ - Browse catalog
  - GET /api/catalog/search/ - Search
  - GET /api/catalog/{id}/ - Book details

### 3. Ordering Context
**Bounded Context:** Shopping Cart & Order Management

#### cart-service (Port 8006)
- **Responsibility:** Shopping cart management
- **Database:** cart_db (PostgreSQL)
- **Key Features:**
  - Add/remove items
  - Update quantities
  - Calculate totals
  - Per-customer carts
- **Inter-Service Communication:**
  - Calls book-service to get book prices
- **API Endpoints:**
  - GET /api/carts/customer/{id}/ - Get cart
  - POST /api/carts/items/ - Add item
  - PUT /api/carts/items/{id}/ - Update item
  - DELETE /api/carts/items/{id}/ - Remove item

#### order-service (Port 8007)
- **Responsibility:** Order processing orchestration
- **Database:** order_db (PostgreSQL)
- **Key Features:**
  - Create orders from cart
  - Order tracking
  - Order history
  - **Orchestrates payment and shipping**
- **Inter-Service Communication:**
  - Calls cart-service (get cart items)
  - Calls pay-service (process payment)
  - Calls ship-service (create shipment)
  - Clears cart after order
- **API Endpoints:**
  - POST /api/orders/ - Create order
  - GET /api/orders/{id}/ - Get order
  - GET /api/orders/customer/{id}/ - Get customer orders

### 4. Payment Context
**Bounded Context:** Payment Processing

#### pay-service (Port 8008)
- **Responsibility:** Payment transaction handling
- **Database:** pay_db (PostgreSQL)
- **Key Features:**
  - Process payments
  - Payment status tracking
  - Transaction records
  - Multiple payment methods
- **API Endpoints:**
  - POST /api/payments/ - Process payment
  - GET /api/payments/{id}/ - Get payment status

### 5. Shipping Context
**Bounded Context:** Order Fulfillment & Delivery

#### ship-service (Port 8009)
- **Responsibility:** Shipment management
- **Database:** ship_db (PostgreSQL)
- **Key Features:**
  - Create shipments
  - Track shipments
  - Update delivery status
  - Generate tracking numbers
  - Calculate delivery estimates
- **API Endpoints:**
  - POST /api/shipments/ - Create shipment
  - GET /api/shipments/{id}/ - Get shipment
  - PUT /api/shipments/{id}/ - Update status

### 6. Review Context
**Bounded Context:** Customer Feedback & Ratings

#### comment-rate-service (Port 8010)
- **Responsibility:** Book ratings and reviews
- **Database:** rating_db (PostgreSQL)
- **Key Features:**
  - Submit ratings (1-5 stars)
  - Write reviews/comments
  - Calculate average ratings
  - Get book ratings
- **API Endpoints:**
  - POST /api/ratings/ - Rate book
  - GET /api/ratings/book/{id}/ - Get book ratings
  - GET /api/ratings/customer/{id}/ - Get customer ratings

### 7. Recommendation Context
**Bounded Context:** Personalized Recommendations

#### recommender-ai-service (Port 8011)
- **Responsibility:** AI-based book recommendations
- **Database:** recommender_db (PostgreSQL)
- **Key Features:**
  - Personalized recommendations
  - Collaborative filtering
  - Trending books
  - Purchase history analysis
- **Inter-Service Communication:**
  - Calls book-service
  - Calls order-service
  - Calls rating-service
- **API Endpoints:**
  - GET /api/recommendations/{customer_id}/ - Get recommendations
  - GET /api/recommendations/trending/ - Trending books

### 8. API Gateway
**Responsibility:** Single entry point for all services

#### api-gateway (Port 8000)
- **Technology:** Django REST Framework
- **Database:** SQLite (minimal, for admin only)
- **Key Features:**
  - Request routing
  - Service discovery
  - Load balancing capability
  - Centralized access point
- **Routes:**
  - /api/{service}/{path} → Routes to appropriate service

## Design Patterns & Principles

### 1. Database per Service
Each microservice has its own dedicated PostgreSQL database:
- `customer_db` for customer-service
- `staff_db` for staff-service
- `manager_db` for manager-service
- `book_db` for book-service
- `catalog_db` for catalog-service
- `cart_db` for cart-service
- `order_db` for order-service
- `pay_db` for pay-service
- `ship_db` for ship-service
- `rating_db` for comment-rate-service
- `recommender_db` for recommender-ai-service

**Benefits:**
- Data isolation
- Independent scaling
- Technology flexibility
- Fault isolation

### 2. API Gateway Pattern
Single entry point routing requests to microservices.

**Benefits:**
- Simplified client
- Reduced coupling
- Centralized authentication
- Request aggregation

### 3. Service Registry Pattern (Implicit)
Services are registered via Docker Compose DNS.

**Implementation:**
- Docker networking
- Service names as hostnames
- Environment variables for URLs

### 4. Saga Pattern (Choreography)
Order creation orchestrates multiple services:

```
Order Created → Trigger Payment → Trigger Shipping → Clear Cart
```

**Implementation in order-service:**
1. Fetch cart items from cart-service
2. Create order record
3. Call pay-service to process payment
4. Call ship-service to create shipment
5. Clear customer cart
6. Return order confirmation

### 5. CQRS (Implicit)
Separation of read and write operations:
- **catalog-service**: Read-optimized view of books
- **book-service**: Write operations for inventory

### 6. Event-Driven Communication
Asynchronous operations:
- Customer registration → Cart creation
- Order creation → Payment + Shipping

## Inter-Service Communication Map

```
customer-service
    └──> cart-service (create cart)

order-service
    ├──> cart-service (fetch cart)
    ├──> pay-service (process payment)
    ├──> ship-service (create shipment)
    └──> cart-service (clear cart)

cart-service
    └──> book-service (get book prices)

catalog-service
    └──> book-service (proxy all requests)

recommender-ai-service
    ├──> book-service (get books)
    ├──> order-service (get purchase history)
    └──> rating-service (get ratings)
```

## Data Flow Examples

### Example 1: Customer Registration Flow
```
1. POST /api/customers/ → customer-service
2. customer-service creates customer record
3. customer-service → POST cart-service/api/carts/
4. cart-service creates empty cart
5. Return customer + cart_created status
```

### Example 2: Order Creation Flow
```
1. POST /api/orders/ → order-service
2. order-service → GET cart-service/api/carts/customer/{id}
3. Receive cart items and total
4. Create order record with items
5. order-service → POST pay-service/api/payments/
6. Payment processed, receive payment_id
7. order-service → POST ship-service/api/shipments/
8. Shipment created, receive shipment_id
9. order-service → DELETE cart-service/api/carts/{id}/clear
10. Return complete order with payment & shipment info
```

### Example 3: Recommendation Flow
```
1. GET /api/recommendations/{customer_id}/ → recommender-service
2. recommender-service → GET order-service/api/orders/customer/{id}
3. Get purchase history
4. recommender-service → GET rating-service/api/ratings/customer/{id}
5. Get customer ratings
6. recommender-service → GET book-service/api/books/
7. Get all available books
8. Apply recommendation algorithm
9. Return personalized book recommendations
```

## Scalability Considerations

### Horizontal Scaling
Each service can be scaled independently:
```yaml
docker-compose up --scale book-service=3 --scale order-service=2
```

### Database Scaling
- Read replicas for heavy read services (catalog, book)
- Sharding for large datasets
- Caching layer (Redis) can be added

### Service Discovery
For production, integrate:
- Consul or Eureka for service registry
- Kubernetes for orchestration
- Load balancers per service

## Security Architecture

### Current Implementation
- Basic password hashing (SHA256)
- CORS enabled for all origins
- No authentication tokens

### Production Recommendations
1. **JWT Authentication:**
   - Issue tokens at login
   - Validate tokens at gateway
   - Pass user context to services

2. **Service-to-Service Auth:**
   - mTLS certificates
   - API keys
   - Service mesh (Istio)

3. **Data Encryption:**
   - TLS for all communication
   - Encrypted database connections
   - Secrets management (Vault)

## Monitoring & Observability

### Recommended Tools
1. **Logging:** ELK Stack (Elasticsearch, Logstash, Kibana)
2. **Metrics:** Prometheus + Grafana
3. **Tracing:** Jaeger or Zipkin
4. **Health Checks:** Each service should expose /health endpoint

### Key Metrics to Track
- Request rate per service
- Response time (latency)
- Error rate
- Database connection pool
- CPU and memory usage

## Deployment Architecture

### Docker Compose (Development)
Current setup uses Docker Compose for local development.

### Kubernetes (Production)
Recommended production deployment:

```yaml
- Namespace: bookstore-prod
- Deployments: 12 services (3 replicas each)
- Services: LoadBalancer or ClusterIP
- ConfigMaps: Environment variables
- Secrets: Database credentials, API keys
- Ingress: NGINX or Traefik
- PersistentVolumes: For databases
```

## Future Enhancements

1. **Message Queue (RabbitMQ/Kafka):**
   - Asynchronous event processing
   - Better decoupling
   - Event sourcing

2. **Caching Layer (Redis):**
   - Cache catalog data
   - Session storage
   - Rate limiting

3. **Search Service (Elasticsearch):**
   - Full-text search
   - Advanced filtering
   - Autocomplete

4. **Notification Service:**
   - Email notifications
   - SMS alerts
   - Push notifications

5. **Analytics Service:**
   - Sales analytics
   - Customer behavior
   - Inventory insights

## Technology Stack Summary

| Component | Technology |
|-----------|-----------|
| Framework | Django 4.2.7 |
| API | Django REST Framework 3.14.0 |
| Database | PostgreSQL 15 |
| Container | Docker |
| Orchestration | Docker Compose |
| Communication | REST/HTTP |
| API Gateway | Django (Custom) |

## Conclusion

This microservices architecture provides:
- ✅ Independent deployment and scaling
- ✅ Database per service isolation
- ✅ Fault tolerance
- ✅ Technology flexibility
- ✅ Clear bounded contexts
- ✅ Loose coupling
- ✅ High cohesion

The system is production-ready with additional security, monitoring, and infrastructure improvements.
