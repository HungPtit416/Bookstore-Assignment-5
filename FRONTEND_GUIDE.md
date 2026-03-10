# Hướng dẫn chạy giao diện BookStore

## Bước 1: Build và khởi động toàn bộ hệ thống

```powershell
# Build tất cả services (bao gồm frontend)
docker-compose build

# Khởi động tất cả services
docker-compose up
```

## Bước 2: Chạy migrations (Cửa sổ PowerShell mới)

```powershell
# Customer Service
docker-compose exec customer-service python manage.py migrate

# Staff Service
docker-compose exec staff-service python manage.py migrate

# Manager Service
docker-compose exec manager-service python manage.py migrate

# Book Service
docker-compose exec book-service python manage.py migrate

# Catalog Service
docker-compose exec catalog-service python manage.py migrate

# Cart Service
docker-compose exec cart-service python manage.py migrate

# Order Service
docker-compose exec order-service python manage.py migrate

# Pay Service
docker-compose exec pay-service python manage.py migrate

# Ship Service
docker-compose exec ship-service python manage.py migrate

# Comment Rate Service
docker-compose exec comment-rate-service python manage.py migrate

# Recommender Service
docker-compose exec recommender-ai-service python manage.py migrate
```

## Bước 3: Truy cập giao diện

Mở trình duyệt và truy cập:

🌐 **http://localhost:8080**

## Các endpoint quan trọng

- **Frontend**: http://localhost:8080 (Port 8080)
- **API Gateway**: http://localhost:8000
- **Customer Service**: http://localhost:8001
- **Staff Service**: http://localhost:8002
- **Manager Service**: http://localhost:8003
- **Book Service**: http://localhost:8004
- **Catalog Service**: http://localhost:8005
- **Cart Service**: http://localhost:8006
- **Order Service**: http://localhost:8007
- **Payment Service**: http://localhost:8008
- **Shipment Service**: http://localhost:8009
- **Rating Service**: http://localhost:8010
- **Recommender Service**: http://localhost:8011

## Sử dụng giao diện

### Tính năng chính:

1. **Đăng ký tài khoản mới**
   - Click nút "Đăng ký"
   - Điền thông tin cá nhân
   - Submit form

2. **Đăng nhập**
   - Click nút "Đăng nhập"
   - Nhập email và password
   - Đăng nhập thành công

3. **Xem danh sách sách**
   - Trang chủ hiển thị tất cả sách
   - Sử dụng ô tìm kiếm để lọc

4. **Thêm vào giỏ hàng**
   - Click "Thêm vào giỏ" trên mỗi cuốn sách
   - Số lượng giỏ hàng tự động cập nhật

5. **Xem giỏ hàng**
   - Click nút "Giỏ hàng"
   - Điều chỉnh số lượng
   - Xóa sách không cần

6. **Đặt hàng**
   - Trong giỏ hàng, click "Đặt hàng"
   - Đơn hàng được tạo tự động

7. **Xem đơn hàng**
   - Click "Đơn hàng"
   - Xem lịch sử và trạng thái đơn hàng

## Dừng hệ thống

```powershell
# Dừng tất cả services
docker-compose down

# Dừng và xóa volumes (xóa dữ liệu)
docker-compose down -v
```

## Xem logs

```powershell
# Xem logs tất cả services
docker-compose logs

# Xem logs của frontend
docker-compose logs frontend

# Xem logs của API gateway
docker-compose logs api-gateway

# Xem logs realtime
docker-compose logs -f
```

## Rebuild frontend sau khi thay đổi

```powershell
# Rebuild chỉ frontend
docker-compose up -d --no-deps --build frontend

# Hoặc rebuild toàn bộ
docker-compose up --build
```

## Troubleshooting

### Lỗi "port already in use"
```powershell
# Kiểm tra process đang dùng port 80
netstat -ano | findstr :80

# Kill process nếu cần
taskkill /PID <process_id> /F
```

### Frontend không load được
```powershell
# Kiểm tra status
docker-compose ps

# Restart frontend
docker-compose restart frontend

# Xem logs để debug
docker-compose logs frontend
```

### API không hoạt động
```powershell
# Kiểm tra API Gateway
docker-compose logs api-gateway

# Kiểm tra các services khác
docker-compose ps
```

## Development Mode

Để phát triển frontend without Docker:

```powershell
# Navigate to frontend folder
cd frontend

# Serve với Python
python -m http.server 8080

# Hoặc với Node.js
npx http-server -p 8080
```

Sau đó truy cập: http://localhost:8080

**Lưu ý**: Cần update `API_BASE_URL` trong app.js nếu API Gateway chạy ở port khác 8000.

---

🎉 **Chúc bạn sử dụng vui vẻ!**
