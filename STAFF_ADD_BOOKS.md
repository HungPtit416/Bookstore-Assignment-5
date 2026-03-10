# Hướng dẫn Staff thêm sách qua Postman

## Bước 1: Đăng ký tài khoản Staff

**URL:** `http://localhost:8002/api/staff/`  
**Method:** POST  
**Headers:** `Content-Type: application/json`

**Body (raw JSON):**
```json
{
    "email": "staff@bookstore.com",
    "password": "staff123",
    "first_name": "Jane",
    "last_name": "Manager",
    "phone": "0123456789",
    "role": "staff"
}
```

**Response thành công:**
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

✅ **LƯU Ý:** Lưu lại `id` của staff (ví dụ: `id = 1`) để dùng cho bước tiếp theo.

---

## Bước 2: Tạo sách (sử dụng staff_id từ Bước 1)

**URL:** `http://localhost:8004/api/books/`  
**Method:** POST  
**Headers:** `Content-Type: application/json`

**Body (raw JSON):**
```json
{
    "title": "Python Programming",
    "author": "John Smith",
    "isbn": "9781234567890",
    "description": "Learn Python from scratch",
    "price": 299000,
    "stock_quantity": 50,
    "category": "Programming",
    "publisher": "Tech Books Publishing",
    "published_date": "2023-01-15",
    "created_by": 1
}
```

**Response thành công:**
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
    "publisher": "Tech Books Publishing",
    "published_date": "2023-01-15",
    "is_available": true,
    "created_by": 1,
    "created_at": "2026-03-10T08:05:00Z"
}
```

---

## Bước 3: Tạo thêm nhiều sách

### Sách 2: Clean Code
```json
{
    "title": "Clean Code",
    "author": "Robert C. Martin",
    "isbn": "9780132350884",
    "description": "A Handbook of Agile Software Craftsmanship",
    "price": 450000,
    "stock_quantity": 30,
    "category": "Programming",
    "publisher": "Prentice Hall",
    "published_date": "2008-08-01",
    "created_by": 1
}
```

### Sách 3: Đắc Nhân Tâm
```json
{
    "title": "Đắc Nhân Tâm",
    "author": "Dale Carnegie",
    "isbn": "9788935235564",
    "description": "Cuốn sách về nghệ thuật giao tiếp và ứng xử",
    "price": 85000,
    "stock_quantity": 100,
    "category": "Kỹ năng sống",
    "publisher": "NXB Tổng hợp TP.HCM",
    "published_date": "2020-05-10",
    "created_by": 1
}
```

### Sách 4: Sapiens
```json
{
    "title": "Sapiens: Lược sử loài người",
    "author": "Yuval Noah Harari",
    "isbn": "9786041134249",
    "description": "Từ khi xuất hiện đến nay, loài người đã trải qua những thay đổi như thế nào?",
    "price": 189000,
    "stock_quantity": 45,
    "category": "Lịch sử",
    "publisher": "NXB Thế giới",
    "published_date": "2018-03-20",
    "created_by": 1
}
```

### Sách 5: Nhà Giả Kim
```json
{
    "title": "Nhà Giả Kim",
    "author": "Paulo Coelho",
    "isbn": "9786041104204",
    "description": "Câu chuyện về chàng chăn cừu và hành trình tìm kiếm kho báu",
    "price": 79000,
    "stock_quantity": 60,
    "category": "Tiểu thuyết",
    "publisher": "NXB Hội Nhà Văn",
    "published_date": "2019-07-15",
    "created_by": 1
}
```

---

## Bước 4: Kiểm tra danh sách sách

**URL:** `http://localhost:8004/api/books/`  
**Method:** GET

Hoặc qua API Gateway:
**URL:** `http://localhost:8000/api/books/`  
**Method:** GET

---

## Lưu ý quan trọng

1. **created_by** phải là ID của staff từ bước đăng ký
2. **price** sử dụng VNĐ - số nguyên không có dấu thập phân (299000 không phải 299000.00)
3. Phải có **Content-Type: application/json** trong Headers
4. Chỉ staff mới được phép tạo/sửa/xóa sách

---

## Các thao tác khác với sách

### Xem chi tiết một quyển sách
```
GET http://localhost:8004/api/books/1/
```

### Tìm kiếm sách
```
GET http://localhost:8004/api/books/search/?q=python
```

### Lọc theo category
```
GET http://localhost:8004/api/books/by_category/?category=Programming
```

### Cập nhật sách
```
PUT http://localhost:8004/api/books/1/
Content-Type: application/json

{
    "price": 320000,
    "stock_quantity": 150
}
```

### Xóa sách
```
DELETE http://localhost:8004/api/books/1/
```

---

## Truy cập Frontend

Sau khi tạo sách xong, mở trình duyệt:
**http://localhost:8080**

Bạn sẽ thấy các sách vừa tạo hiển thị trên giao diện.

Nếu không thấy, nhấn **Ctrl + Shift + R** (hard refresh) để xóa cache trình duyệt.

---

## Tài liệu đầy đủ

Xem [API_DOCUMENTATION.md](API_DOCUMENTATION.md) cho đầy đủ tất cả API endpoints.
