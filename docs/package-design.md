# 4.3. Thiết Kế Chi Tiết Các Gói

Mục này trình bày cách hệ thống được chia thành các gói/module chức năng. Việc chia gói giúp mã nguồn rõ ràng, dễ bảo trì và thuận tiện khi mở rộng. Nội dung phần này chỉ tập trung vào thiết kế module ở mức tổng thể; phần thiết kế chi tiết lớp sẽ được trình bày ở mục 4.4 và sơ đồ lớp chi tiết sẽ được trình bày ở mục 4.5.

## 4.3.1. Tổng Quan Cấu Trúc Gói

Hệ thống được chia thành hai phần chính:

- **Frontend:** xây dựng giao diện người dùng và gọi API đến backend.
- **Backend:** xử lý nghiệp vụ, xác thực, phân quyền và thao tác với database.

```mermaid
flowchart TB
  system[Hệ thống quản lý quán cafe]

  frontend[Frontend<br/>React + Vite]
  backend[Backend<br/>Node.js + Express]
  database[(Database<br/>MySQL)]

  system --> frontend
  system --> backend
  backend --> database
```

Backend được chia thành các module nghiệp vụ chính:

```mermaid
flowchart TB
  backend[Backend Modules]

  auth[Auth Module]
  tables[Tables Module]
  menu[Menu Module]
  orders[Orders Module]
  payments[Payments Module]
  employees[Employees Module]
  inventory[Inventory Module]
  dashboard[Dashboard Module]

  backend --> auth
  backend --> tables
  backend --> menu
  backend --> orders
  backend --> payments
  backend --> employees
  backend --> inventory
  backend --> dashboard
```

Cấu trúc chung của một module backend:

```mermaid
flowchart LR
  route[Routes]
  controller[Controller]
  service[Service]
  prisma[Prisma ORM]
  database[(MySQL)]

  route --> controller
  controller --> service
  service --> prisma
  prisma --> database
```

| Thành phần | Vai trò |
| --- | --- |
| Routes | Khai báo endpoint API và middleware cần thiết. |
| Controller | Nhận request, gọi service và trả response cho frontend. |
| Service | Xử lý nghiệp vụ chính và thao tác với database. |
| Prisma ORM | Trung gian giúp backend đọc/ghi dữ liệu trong MySQL. |

## 4.3.2. Auth Module

Auth Module chịu trách nhiệm xử lý đăng nhập, xác thực và phân quyền người dùng.

| Nội dung | Mô tả |
| --- | --- |
| Mục đích | Đảm bảo chỉ người dùng hợp lệ mới được truy cập hệ thống. |
| Tác nhân sử dụng | Admin, Nhân viên. |
| Chức năng chính | Đăng nhập, kiểm tra tài khoản, tạo token, lấy thông tin người dùng hiện tại. |
| Thành phần chính | `auth.routes.js`, `auth.controller.js`, `auth.service.js`. |
| Bảng dữ liệu liên quan | `users`. |

Luồng xử lý chính:

```mermaid
flowchart LR
  login[Người dùng đăng nhập]
  route[Auth Routes]
  controller[Auth Controller]
  service[Auth Service]
  users[(users)]

  login --> route --> controller --> service --> users
```

## 4.3.3. Tables Module

Tables Module chịu trách nhiệm quản lý bàn trong quán cafe.

| Nội dung | Mô tả |
| --- | --- |
| Mục đích | Quản lý danh sách bàn, số ghế, khu vực và trạng thái bàn. |
| Tác nhân sử dụng | Admin; Nhân viên xem trạng thái bàn khi tạo order. |
| Chức năng chính | Xem bàn, thêm bàn, sửa bàn, xóa/ẩn bàn, cập nhật trạng thái bàn. |
| Thành phần chính | `tables.routes.js`, `tables.controller.js`, `tables.service.js`. |
| Bảng dữ liệu liên quan | `tables`, `orders`. |

Các trạng thái bàn chính:

