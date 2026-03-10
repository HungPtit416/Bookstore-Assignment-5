# BookStore Microservices - Quick Start Guide

## Prerequisites
- Docker & Docker Compose installed
- At least 4GB RAM available for containers
- Ports 8000-8011, 8080 available

## Quick Start

### 1. Start All Services
```bash
cd c:\assign5
docker-compose up -d
```

This will start:
- 1 Frontend (Nginx) - Port 8080
- 12 microservices - Ports 8000-8011
- 11 PostgreSQL databases
- 1 API Gateway - Port 8000

**Wait 1-2 minutes for all services to start completely.**

### 2. Setup Database Migrations

**IMPORTANT:** First time setup requires creating migrations directories and running migrations.

Run this PowerShell script to setup all services:
```powershell
# Create migrations and migrate for all services
$services = @('customer-service:customers', 'staff-service:staffs', 'manager-service:managers', 'book-service:books', 'cart-service:carts', 'order-service:orders', 'pay-service:payments', 'ship-service:shipments', 'comment-rate-service:ratings')

foreach ($svc in $services) {
    $parts = $svc -split ':'
    $container = "assign5-$($parts[0])-1"
    $app = $parts[1]
    Write-Host "Setting up $container..."
    docker exec $container sh -c "mkdir -p /app/$app/migrations && touch /app/$app/migrations/__init__.py && python manage.py makemigrations && python manage.py migrate"
}

# Migrate catalog and recommender (no models)
docker exec assign5-catalog-service-1 python manage.py migrate
docker exec assign5-recommender-ai-service-1 python manage.py migrate
```

### 3. Access the Application

**Frontend:** http://localhost:8080
**API Gateway:** http://localhost:8000

### 4. Test Complete User Workflow

#### Via Web Interface (Recommended)

1. **Open** http://localhost:8080
2. **Register** a customer account
3. **Login** with your credentials
4. **Browse** the catalog (register staff and create books first via API if empty)
5. **Add books** to cart
6. **Checkout** to create order
7. **View orders** in Orders section
8. **Rate books** by clicking "Chi tiết" on any book

#### Via API (For creating initial data)

**Step 1: Register Staff (to manage books)**
```bash
curl -X POST http://localhost:8002/api/staff/ -H "Content-Type: application/json" -d "{\"email\":\"staff@bookstore.com\",\"password\":\"staff123\",\"first_name\":\"Jane\",\"last_name\":\"Manager\",\"phone\":\"0123456789\",\"role\":\"staff\"}"
```

**Step 2: Staff Creates Books**
```bash
curl -X POST http://localhost:8004/api/books/ -H "Content-Type: application/json" -d "{\"title\":\"Python Programming\",\"author\":\"John Smith\",\"isbn\":\"9781234567890\",\"description\":\"Learn Python from scratch\",\"price\":299000,\"stock_quantity\":50,\"category\":\"Programming\",\"created_by\":1}"

curl -X POST http://localhost:8004/api/books/ -H "Content-Type: application/json" -d "{\"title\":\"Clean Code\",\"author\":\"Robert C. Martin\",\"isbn\":\"9780132350884\",\"description\":\"A Handbook of Agile Software Craftsmanship\",\"price\":450000,\"stock_quantity\":30,\"category\":\"Programming\",\"created_by\":1}"
```

**Step 3: Register Customer**
```bash
curl -X POST http://localhost:8001/api/customers/ -H "Content-Type: application/json" -d "{\"email\":\"customer@example.com\",\"password\":\"pass123\",\"first_name\":\"John\",\"last_name\":\"Doe\",\"phone\":\"0987654321\",\"address\":\"123 Main Street, Hanoi\"}"
```

**Step 4: Customer Login**
```bash
curl -X POST http://localhost:8001/api/customers/login/ -H "Content-Type: application/json" -d "{\"email\":\"customer@example.com\",\"password\":\"pass123\"}"
```

**Step 5: Add Book to Cart**
```bash
curl -X POST http://localhost:8006/api/items/ -H "Content-Type: application/json" -d "{\"customer_id\":1,\"book_id\":1,\"quantity\":2}"
```

**Step 6: Create Order**
```bash
curl -X POST http://localhost:8007/api/orders/ -H "Content-Type: application/json" -d "{\"customer_id\":1,\"shipping_address\":\"123 Main Street, Hanoi\",\"payment_method\":\"credit_card\",\"shipping_method\":\"standard\"}"
```

**Step 7: Rate a Book**
```bash
curl -X POST http://localhost:8010/api/ratings/ -H "Content-Type: application/json" -d "{\"book_id\":1,\"customer_id\":1,\"rating\":5,\"comment\":\"Excellent book! Highly recommended.\"}"
```

**Step 4: Browse Catalog**
```bash
curl http://localhost:8005/api/catalog/
```

