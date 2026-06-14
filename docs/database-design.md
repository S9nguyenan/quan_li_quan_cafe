# 4.2. Thiết Kế Cơ Sở Dữ Liệu

## 4.2.1. Thiết Kế Tổng Quan

Cơ sở dữ liệu của hệ thống quản lý quán cafe được thiết kế trên hệ quản trị cơ sở dữ liệu **MySQL**. Backend thao tác với cơ sở dữ liệu thông qua **Prisma ORM**, giúp việc truy vấn và quản lý dữ liệu rõ ràng, hạn chế thao tác SQL thủ công trong mã nguồn.

Database của hệ thống có tên:

```text
nmcnpm
```

Cơ sở dữ liệu được thiết kế nhằm đáp ứng các nhóm chức năng chính:

- Quản lý tài khoản và phân quyền.
- Quản lý bàn.
- Quản lý menu/món.
- Tạo order và gọi thêm món.
- Thanh toán.
- Quản lý kho nguyên liệu.
- Thống kê doanh thu.

### Mô hình tổng quan

```mermaid
flowchart LR
  users[Người dùng]
  tables[Bàn]
  menu[Menu / Món]
  orders[Order]
  payments[Thanh toán]
  inventory[Kho nguyên liệu]
  reports[Dashboard / Báo cáo]

  users --> orders
  users --> payments
  users --> inventory
  tables --> orders
  menu --> orders
  menu --> inventory
  orders --> payments
  orders --> reports
  payments --> reports
  inventory --> reports
```

### Nhóm bảng chính

| Nhóm dữ liệu | Các bảng liên quan | Mô tả |
| --- | --- | --- |
| Tài khoản | `users` | Lưu thông tin Admin và Nhân viên. |
| Bàn | `tables` | Lưu thông tin bàn, số ghế, khu vực và trạng thái bàn. |
| Menu | `categories`, `products`, `product_sizes`, `product_option_groups`, `product_option_choices` | Lưu danh mục, món, kích cỡ và tùy chọn món. |
| Order | `orders`, `order_items` | Lưu thông tin order và chi tiết món trong order. |
| Thanh toán | `payments` | Lưu thông tin thanh toán của order. |
| Kho | `ingredients`, `stock_transactions`, `product_recipes` | Lưu nguyên liệu, lịch sử kho và công thức món. |

### Nguyên tắc thiết kế

| STT | Nguyên tắc | Mô tả |
| --- | --- | --- |
| 1 | Chuẩn hóa dữ liệu | Dữ liệu được tách thành nhiều bảng theo đúng nghiệp vụ, tránh lưu trùng lặp không cần thiết. |
| 2 | Sử dụng khóa chính | Mỗi bảng có khóa chính `id` để định danh từng bản ghi. |
| 3 | Sử dụng khóa ngoại | Các bảng có quan hệ với nhau thông qua khóa ngoại để đảm bảo tính liên kết dữ liệu. |
| 4 | Lưu lịch sử vận hành | Các dữ liệu như order, payment, stock transaction được lưu để phục vụ thống kê và kiểm tra lịch sử. |
| 5 | Hạn chế xóa cứng | Với dữ liệu đã phát sinh nghiệp vụ, hệ thống ưu tiên ẩn/ngừng hoạt động thay vì xóa cứng. |
| 6 | Hỗ trợ mở rộng | Cấu trúc bảng cho phép mở rộng thêm chức năng như khuyến mãi, khách hàng, ca làm hoặc nhiều chi nhánh. |

## 4.2.2. Mô Tả Các Bảng Dữ Liệu

### Bảng `users`

Lưu thông tin tài khoản người dùng trong hệ thống, bao gồm Admin và Nhân viên.

| Trường | Kiểu dữ liệu | Ý nghĩa |
| --- | --- | --- |
| `id` | Int | Khóa chính. |
| `full_name` | String | Họ tên người dùng. |
| `username` | String | Tên đăng nhập, không được trùng. |
| `email` | String | Email người dùng, không được trùng. |
| `password_hash` | String | Mật khẩu đã được mã hóa. |
| `role` | Enum | Vai trò người dùng: `admin`, `staff`. |
| `is_active` | Boolean | Trạng thái hoạt động của tài khoản. |
| `is_system_owner` | Boolean | Xác định tài khoản Admin chủ hệ thống. |
| `created_at` | DateTime | Thời gian tạo tài khoản. |
| `updated_at` | DateTime | Thời gian cập nhật gần nhất. |

