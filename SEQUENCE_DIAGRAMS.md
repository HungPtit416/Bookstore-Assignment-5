# BookStore Microservices - Sequence Diagrams

## 1) Customer registration with auto cart creation

```mermaid
sequenceDiagram
autonumber
actor User as Customer
participant FE as Frontend
participant GW as API Gateway
participant CS as customer-service
participant CTS as cart-service
participant CDB as customer_db
participant CADB as cart_db

User->>FE: Submit register form
FE->>GW: POST /api/customers/
GW->>CS: Forward register payload
CS->>CDB: Create customer
CDB-->>CS: customer_id
CS->>CTS: POST /api/carts/ {customer_id}
CTS->>CADB: Create cart
CADB-->>CTS: cart created
CTS-->>CS: 201 Created
CS-->>GW: 201 + customer + cart_created=true
GW-->>FE: Return response
FE-->>User: Show success + auto cart created
```

## 2) Browse catalog, ratings, and recommendations

```mermaid
sequenceDiagram
autonumber
actor User as Customer
participant FE as Frontend
participant GW as API Gateway
participant CAS as catalog-service
participant BS as book-service
participant RS as comment-rate-service
participant RAS as recommender-ai-service

User->>FE: Open home/search page
FE->>GW: GET /api/catalog/ or /api/catalog/search/
GW->>CAS: Forward catalog request
CAS->>BS: GET /api/books/ or search endpoint
BS-->>CAS: Book list
CAS-->>GW: Aggregated catalog
GW-->>FE: Render books

User->>FE: Open book detail
FE->>GW: GET /api/ratings/book/{book_id}
GW->>RS: Fetch rating stats
RS-->>GW: Ratings + average
GW-->>FE: Show reviews

FE->>GW: GET /api/recommendations/customer/{customer_id}
GW->>RAS: Request personalized recommendations
RAS->>BS: Query book metadata
RAS-->>GW: Recommended books
GW-->>FE: Show recommendation section
```

## 3) Add item to cart

```mermaid
sequenceDiagram
autonumber
actor User as Customer
participant FE as Frontend
participant GW as API Gateway
participant CTS as cart-service
participant BS as book-service
participant CADB as cart_db

User->>FE: Click Add to cart
FE->>GW: POST /api/items/ {customer_id, book_id, quantity}
GW->>CTS: Forward add item request
CTS->>CADB: Get or create cart by customer_id
CADB-->>CTS: Cart
CTS->>BS: GET /api/books/{book_id}
BS-->>CTS: Book detail + price
CTS->>CADB: Insert/update CartItem
CADB-->>CTS: Saved item
CTS-->>GW: 201 cart snapshot + item
GW-->>FE: Update cart badge/list
FE-->>User: Show add-to-cart success
```

## 4) Place order with payment and shipping orchestration

```mermaid
sequenceDiagram
autonumber
actor User as Customer
participant FE as Frontend
participant GW as API Gateway
participant OS as order-service
participant ODB as order_db
participant CTS as cart-service
participant BS as book-service
participant PS as pay-service
participant SS as ship-service

User->>FE: Click Place order
FE->>GW: POST /api/orders/ {customer_id, address, payment_method, shipping_method}
GW->>OS: Forward order request
OS->>CTS: GET /api/carts/customer/{customer_id}
CTS-->>OS: Cart items + total

alt Cart empty
OS-->>GW: 400 Cart is empty
GW-->>FE: Show error
else Cart has items
OS->>ODB: Create Order(status=pending)
loop For each cart item
OS->>ODB: Create OrderItem
OS->>BS: GET /api/books/{book_id}
BS-->>OS: Current stock
OS->>BS: PATCH /api/books/{book_id} {stock_quantity}
end
OS->>PS: POST /api/payments/
PS-->>OS: Payment result
OS->>SS: POST /api/shipments/
SS-->>OS: Shipment result
OS->>CTS: DELETE /api/clear/{customer_id}
CTS-->>OS: Cart cleared
OS->>ODB: Update order (payment_id, shipment_id, status=confirmed)
OS-->>GW: 201 Created order
GW-->>FE: Return order detail
FE-->>User: Show order success
end
```

## 5) Staff login and book management

```mermaid
sequenceDiagram
autonumber
actor Staff
participant FE as Frontend/Admin UI
participant GW as API Gateway
participant STS as staff-service
participant BS as book-service
participant SDB as staff_db
participant BDB as book_db

Staff->>FE: Login with staff account
FE->>GW: POST /api/staff/login/
GW->>STS: Authenticate
STS->>SDB: Verify credentials
SDB-->>STS: Staff valid
STS-->>GW: Login success
GW-->>FE: Session/user info

Staff->>FE: Create or update book
FE->>GW: POST/PUT /api/books/
GW->>BS: Forward CRUD request
BS->>BDB: Persist changes
BDB-->>BS: Saved book
BS-->>GW: 200/201 response
GW-->>FE: Update inventory UI
```

## 6) Customer rate and comment on a book

```mermaid
sequenceDiagram
autonumber
actor Customer
participant FE as Frontend
participant GW as API Gateway
participant RS as comment-rate-service
participant RDB as rating_db

Customer->>FE: Submit rating/comment
FE->>GW: POST /api/ratings/ {customer_id, book_id, score, comment}
GW->>RS: Forward rating request
RS->>RDB: Create or update rating
RDB-->>RS: Stored rating
RS-->>GW: 201/200 with rating data
GW-->>FE: Return rating result
FE-->>Customer: Show updated review and stats
```
