# 🚀 CÁCH CHẠY GIAO DIỆN BOOKSTORE

## ⚡ Chạy nhanh (3 bước)

### Bước 1: Build và chạy
```powershell
docker-compose up --build
```

### Bước 2: Chờ services khởi động (khoảng 30-60 giây)

### Bước 3: Mở trình duyệt
Truy cập: **http://localhost:8080**

---

## 📝 Nếu gặp lỗi database

Mở PowerShell mới và chạy:

```powershell
docker-compose exec customer-service python manage.py migrate
docker-compose exec book-service python manage.py migrate
docker-compose exec cart-service python manage.py migrate
docker-compose exec order-service python manage.py migrate
```

---

## 🎮 Sử dụng giao diện

### 1. Đăng ký tài khoản
- Click "Đăng ký"
- Điền thông tin
- Submit

### 2. Đăng nhập
- Click "Đăng nhập"  
- Nhập email và password

### 3. Mua sách
- Xem sách ở trang chủ
- Click "Thêm vào giỏ"
- Vào "Giỏ hàng"
- Click "Đặt hàng"

### 4. Xem đơn hàng
- Click "Đơn hàng"

---

## 🛑 Dừng hệ thống

```powershell
docker-compose down
```

---

## 📂 Các file giao diện

- `frontend/index.html` - Trang chính
- `frontend/styles.css` - Giao diện
- `frontend/app.js` - Logic xử lý

---

## 🔧 Ports

- Frontend: http://localhost:8080
- API Gateway: http://localhost:8000
- Các services khác: 8001-8011

---

## ❓ Cần thêm trợ giúp?

Xem file chi tiết: [FRONTEND_GUIDE.md](FRONTEND_GUIDE.md)