### Bảng `tables`

Lưu thông tin bàn trong quán cafe.

| Trường | Kiểu dữ liệu | Ý nghĩa |
| --- | --- | --- |
| `id` | Int | Khóa chính. |
| `name` | String | Tên bàn, không được trùng. |
| `seats` | Int | Số ghế của bàn. |
| `room` | String | Khu vực, tầng hoặc phòng của bàn. |
| `status` | Enum | Trạng thái bàn: `empty`, `occupied`, `reserved`. |
| `is_active` | Boolean | Cho biết bàn còn được sử dụng hay đã bị ẩn. |
| `created_at` | DateTime | Thời gian tạo bàn. |
| `updated_at` | DateTime | Thời gian cập nhật gần nhất. |

### Bảng `categories`

Lưu danh mục món trong menu.

| Trường | Kiểu dữ liệu | Ý nghĩa |
| --- | --- | --- |
| `id` | Int | Khóa chính. |
| `name` | String | Tên danh mục, ví dụ Cà phê, Trà, Bánh, Nước ép. |
| `created_at` | DateTime | Thời gian tạo danh mục. |
| `updated_at` | DateTime | Thời gian cập nhật gần nhất. |

### Bảng `products`

Lưu thông tin món trong menu.

| Trường | Kiểu dữ liệu | Ý nghĩa |
| --- | --- | --- |
| `id` | Int | Khóa chính. |
| `name` | String | Tên món, không được trùng. |
| `description` | String | Mô tả ngắn về món. |
| `price` | Decimal | Giá gốc của món. |
| `image_url` | Text | Đường dẫn ảnh của món. |
| `is_active` | Boolean | Trạng thái đang bán hoặc ngừng bán. |
| `category_id` | Int | Khóa ngoại liên kết đến bảng `categories`. |
| `created_at` | DateTime | Thời gian tạo món. |
| `updated_at` | DateTime | Thời gian cập nhật gần nhất. |

### Bảng `product_sizes`

Lưu các kích cỡ của từng món.

| Trường | Kiểu dữ liệu | Ý nghĩa |
| --- | --- | --- |
| `id` | Int | Khóa chính. |
| `product_id` | Int | Khóa ngoại liên kết đến bảng `products`. |
| `label` | String | Tên kích cỡ, ví dụ S, M, L, Miếng, Hộp. |
| `price_add` | Decimal | Giá cộng thêm so với giá gốc. |
| `sort_order` | Int | Thứ tự hiển thị kích cỡ. |
| `created_at` | DateTime | Thời gian tạo. |
| `updated_at` | DateTime | Thời gian cập nhật gần nhất. |

### Bảng `product_option_groups`

Lưu nhóm tùy chọn của món.

| Trường | Kiểu dữ liệu | Ý nghĩa |
| --- | --- | --- |
| `id` | Int | Khóa chính. |
| `product_id` | Int | Khóa ngoại liên kết đến bảng `products`. |
| `name` | String | Tên nhóm tùy chọn, ví dụ Đường, Đá, Sữa, Topping. |
| `sort_order` | Int | Thứ tự hiển thị nhóm tùy chọn. |
| `created_at` | DateTime | Thời gian tạo. |
| `updated_at` | DateTime | Thời gian cập nhật gần nhất. |

### Bảng `product_option_choices`

Lưu các lựa chọn cụ thể trong từng nhóm tùy chọn.

| Trường | Kiểu dữ liệu | Ý nghĩa |
| --- | --- | --- |
| `id` | Int | Khóa chính. |
| `group_id` | Int | Khóa ngoại liên kết đến bảng `product_option_groups`. |
| `name` | String | Tên lựa chọn, ví dụ Ít đường, Bình thường, Nhiều đường. |
| `price_add` | Decimal | Giá cộng thêm nếu lựa chọn có phụ phí. |
| `sort_order` | Int | Thứ tự hiển thị lựa chọn. |
| `created_at` | DateTime | Thời gian tạo. |
| `updated_at` | DateTime | Thời gian cập nhật gần nhất. |

### Bảng `product_recipes`

Lưu công thức nguyên liệu của từng món.