```mermaid
stateDiagram-v2
  [*] --> EMPTY
  EMPTY --> OCCUPIED: tạo order
  OCCUPIED --> EMPTY: thanh toán/hủy order
  EMPTY --> RESERVED: đặt trước
  RESERVED --> EMPTY: hủy đặt bàn
  RESERVED --> OCCUPIED: nhận bàn
```

## 4.3.4. Menu Module

Menu Module chịu trách nhiệm quản lý menu, món, danh mục, kích cỡ, tùy chọn và công thức nguyên liệu.

| Nội dung | Mô tả |
| --- | --- |
| Mục đích | Cho phép Admin quản lý món bán trong quán và cấu hình thông tin liên quan đến món. |
| Tác nhân sử dụng | Admin; Nhân viên sử dụng dữ liệu món khi tạo order. |
| Chức năng chính | Xem món, thêm món, sửa món, xóa/ngừng bán món, quản lý size, tùy chọn, công thức nguyên liệu. |
| Thành phần chính | `menu.routes.js`, `menu.controller.js`, `menu.service.js`. |
| Bảng dữ liệu liên quan | `categories`, `products`, `product_sizes`, `product_option_groups`, `product_option_choices`, `product_recipes`, `ingredients`. |

Cấu trúc dữ liệu menu:

```mermaid
flowchart TB
  category[Category]
  product[Product/MenuItem]
  size[ProductSize]
  group[ProductOptionGroup]
  choice[ProductOptionChoice]
  recipe[ProductRecipe]
  ingredient[Ingredient]

  category --> product
  product --> size
  product --> group
  group --> choice
  product --> recipe
  recipe --> ingredient
```

## 4.3.5. Orders Module

Orders Module xử lý toàn bộ nghiệp vụ liên quan đến order.

| Nội dung | Mô tả |
| --- | --- |
| Mục đích | Cho phép nhân viên tạo order, gọi thêm món và xử lý thay đổi trong order đang mở. |
| Tác nhân sử dụng | Nhân viên, Admin. |
| Chức năng chính | Tạo order, gọi thêm món, giảm số lượng món, xóa món khỏi order, hủy order, kiểm tra và trừ/hoàn kho. |
| Thành phần chính | `orders.routes.js`, `orders.controller.js`, `orders.service.js`. |
| Bảng dữ liệu liên quan | `orders`, `order_items`, `tables`, `products`, `ingredients`, `stock_transactions`, `product_recipes`, `users`. |

Luồng nghiệp vụ chính của module:

```mermaid
flowchart TD
  start[Nhân viên gửi order]
  validate[Kiểm tra bàn và món]
  stock[Kiểm tra tồn kho]
  save[Lưu order/order_items]
  consume[Trừ kho nguyên liệu]
  table[Cập nhật bàn đang phục vụ]
  done[Trả kết quả]

  start --> validate --> stock
  stock -->|Đủ nguyên liệu| save --> consume --> table --> done
  stock -->|Không đủ| error[Báo lỗi không đủ nguyên liệu]
```

## 4.3.6. Payments Module

Payments Module chịu trách nhiệm xử lý thanh toán order.

| Nội dung | Mô tả |
| --- | --- |
| Mục đích | Ghi nhận thanh toán, cập nhật trạng thái order và trả bàn về trạng thái trống. |
| Tác nhân sử dụng | Nhân viên, Admin. |
| Chức năng chính | Xem order chờ thanh toán, thanh toán order, lưu payment, cập nhật bàn. |
| Thành phần chính | `payments.routes.js`, `payments.controller.js`, `payments.service.js`. |
| Bảng dữ liệu liên quan | `payments`, `orders`, `tables`, `users`. |

Luồng xử lý thanh toán:

```mermaid
flowchart TD
  select[Chọn order cần thanh toán]
  method[Chọn phương thức thanh toán]
  save[Lưu payment]
  paid[Cập nhật order PAID]
  table[Cập nhật bàn EMPTY]
  report[Dữ liệu phục vụ dashboard]

  select --> method --> save --> paid --> table --> report
```

