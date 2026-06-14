# Sequence Diagrams

File này mô tả trình tự tương tác giữa người dùng, frontend, backend và database trong các chức năng chính.

## Đăng Nhập

```mermaid
sequenceDiagram
  actor User as Admin/Nhân viên
  participant FE as Frontend
  participant BE as Backend API
  participant DB as MySQL Database

  User->>FE: Nhập tài khoản và mật khẩu
  FE->>BE: POST /api/auth/login
  BE->>DB: Tìm user theo username
  DB-->>BE: Trả thông tin user và password_hash
  BE->>BE: So sánh mật khẩu bằng bcrypt

  alt Đăng nhập hợp lệ
    BE-->>FE: Trả accessToken và user
    FE->>FE: Lưu accessToken/currentUser
    FE-->>User: Chuyển vào trang theo role
  else Sai tài khoản hoặc mật khẩu
    BE-->>FE: 401 Unauthorized
    FE-->>User: Hiển thị lỗi đăng nhập
  end
```

## Tạo Order

```mermaid
sequenceDiagram
  actor Staff as Nhân viên/Admin
  participant FE as Frontend
  participant BE as Backend API
  participant DB as MySQL Database

  Staff->>FE: Mở trang Order
  FE->>BE: GET /api/tables
  BE->>DB: Lấy bàn đang active
  DB-->>BE: Danh sách bàn
  BE-->>FE: Trả danh sách bàn

  FE->>BE: GET /api/menu-items
  BE->>DB: Lấy món đang active, size, tùy chọn
  DB-->>BE: Danh sách món
  BE-->>FE: Trả danh sách món

  Staff->>FE: Chọn bàn, món, size, tùy chọn
  Staff->>FE: Bấm tạo order
  FE->>BE: POST /api/orders
  BE->>DB: Kiểm tra bàn tồn tại
  BE->>DB: Kiểm tra bàn có order mở không
  BE->>DB: Kiểm tra món và size hợp lệ

  alt Dữ liệu hợp lệ
    BE->>DB: Tạo orders
    BE->>DB: Tạo order_items
    BE->>DB: Cập nhật bàn sang occupied
    DB-->>BE: Order đã tạo
    BE-->>FE: Trả order mới
    FE-->>Staff: Hiển thị tạo order thành công
  else Dữ liệu không hợp lệ
    BE-->>FE: 400 Bad Request
    FE-->>Staff: Hiển thị lỗi
  end
```

## Thanh Toán

```mermaid
sequenceDiagram
  actor Cashier as Nhân viên/Admin
  participant FE as Frontend
  participant BE as Backend API
  participant DB as MySQL Database

  Cashier->>FE: Mở trang Thanh toán
  FE->>BE: GET /api/orders
  BE->>DB: Lấy danh sách order
  DB-->>BE: Danh sách order
  BE-->>FE: Trả order
  FE->>FE: Lọc order status open

  Cashier->>FE: Chọn order chờ thanh toán
  FE-->>Cashier: Hiển thị hóa đơn
  Cashier->>FE: Chọn phương thức thanh toán
  Cashier->>FE: Bấm xác nhận thanh toán

  FE->>BE: POST /api/payments
  BE->>DB: Kiểm tra order tồn tại và chưa thanh toán

  alt Order có thể thanh toán
    BE->>DB: Tạo payment
    BE->>DB: Cập nhật order sang paid
    BE->>DB: Cập nhật bàn sang empty
    DB-->>BE: Thanh toán thành công
    BE-->>FE: Trả payment và order
    FE-->>Cashier: Hiển thị thanh toán thành công
  else Order không hợp lệ
    BE-->>FE: 400/404 Error
    FE-->>Cashier: Hiển thị lỗi thanh toán
  end
```

## Admin Quản Lý Món

```mermaid
sequenceDiagram
  actor Admin
  participant FE as Frontend
  participant BE as Backend API
  participant DB as MySQL Database

  Admin->>FE: Mở trang Món
  FE->>BE: GET /api/menu-items
  BE->>DB: Lấy products, categories, sizes, option groups
  DB-->>BE: Dữ liệu món
  BE-->>FE: Trả danh sách món

  Admin->>FE: Thêm hoặc sửa món
  FE->>BE: POST/PATCH /api/menu-items
  BE->>DB: Upsert category
  BE->>DB: Lưu product
  BE->>DB: Lưu product_sizes
  BE->>DB: Lưu product_option_groups
  BE->>DB: Lưu product_option_choices
  DB-->>BE: Món đã lưu
  BE-->>FE: Trả món đã lưu
  FE-->>Admin: Quay lại danh sách món

  Admin->>FE: Xóa món
  FE->>BE: DELETE /api/menu-items/:id
  BE->>DB: Kiểm tra món có order_items không

  alt Món chưa có lịch sử order
    BE->>DB: Xóa product
    BE-->>FE: mode deleted
  else Món đã có lịch sử order
    BE->>DB: Cập nhật is_active = false
    BE-->>FE: mode deactivated
  end

  FE->>FE: Loại món khỏi danh sách menu
```

## Dashboard Doanh Thu

```mermaid
sequenceDiagram
  actor Admin
  participant FE as Frontend
  participant BE as Backend API
  participant DB as MySQL Database

  Admin->>FE: Mở Dashboard
  FE->>BE: GET /api/dashboard/summary
  BE->>DB: Lấy payments theo thời gian
  BE->>DB: Lấy orders gần đây
  BE->>DB: Lấy order_items và products
  BE->>DB: Lấy users liên quan order/payment
  DB-->>BE: Dữ liệu tổng hợp

  BE->>BE: Tính doanh thu hôm nay
  BE->>BE: Tính doanh thu tháng này
  BE->>BE: Tính top sản phẩm
  BE->>BE: Tính hiệu suất nhân viên
  BE->>BE: Tạo dữ liệu biểu đồ

  BE-->>FE: Trả dashboard summary
  FE-->>Admin: Hiển thị thẻ thống kê, biểu đồ và bảng dữ liệu

  Admin->>FE: Đổi bộ lọc thời gian
  FE->>BE: GET /api/dashboard/summary?preset/from/to
  BE->>DB: Lấy dữ liệu theo thời gian mới
  DB-->>BE: Dữ liệu mới
  BE-->>FE: Trả dashboard summary mới
  FE-->>Admin: Cập nhật dashboard
```

## Ghi Chú

- Frontend luôn gửi `accessToken` trong header `Authorization`.
- Backend dùng middleware `requireAuth` để kiểm tra đăng nhập.
- Các thao tác quản trị như quản lý món, bàn, nhân viên yêu cầu role `ADMIN`.
- Một số dữ liệu có lịch sử vận hành sẽ được ẩn bằng `is_active = false` thay vì xóa cứng.
