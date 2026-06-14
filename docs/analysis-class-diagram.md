# 3.3. Xây Dựng Biểu Đồ Lớp Phân Tích

Biểu đồ lớp phân tích của hệ thống được xây dựng theo hướng BCE:

- **Boundary:** các lớp giao diện tương tác với người dùng.
- **Control:** các lớp điều khiển, xử lý và điều phối nghiệp vụ.
- **Entity:** các lớp thực thể, biểu diễn dữ liệu nghiệp vụ chính.

Để biểu đồ dễ đọc, phần này được chia thành hai biểu đồ:

1. Biểu đồ lớp phân tích tổng quan theo mô hình Boundary - Control - Entity.
2. Biểu đồ lớp thực thể chi tiết.

## 3.3.1. Biểu Đồ Lớp Phân Tích Tổng Quan

```mermaid
classDiagram
  direction LR

  class LoginPage {
    <<Boundary>>
  }

  class MenuPage {
    <<Boundary>>
  }

  class TablesPage {
    <<Boundary>>
  }

  class OrdersPage {
    <<Boundary>>
  }

  class PaymentsPage {
    <<Boundary>>
  }

  class InventoryPage {
    <<Boundary>>
  }

  class EmployeesPage {
    <<Boundary>>
  }

  class DashboardPage {
    <<Boundary>>
  }

  class AuthController {
    <<Control>>
  }

  class MenuController {
    <<Control>>
  }

  class TableController {
    <<Control>>
  }

  class OrderController {
    <<Control>>
  }

  class PaymentController {
    <<Control>>
  }

  class InventoryController {
    <<Control>>
  }

  class EmployeeController {
    <<Control>>
  }

  class DashboardController {
    <<Control>>
  }

  class User {
    <<Entity>>
  }

  class CafeTable {
    <<Entity>>
  }

  class MenuItem {
    <<Entity>>
  }

  class Order {
    <<Entity>>
  }

  class Payment {
    <<Entity>>
  }

  class Ingredient {
    <<Entity>>
  }

  class StockTransaction {
    <<Entity>>
  }

  LoginPage --> AuthController : gửi thông tin đăng nhập
  AuthController --> User : xác thực tài khoản

  MenuPage --> MenuController : quản lý món
  MenuController --> MenuItem : thêm/sửa/ngừng bán
  MenuController --> Ingredient : chọn nguyên liệu công thức

  TablesPage --> TableController : quản lý bàn
  TableController --> CafeTable : thêm/sửa/ẩn bàn

  OrdersPage --> OrderController : tạo order/gọi thêm món
  OrderController --> CafeTable : kiểm tra/cập nhật bàn
  OrderController --> MenuItem : lấy món được chọn
  OrderController --> Order : lưu order
  OrderController --> Ingredient : kiểm tra tồn kho
  OrderController --> StockTransaction : ghi lịch sử trừ/hoàn kho
  OrderController --> User : ghi nhận người tạo order

  PaymentsPage --> PaymentController : thanh toán/hủy order
  PaymentController --> Order : kiểm tra order
  PaymentController --> Payment : lưu thanh toán
  PaymentController --> CafeTable : trả bàn về trống
  PaymentController --> User : ghi nhận thu ngân

  InventoryPage --> InventoryController : quản lý kho
  InventoryController --> Ingredient : thêm/sửa/ẩn nguyên liệu
  InventoryController --> StockTransaction : nhập kho/điều chỉnh kho

  EmployeesPage --> EmployeeController : quản lý nhân viên
  EmployeeController --> User : thêm/sửa/khóa/phân quyền

  DashboardPage --> DashboardController : xem thống kê
  DashboardController --> Order : thống kê đơn
  DashboardController --> Payment : thống kê doanh thu
  DashboardController --> MenuItem : thống kê món bán chạy
```

## 3.3.2. Biểu Đồ Lớp Thực Thể Chi Tiết