## 4.3.7. Employees Module

Employees Module chịu trách nhiệm quản lý tài khoản nhân viên và quyền hạn.

| Nội dung | Mô tả |
| --- | --- |
| Mục đích | Cho phép Admin quản lý tài khoản nhân viên và admin phụ. |
| Tác nhân sử dụng | Admin. |
| Chức năng chính | Thêm nhân viên, sửa thông tin, khóa/mở tài khoản, thay đổi vai trò, xóa/ẩn tài khoản theo quy tắc nghiệp vụ. |
| Thành phần chính | `employees.routes.js`, `employees.controller.js`, `employees.service.js`. |
| Bảng dữ liệu liên quan | `users`, `orders`, `payments`, `stock_transactions`. |

Quy tắc chính:

```mermaid
flowchart TD
  action[Admin thao tác tài khoản]
  self{Tự thao tác chính mình?}
  owner{Tài khoản admin chủ?}
  allow[Cho phép nếu hợp lệ]
  reject[Từ chối thao tác]

  action --> self
  self -->|Có thao tác nguy hiểm| reject
  self -->|Không| owner
  owner -->|Có| reject
  owner -->|Không| allow
```

## 4.3.8. Inventory Module

Inventory Module chịu trách nhiệm quản lý nguyên liệu và lịch sử kho.

| Nội dung | Mô tả |
| --- | --- |
| Mục đích | Quản lý nguyên liệu, tồn kho, nhập kho, điều chỉnh kho và lịch sử giao dịch kho. |
| Tác nhân sử dụng | Admin. |
| Chức năng chính | Thêm/sửa/xóa nguyên liệu, nhập kho, điều chỉnh kho, xem lịch sử kho, cảnh báo sắp hết/hết hàng. |
| Thành phần chính | `inventory.routes.js`, `inventory.controller.js`, `inventory.service.js`. |
| Bảng dữ liệu liên quan | `ingredients`, `stock_transactions`, `users`, `product_recipes`. |

Luồng xử lý kho:

```mermaid
flowchart TD
  action[Admin nhập kho/điều chỉnh]
  validate[Kiểm tra dữ liệu]
  update[Cập nhật tồn kho]
  history[Ghi stock_transactions]
  status[Cập nhật trạng thái nguyên liệu]

  action --> validate --> update --> history --> status
```

## 4.3.9. Dashboard Module

Dashboard Module chịu trách nhiệm tổng hợp dữ liệu thống kê.

| Nội dung | Mô tả |
| --- | --- |
| Mục đích | Cung cấp thông tin tổng quan về doanh thu, đơn hàng và sản phẩm bán chạy. |
| Tác nhân sử dụng | Admin. |
| Chức năng chính | Thống kê doanh thu, số đơn, sản phẩm bán chạy, đơn hàng gần đây và hiệu suất nhân viên. |
| Thành phần chính | `dashboard.routes.js`, `dashboard.controller.js`, `dashboard.service.js`. |
| Bảng dữ liệu liên quan | `orders`, `order_items`, `payments`, `products`, `users`. |

Dữ liệu dashboard được tổng hợp từ các module vận hành:

```mermaid
flowchart LR
  orders[Orders]
  items[OrderItems]
  payments[Payments]
  products[Products]
  users[Users]
  dashboard[Dashboard]

  orders --> dashboard
  items --> dashboard
  payments --> dashboard
  products --> dashboard
  users --> dashboard
```

## 4.3.10. Nhận Xét

Việc chia hệ thống thành các gói/module theo nghiệp vụ giúp mã nguồn dễ quản lý và dễ mở rộng. Mỗi module đảm nhiệm một nhóm chức năng riêng, có route, controller và service tương ứng. Cách tổ chức này hạn chế phụ thuộc chéo giữa các phần của hệ thống và tạo nền tảng thuận lợi cho việc phát triển thêm chức năng mới trong tương lai.