| Trường | Kiểu dữ liệu | Ý nghĩa |
| --- | --- | --- |
| `id` | Int | Khóa chính. |
| `product_id` | Int | Khóa ngoại liên kết đến bảng `products`. |
| `ingredient_id` | Int | Khóa ngoại liên kết đến bảng `ingredients`. |
| `quantity` | Decimal | Số lượng nguyên liệu cần dùng cho một phần món. |
| `created_at` | DateTime | Thời gian tạo. |
| `updated_at` | DateTime | Thời gian cập nhật gần nhất. |

### Bảng `ingredients`

Lưu thông tin nguyên liệu trong kho.

| Trường | Kiểu dữ liệu | Ý nghĩa |
| --- | --- | --- |
| `id` | Int | Khóa chính. |
| `name` | String | Tên nguyên liệu, không được trùng. |
| `unit` | String | Đơn vị tính, ví dụ g, ml, quả. |
| `stock` | Decimal | Số lượng tồn kho hiện tại. |
| `min_stock` | Decimal | Mức cảnh báo sắp hết hàng. |
| `is_active` | Boolean | Trạng thái còn sử dụng hoặc đã ẩn. |
| `created_at` | DateTime | Thời gian tạo. |
| `updated_at` | DateTime | Thời gian cập nhật gần nhất. |

### Bảng `stock_transactions`

Lưu lịch sử giao dịch kho.

| Trường | Kiểu dữ liệu | Ý nghĩa |
| --- | --- | --- |
| `id` | Int | Khóa chính. |
| `ingredient_id` | Int | Khóa ngoại liên kết đến bảng `ingredients`. |
| `user_id` | Int | Người thực hiện giao dịch kho. |
| `type` | Enum | Loại giao dịch: `import`, `adjust`, `consume`. |
| `quantity` | Decimal | Số lượng thay đổi. |
| `before_stock` | Decimal | Tồn kho trước khi giao dịch. |
| `after_stock` | Decimal | Tồn kho sau khi giao dịch. |
| `note` | String | Ghi chú giao dịch. |
| `created_at` | DateTime | Thời gian phát sinh giao dịch. |

### Bảng `orders`

Lưu thông tin order của từng bàn.

| Trường | Kiểu dữ liệu | Ý nghĩa |
| --- | --- | --- |
| `id` | Int | Khóa chính. |
| `table_id` | Int | Khóa ngoại liên kết đến bảng `tables`. |
| `user_id` | Int | Người tạo order. |
| `status` | Enum | Trạng thái order: `open`, `paid`, `cancelled`. |
| `total_price` | Decimal | Tổng tiền của order. |
| `note` | String | Ghi chú order nếu có. |
| `created_at` | DateTime | Thời gian tạo order. |
| `updated_at` | DateTime | Thời gian cập nhật gần nhất. |

### Bảng `order_items`

Lưu chi tiết món trong order.

| Trường | Kiểu dữ liệu | Ý nghĩa |
| --- | --- | --- |
| `id` | Int | Khóa chính. |
| `order_id` | Int | Khóa ngoại liên kết đến bảng `orders`. |
| `product_id` | Int | Khóa ngoại liên kết đến bảng `products`. |
| `quantity` | Int | Số lượng món. |
| `size_label` | String | Kích cỡ đã chọn tại thời điểm order. |
| `selected_options` | Json | Các tùy chọn đã chọn tại thời điểm order. |
| `unit_price` | Decimal | Đơn giá của món. |
| `line_total` | Decimal | Thành tiền của dòng order item. |
| `created_at` | DateTime | Thời gian tạo. |
| `updated_at` | DateTime | Thời gian cập nhật gần nhất. |

### Bảng `payments`

Lưu thông tin thanh toán của order.

| Trường | Kiểu dữ liệu | Ý nghĩa |
| --- | --- | --- |
| `id` | Int | Khóa chính. |
| `order_id` | Int | Khóa ngoại liên kết đến bảng `orders`. |
| `cashier_id` | Int | Nhân viên/Admin thực hiện thanh toán. |
| `amount` | Decimal | Số tiền thanh toán. |
| `method` | Enum | Phương thức thanh toán: tiền mặt, thẻ hoặc chuyển khoản. |
| `paid_at` | DateTime | Thời điểm thanh toán. |
| `created_at` | DateTime | Thời gian tạo. |
| `updated_at` | DateTime | Thời gian cập nhật gần nhất. |