```mermaid
classDiagram
  direction TB

  class User {
    +id
    +fullName
    +username
    +email
    +passwordHash
    +role
    +isActive
    +isSystemOwner
  }

  class CafeTable {
    +id
    +name
    +seats
    +room
    +status
    +isActive
  }

  class Category {
    +id
    +name
  }

  class MenuItem {
    +id
    +name
    +description
    +price
    +imageUrl
    +isActive
    +categoryId
  }

  class ProductSize {
    +id
    +productId
    +label
    +priceAdd
    +sortOrder
  }

  class ProductOptionGroup {
    +id
    +productId
    +name
    +sortOrder
  }

  class ProductOptionChoice {
    +id
    +groupId
    +name
    +priceAdd
    +sortOrder
  }

  class ProductRecipe {
    +id
    +productId
    +ingredientId
    +quantity
  }

  class Ingredient {
    +id
    +name
    +unit
    +stock
    +minStock
    +isActive
  }

  class StockTransaction {
    +id
    +ingredientId
    +userId
    +type
    +quantity
    +beforeStock
    +afterStock
    +note
  }

  class Order {
    +id
    +tableId
    +userId
    +status
    +totalPrice
    +note
  }

  class OrderItem {
    +id
    +orderId
    +menuItemId
    +quantity
    +sizeLabel
    +selectedOptions
    +unitPrice
    +lineTotal
  }

  class Payment {
    +id
    +orderId
    +cashierId
    +amount
    +method
    +paidAt
  }

  User "1" --> "0..*" Order : tạo
  User "1" --> "0..*" Payment : thu ngân
  User "1" --> "0..*" StockTransaction : thực hiện

  CafeTable "1" --> "0..*" Order : phát sinh

  Category "1" --> "0..*" MenuItem : phân loại

  MenuItem "1" --> "0..*" ProductSize : có
  MenuItem "1" --> "0..*" ProductOptionGroup : có
  ProductOptionGroup "1" --> "1..*" ProductOptionChoice : gồm

  MenuItem "1" --> "0..*" ProductRecipe : có công thức
  Ingredient "1" --> "0..*" ProductRecipe : được sử dụng

  Ingredient "1" --> "0..*" StockTransaction : ghi nhận

  Order "1" --> "1..*" OrderItem : gồm
  MenuItem "1" --> "0..*" OrderItem : được chọn

  Order "1" --> "0..1" Payment : thanh toán
```

## 3.3.3. Giải Thích Một Số Quan Hệ Chính

| Quan hệ | Ý nghĩa |
| --- | --- |
| User - Order | Một người dùng có thể tạo nhiều order, mỗi order thuộc về một người tạo. |
| User - Payment | Một người dùng có thể là thu ngân cho nhiều lần thanh toán. |
| CafeTable - Order | Một bàn có thể phát sinh nhiều order theo thời gian. |
| Category - MenuItem | Một danh mục có thể có nhiều món. |
| MenuItem - ProductSize | Một món có thể có nhiều kích cỡ khác nhau. |
| MenuItem - ProductOptionGroup | Một món có thể có nhiều nhóm tùy chọn như Đường, Đá, Sữa, Topping. |
| ProductOptionGroup - ProductOptionChoice | Một nhóm tùy chọn gồm nhiều lựa chọn cụ thể. |
| MenuItem - ProductRecipe | Một món có thể có nhiều dòng công thức nguyên liệu. |
| Ingredient - ProductRecipe | Một nguyên liệu có thể được dùng trong nhiều công thức món. |
| Ingredient - StockTransaction | Một nguyên liệu có thể có nhiều giao dịch kho. |
| Order - OrderItem | Một order hợp lệ phải có ít nhất một món. |
| MenuItem - OrderItem | Một món có thể xuất hiện trong nhiều chi tiết order. |
| Order - Payment | Một order chưa thanh toán thì chưa có payment; sau khi thanh toán thì có một payment. |

## 3.3.4. Ghi Chú

- Ký hiệu `0..*` nghĩa là có thể không có hoặc có nhiều.
- Ký hiệu `1..*` nghĩa là có ít nhất một và có thể nhiều.
- Ký hiệu `0..1` nghĩa là có thể không có hoặc có tối đa một.
- Biểu đồ tổng quan giúp thể hiện luồng Boundary - Control - Entity.
- Biểu đồ thực thể chi tiết giúp thể hiện cấu trúc dữ liệu và quan hệ nghiệp vụ chính của hệ thống.