**Step 5: Add Book to Cart**
```bash
curl -X POST http://localhost:8006/api/items/ -H "Content-Type: application/json" -d "{\"customer_id\":1,\"book_id\":1,\"quantity\":2}"
```

**Step 6: View Cart**
```bash
curl http://localhost:8006/api/carts/customer/1/
```

**Step 7: Create Order**
```bash
curl -X POST http://localhost:8007/api/orders/ -H "Content-Type: application/json" -d "{\"customer_id\":1,\"shipping_address\":\"123 Main St\",\"payment_method\":\"credit_card\",\"shipping_method\":\"standard\"}"
```

**Step 8: Rate the Book**
```bash
curl -X POST http://localhost:8010/api/ratings/ -H "Content-Type: application/json" -d "{\"book_id\":1,\"customer_id\":1,\"rating\":5,\"comment\":\"Excellent book!\"}"
```

**Step 9: Get Recommendations**
```bash
curl http://localhost:8011/api/recommendations/1/
```

## Service URLs

| Service | Port | URL |
|---------|------|-----|
| API Gateway | 8000 | http://localhost:8000 |
| Customer Service | 8001 | http://localhost:8001 |
| Staff Service | 8002 | http://localhost:8002 |
| Manager Service | 8003 | http://localhost:8003 |
| Book Service | 8004 | http://localhost:8004 |
| Catalog Service | 8005 | http://localhost:8005 |
| Cart Service | 8006 | http://localhost:8006 |
| Order Service | 8007 | http://localhost:8007 |
| Payment Service | 8008 | http://localhost:8008 |
| Shipping Service | 8009 | http://localhost:8009 |
| Rating Service | 8010 | http://localhost:8010 |
| Recommender Service | 8011 | http://localhost:8011 |

## Stopping Services

```bash
docker-compose down
```

To remove all data:
```bash
docker-compose down -v
```

## Troubleshooting

### Service Won't Start
```bash
# Check logs
docker-compose logs [service-name]

# Example
docker-compose logs customer-service
```

### Database Connection Issues
```bash
# Restart specific service
docker-compose restart customer-service

# Restart database
docker-compose restart customer-db
```

### Port Already in Use
Edit `docker-compose.yml` and change the port mapping:
```yaml
ports:
  - "8001:8001"  # Change first number to different port
```

## Development

### Rebuild Single Service
```bash
docker-compose up --build customer-service
```

### View Service Logs
```bash
docker-compose logs -f customer-service
```

### Access Database
```bash
docker-compose exec customer-db psql -U postgres -d customer_db
```

## Architecture Overview

```
                        ┌─────────────────┐
                        │   API Gateway   │
                        │   Port 8000     │
                        └────────┬────────┘
                                 │
                ┌────────────────┼────────────────┐
                │                │                │
        ┌───────▼────────┐  ┌───▼────────┐  ┌───▼──────────┐
        │ Customer       │  │ Staff      │  │ Manager      │
        │ Service :8001  │  │ Service    │  │ Service      │
        │                │  │ :8002      │  │ :8003        │
        └───────┬────────┘  └────────────┘  └──────────────┘
                │
        ┌───────▼────────┬─────────┬──────────┐
        │                │         │          │
   ┌────▼─────┐    ┌────▼────┐ ┌──▼──────┐ ┌▼────────┐
   │ Book     │    │ Catalog │ │ Cart    │ │ Order   │
   │ :8004    │◄───┤ :8005   │ │ :8006   │ │ :8007   │
   └──────────┘    └─────────┘ └────┬────┘ └─┬───┬───┘
                                     │        │   │
                            ┌────────┘        │   │
                            │        ┌────────┘   └────────┐
                       ┌────▼────┐   │                     │
                       │ Rating  │   │                     │
                       │ :8010   │   │                     │
                       └─────────┘   │                     │
                              ┌──────▼──────┐      ┌───────▼──────┐
                              │ Payment     │      │ Shipping     │
                              │ :8008       │      │ :8009        │
                              └─────────────┘      └──────────────┘
                       ┌──────────────────┐
                       │ Recommender AI   │
                       │ :8011            │
                       └──────────────────┘
```

Each service has its own PostgreSQL database (Database-per-Service pattern).

## Next Steps

1. Read `API_DOCUMENTATION.md` for complete API reference
2. Check `README.md` for project overview
3. Review architecture diagrams
4. Start building your frontend!

## Production Considerations

For production deployment, you should:
1. Use environment variables for all configuration
2. Implement proper authentication (JWT)
3. Add API rate limiting
4. Use a proper API Gateway (Kong, Nginx)
5. Implement service discovery (Consul, Eureka)
6. Add monitoring (Prometheus, Grafana)
7. Implement circuit breakers
8. Use managed databases
9. Setup CI/CD pipelines
10. Implement proper logging and tracing
