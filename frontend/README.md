# BookStore Frontend

Giao diện web cho hệ thống BookStore Microservices.

## Tính năng

### Khách hàng
- 📚 Xem danh sách sách
- 🔍 Tìm kiếm sách theo tên, tác giả
- 👤 Đăng ký/Đăng nhập tài khoản
- 🛒 Thêm sách vào giỏ hàng
- 💳 Đặt hàng
- 📦 Xem lịch sử đơn hàng
- ⭐ Xem đánh giá và xếp hạng sách

### Giao diện
- Responsive design (hỗ trợ mobile, tablet, desktop)
- Modern UI với màu sắc thân thiện
- Thông báo realtime
- Modal dialogs cho đăng nhập/đăng ký

## Công nghệ sử dụng

- **HTML5**: Cấu trúc trang web
- **CSS3**: Styling với custom properties và flexbox/grid
- **JavaScript (Vanilla)**: Logic và API integration
- **Nginx**: Web server để serve static files và proxy API
- **Docker**: Containerization

## Cấu trúc thư mục

```
frontend/
├── index.html          # Trang chính
├── styles.css          # CSS styling
├── app.js              # JavaScript logic
├── nginx.conf          # Cấu hình Nginx
├── Dockerfile          # Docker configuration
└── README.md           # Documentation này
```

## API Endpoints được sử dụng

Giao diện tương tác với các API thông qua API Gateway:

- `GET /books/` - Lấy danh sách sách
- `GET /books/{id}/` - Lấy chi tiết sách
- `POST /customers/` - Đăng ký khách hàng
- `POST /customers/login/` - Đăng nhập
- `GET /carts/` - Xem giỏ hàng
- `POST /carts/items/` - Thêm sách vào giỏ
- `POST /orders/` - Tạo đơn hàng
- `GET /orders/` - Xem danh sách đơn hàng
- `GET /ratings/` - Xem đánh giá

## Chạy Frontend

### Với Docker (Khuyến nghị)

```bash
# Build và chạy toàn bộ hệ thống (bao gồm frontend)
docker-compose up --build

# Hoặc chỉ build frontend
docker-compose up --build frontend
```

Frontend sẽ chạy tại: **http://localhost**

### Chạy local (Development)

Để phát triển local, bạn có thể sử dụng bất kỳ web server nào:

```bash
# Sử dụng Python
cd frontend
python -m http.server 8080

# Sử dụng Node.js
npx http-server -p 8080

# Sử dụng PHP
php -S localhost:8080
```

**Lưu ý**: Khi chạy local, bạn cần đảm bảo API Gateway đang chạy ở `http://localhost:8000` hoặc cập nhật `API_BASE_URL` trong [app.js](app.js).

## Cấu hình

### API Base URL

Mặc định, frontend gọi API tại `http://localhost:8000`. Để thay đổi, edit file [app.js](app.js):

```javascript
const API_BASE_URL = 'http://your-api-url:8000';
```

### Nginx Configuration

File [nginx.conf](nginx.conf) cấu hình:
- Serve static files
- Proxy API requests đến API Gateway
- CORS headers
- Cache static assets

## Sử dụng

### 1. Đăng ký tài khoản
- Click nút "Đăng ký"
- Điền thông tin: Họ tên, Email, Mật khẩu, Số điện thoại, Địa chỉ
- Click "Đăng ký"

### 2. Đăng nhập
- Click nút "Đăng nhập"
- Nhập Email và Mật khẩu
- Click "Đăng nhập"

### 3. Xem và tìm sách
- Danh sách sách hiển thị ở trang chủ
- Sử dụng ô tìm kiếm để lọc sách
- Click "Chi tiết" để xem thông tin chi tiết

### 4. Mua sách
- Click "Thêm vào giỏ" trên sách muốn mua
- Click "Giỏ hàng" để xem các sách đã chọn
- Điều chỉnh số lượng hoặc xóa sách
- Click "Đặt hàng" để hoàn tất

### 5. Xem đơn hàng
- Click "Đơn hàng" để xem lịch sử mua hàng
- Xem trạng thái và chi tiết từng đơn

## Features Coming Soon

- [ ] Chức năng đánh giá và bình luận sách
- [ ] Xem gợi ý sách từ AI
- [ ] Trang quản lý cho Staff và Manager
- [ ] Theo dõi trạng thái giao hàng
- [ ] Thanh toán online
- [ ] Wishlist
- [ ] So sánh sách
- [ ] Dark mode

## Troubleshooting

### Không kết nối được API
- Kiểm tra API Gateway đang chạy: `docker-compose ps`
- Kiểm tra logs: `docker-compose logs api-gateway`
- Kiểm tra CORS trong nginx config

### Giỏ hàng bị mất khi refresh
- Hiện tại giỏ hàng lưu trong memory
- Cần đăng nhập lại hoặc implement localStorage persistence

### Không thấy sách
- Kiểm tra book-service đang chạy
- Nếu API không hoạt động, frontend sẽ hiển thị dữ liệu mẫu

## License

This project is part of the BookStore Microservices Architecture.
