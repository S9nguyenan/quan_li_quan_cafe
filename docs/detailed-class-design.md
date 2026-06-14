# 4.4. Thiết Kế Chi Tiết Lớp

Mục này trình bày thiết kế chi tiết các lớp chính trong hệ thống quản lý quán cafe. Các lớp được chia theo ba nhóm:

- **Lớp thực thể (Entity):** biểu diễn dữ liệu nghiệp vụ chính.
- **Lớp điều khiển/xử lý (Controller/Service):** xử lý request và nghiệp vụ.
- **Lớp giao diện (Boundary/Page):** đại diện cho các màn hình tương tác với người dùng.

Phần này tập trung mô tả trách nhiệm, thuộc tính và phương thức chính của từng lớp. Sơ đồ lớp chi tiết sẽ được trình bày ở mục **4.5**.

## 4.4.1. Nhóm Lớp Thực Thể

### Lớp `User`

Lớp `User` đại diện cho tài khoản người dùng trong hệ thống, bao gồm Admin và Nhân viên.

| Thành phần | Mô tả |
| --- | --- |
| Thuộc tính chính | `id`, `fullName`, `username`, `email`, `passwordHash`, `role`, `isActive`, `isSystemOwner` |
| Quan hệ | Một `User` có thể tạo nhiều `Order`, xử lý nhiều `Payment` và thực hiện nhiều `StockTransaction`. |
| Vai trò | Quản lý thông tin đăng nhập, phân quyền và ghi nhận người thực hiện thao tác trong hệ thống. |

Phương thức/nghiệp vụ liên quan:

| Phương thức | Mô tả |
| --- | --- |
| `login()` | Kiểm tra tài khoản và mật khẩu khi đăng nhập. |
| `checkRole()` | Kiểm tra quyền truy cập theo vai trò Admin hoặc Nhân viên. |
| `lockAccount()` | Khóa tài khoản khi cần. |
| `updateProfile()` | Cập nhật thông tin người dùng. |

### Lớp `CafeTable`

Lớp `CafeTable` đại diện cho bàn trong quán cafe.

| Thành phần | Mô tả |
| --- | --- |
| Thuộc tính chính | `id`, `name`, `seats`, `room`, `status`, `isActive` |
| Quan hệ | Một `CafeTable` có thể phát sinh nhiều `Order` theo thời gian. |
| Vai trò | Quản lý trạng thái bàn và hỗ trợ nghiệp vụ tạo order/thanh toán. |

Phương thức/nghiệp vụ liên quan:

| Phương thức | Mô tả |
| --- | --- |
| `createTable()` | Tạo bàn mới. |
| `updateTable()` | Cập nhật thông tin bàn. |
| `setOccupied()` | Chuyển bàn sang trạng thái đang phục vụ khi tạo order. |
| `setEmpty()` | Chuyển bàn về trạng thái trống khi thanh toán hoặc hủy order. |
| `deactivateTable()` | Ẩn bàn không còn sử dụng. |

### Lớp `Category`

Lớp `Category` đại diện cho danh mục món.

| Thành phần | Mô tả |
| --- | --- |
| Thuộc tính chính | `id`, `name` |
| Quan hệ | Một `Category` có thể chứa nhiều `MenuItem`. |
| Vai trò | Phân loại món trong menu như Cà phê, Trà, Bánh, Nước ép. |

### Lớp `MenuItem`

Lớp `MenuItem` đại diện cho món trong menu.

| Thành phần | Mô tả |
| --- | --- |
| Thuộc tính chính | `id`, `name`, `description`, `price`, `imageUrl`, `isActive`, `categoryId` |
| Quan hệ | Thuộc một `Category`, có nhiều `ProductSize`, nhiều `ProductOptionGroup`, nhiều `ProductRecipe` và có thể xuất hiện trong nhiều `OrderItem`. |
| Vai trò | Lưu thông tin món bán trong quán và dữ liệu phục vụ order. |

Phương thức/nghiệp vụ liên quan:

| Phương thức | Mô tả |
| --- | --- |
| `createMenuItem()` | Thêm món mới vào menu. |
| `updateMenuItem()` | Cập nhật thông tin món. |
| `deactivateMenuItem()` | Ngừng bán/ẩn món thay vì xóa cứng nếu đã phát sinh order. |
| `getAvailableQuantity()` | Tính số lượng món có thể làm dựa trên tồn kho nguyên liệu. |

### Lớp `ProductSize`

Lớp `ProductSize` đại diện cho kích cỡ của món.

| Thành phần | Mô tả |
| --- | --- |
| Thuộc tính chính | `id`, `productId`, `label`, `priceAdd`, `sortOrder` |
| Quan hệ | Thuộc một `MenuItem`. |
| Vai trò | Cho phép mỗi món có nhiều kích cỡ và giá cộng thêm khác nhau. |

### Lớp `ProductOptionGroup`

Lớp `ProductOptionGroup` đại diện cho một nhóm tùy chọn của món.

| Thành phần | Mô tả |
| --- | --- |
| Thuộc tính chính | `id`, `productId`, `name`, `sortOrder` |
| Quan hệ | Thuộc một `MenuItem`, gồm nhiều `ProductOptionChoice`. |
| Vai trò | Gom các tùy chọn liên quan như Đường, Đá, Sữa, Topping. |

### Lớp `ProductOptionChoice`

Lớp `ProductOptionChoice` đại diện cho một lựa chọn cụ thể trong nhóm tùy chọn.

| Thành phần | Mô tả |
| --- | --- |
| Thuộc tính chính | `id`, `groupId`, `name`, `priceAdd`, `sortOrder` |
| Quan hệ | Thuộc một `ProductOptionGroup`. |
| Vai trò | Lưu các lựa chọn như Ít đường, Bình thường, Nhiều đường, Thêm đá. |

### Lớp `ProductRecipe`

Lớp `ProductRecipe` đại diện cho công thức nguyên liệu của món.

| Thành phần | Mô tả |
| --- | --- |
| Thuộc tính chính | `id`, `productId`, `ingredientId`, `quantity` |
| Quan hệ | Kết nối `MenuItem` với `Ingredient`. |
| Vai trò | Xác định mỗi món cần bao nhiêu nguyên liệu để phục vụ kiểm tra và trừ kho. |

### Lớp `Ingredient`

Lớp `Ingredient` đại diện cho nguyên liệu trong kho.

| Thành phần | Mô tả |
| --- | --- |
| Thuộc tính chính | `id`, `name`, `unit`, `stock`, `minStock`, `isActive` |
| Quan hệ | Có thể được dùng trong nhiều `ProductRecipe` và có nhiều `StockTransaction`. |
| Vai trò | Quản lý tồn kho nguyên liệu và cảnh báo sắp hết/hết hàng. |

Phương thức/nghiệp vụ liên quan:

| Phương thức | Mô tả |
| --- | --- |
| `createIngredient()` | Thêm nguyên liệu mới. |
| `updateIngredient()` | Cập nhật thông tin nguyên liệu. |
| `increaseStock()` | Tăng tồn kho khi nhập kho. |
| `adjustStock()` | Điều chỉnh tồn kho. |
| `consumeStock()` | Trừ kho khi tạo order/gọi thêm món. |
| `restoreStock()` | Hoàn kho khi hủy order hoặc xóa/giảm món. |
| `getStatus()` | Xác định trạng thái ổn định, sắp hết hoặc hết hàng. |

### Lớp `StockTransaction`

Lớp `StockTransaction` đại diện cho lịch sử giao dịch kho.

| Thành phần | Mô tả |
| --- | --- |
| Thuộc tính chính | `id`, `ingredientId`, `userId`, `type`, `quantity`, `beforeStock`, `afterStock`, `note`, `createdAt` |
| Quan hệ | Thuộc một `Ingredient`, có thể gắn với một `User` thực hiện thao tác. |
| Vai trò | Ghi nhận lịch sử nhập kho, điều chỉnh kho, trừ kho và hoàn kho. |

### Lớp `Order`

Lớp `Order` đại diện cho order của một bàn.

| Thành phần | Mô tả |
| --- | --- |
| Thuộc tính chính | `id`, `tableId`, `userId`, `status`, `totalPrice`, `note` |
| Quan hệ | Thuộc một `CafeTable`, do một `User` tạo, gồm nhiều `OrderItem` và có thể có một `Payment`. |
| Vai trò | Quản lý đơn gọi món của khách theo bàn. |

Phương thức/nghiệp vụ liên quan:

| Phương thức | Mô tả |
| --- | --- |
| `createOrder()` | Tạo order mới cho bàn. |
| `addItems()` | Gọi thêm món vào order đang mở. |
| `updateItemQuantity()` | Giảm số lượng món trong order. |
| `removeItem()` | Xóa món khỏi order. |
| `cancelOrder()` | Hủy order và hoàn kho nguyên liệu. |
| `markPaid()` | Chuyển order sang trạng thái đã thanh toán. |
| `recalculateTotal()` | Tính lại tổng tiền order. |

### Lớp `OrderItem`

Lớp `OrderItem` đại diện cho từng món trong order.

| Thành phần | Mô tả |
| --- | --- |
| Thuộc tính chính | `id`, `orderId`, `menuItemId`, `quantity`, `sizeLabel`, `selectedOptions`, `unitPrice`, `lineTotal` |
| Quan hệ | Thuộc một `Order` và tham chiếu đến một `MenuItem`. |
| Vai trò | Lưu chi tiết món đã gọi, số lượng, kích cỡ, tùy chọn và thành tiền. |

### Lớp `Payment`

Lớp `Payment` đại diện cho thông tin thanh toán của order.

| Thành phần | Mô tả |
| --- | --- |
| Thuộc tính chính | `id`, `orderId`, `cashierId`, `amount`, `method`, `paidAt` |
| Quan hệ | Gắn với một `Order` và có thể gắn với một `User` là thu ngân. |
| Vai trò | Ghi nhận thanh toán và phục vụ thống kê doanh thu. |

Phương thức/nghiệp vụ liên quan:

| Phương thức | Mô tả |
| --- | --- |
| `createPayment()` | Tạo bản ghi thanh toán. |
| `validateOrder()` | Kiểm tra order có thể thanh toán không. |
| `updateOrderPaid()` | Cập nhật trạng thái order thành đã thanh toán. |
| `releaseTable()` | Trả bàn về trạng thái trống sau thanh toán. |

## 4.4.2. Nhóm Lớp Điều Khiển Và Xử Lý

### Lớp `AuthController` và `AuthService`

| Lớp | Trách nhiệm |
| --- | --- |
| `AuthController` | Nhận request đăng nhập, lấy thông tin người dùng hiện tại và trả response cho frontend. |
| `AuthService` | Kiểm tra tài khoản, mật khẩu, trạng thái người dùng và tạo token đăng nhập. |

Phương thức chính:

| Phương thức | Mô tả |
| --- | --- |
| `login()` | Xử lý đăng nhập. |
| `getProfile()` | Lấy thông tin người dùng hiện tại. |

### Lớp `TableController` và `TableService`

| Lớp | Trách nhiệm |
| --- | --- |
| `TableController` | Nhận request quản lý bàn từ frontend. |
| `TableService` | Xử lý thêm, sửa, xóa/ẩn bàn và kiểm tra ràng buộc dữ liệu bàn. |

Phương thức chính:

| Phương thức | Mô tả |
| --- | --- |
| `listTables()` | Lấy danh sách bàn. |
| `createTable()` | Thêm bàn mới. |
| `updateTable()` | Sửa thông tin bàn. |
| `removeTable()` | Xóa hoặc ẩn bàn tùy lịch sử order. |

### Lớp `MenuController` và `MenuService`

| Lớp | Trách nhiệm |
| --- | --- |
| `MenuController` | Nhận request quản lý món từ frontend. |
| `MenuService` | Xử lý món, danh mục, size, tùy chọn, công thức và tính trạng thái tồn kho của món. |

Phương thức chính:

| Phương thức | Mô tả |
| --- | --- |
| `listMenuItems()` | Lấy danh sách món đang bán. |
| `createMenuItem()` | Thêm món mới. |
| `updateMenuItem()` | Sửa thông tin món. |
| `removeMenuItem()` | Xóa hoặc ngừng bán món. |
| `listIngredients()` | Lấy danh sách nguyên liệu để cấu hình công thức. |

### Lớp `OrderController` và `OrderService`

| Lớp | Trách nhiệm |
| --- | --- |
| `OrderController` | Nhận request tạo order, gọi thêm món, hủy order và sửa món trong order. |
| `OrderService` | Xử lý nghiệp vụ order, kiểm tra tồn kho, trừ kho, hoàn kho và cập nhật trạng thái bàn. |

Phương thức chính:

| Phương thức | Mô tả |
| --- | --- |
| `listOrders()` | Lấy danh sách order. |
| `createOrder()` | Tạo order mới. |
| `addOrderItems()` | Gọi thêm món vào order đang mở. |
| `updateOrderItem()` | Giảm số lượng món trong order. |
| `deleteOrderItem()` | Xóa món khỏi order. |
| `cancelOrder()` | Hủy order và hoàn kho. |

### Lớp `PaymentController` và `PaymentService`

| Lớp | Trách nhiệm |
| --- | --- |
| `PaymentController` | Nhận request thanh toán từ frontend. |
| `PaymentService` | Xử lý lưu payment, cập nhật order đã thanh toán và trả bàn về trống. |

Phương thức chính:

| Phương thức | Mô tả |
| --- | --- |
| `createPayment()` | Thanh toán order. |
| `listPayments()` | Lấy lịch sử thanh toán nếu cần. |

### Lớp `EmployeeController` và `EmployeeService`

| Lớp | Trách nhiệm |
| --- | --- |
| `EmployeeController` | Nhận request quản lý nhân viên/admin. |
| `EmployeeService` | Xử lý thêm, sửa, khóa, mở khóa, hạ quyền và bảo vệ tài khoản admin chủ. |

Phương thức chính:

| Phương thức | Mô tả |
| --- | --- |
| `listEmployees()` | Lấy danh sách nhân viên/admin. |
| `createEmployee()` | Tạo tài khoản nhân viên. |
| `updateEmployee()` | Cập nhật thông tin nhân viên. |
| `deleteEmployee()` | Xóa hoặc khóa tài khoản theo quy tắc nghiệp vụ. |

### Lớp `InventoryController` và `InventoryService`

| Lớp | Trách nhiệm |
| --- | --- |
| `InventoryController` | Nhận request quản lý kho từ frontend. |
| `InventoryService` | Xử lý nguyên liệu, nhập kho, điều chỉnh kho và lịch sử giao dịch kho. |

Phương thức chính:

| Phương thức | Mô tả |
| --- | --- |
| `listIngredients()` | Lấy danh sách nguyên liệu. |
| `createIngredient()` | Thêm nguyên liệu mới. |
| `updateIngredient()` | Cập nhật nguyên liệu. |
| `removeIngredient()` | Ẩn nguyên liệu. |
| `createTransaction()` | Nhập kho hoặc điều chỉnh kho. |
| `listTransactions()` | Lấy lịch sử giao dịch kho. |

### Lớp `DashboardController` và `DashboardService`

| Lớp | Trách nhiệm |
| --- | --- |
| `DashboardController` | Nhận request thống kê từ frontend. |
| `DashboardService` | Tổng hợp dữ liệu doanh thu, đơn hàng, sản phẩm bán chạy và hiệu suất nhân viên. |

Phương thức chính:

| Phương thức | Mô tả |
| --- | --- |
| `getOverview()` | Lấy dữ liệu tổng quan dashboard. |
| `getRevenueChart()` | Lấy dữ liệu biểu đồ doanh thu. |
| `getTopProducts()` | Lấy danh sách sản phẩm bán chạy. |
| `getRecentOrders()` | Lấy danh sách đơn hàng gần đây. |

## 4.4.3. Nhóm Lớp Giao Diện

Các lớp giao diện đại diện cho các trang chính trên frontend. Nhóm lớp này không trực tiếp thao tác với database mà gọi API thông qua API client.

| Lớp giao diện | Chức năng |
| --- | --- |
| `LoginPage` | Giao diện đăng nhập. |
| `DashboardPage` | Giao diện dashboard doanh thu. |
| `TablesPage` | Giao diện quản lý bàn. |
| `MenuPage` | Giao diện quản lý món. |
| `MenuCreatePage` | Giao diện thêm/sửa món. |
| `OrdersPage` | Giao diện tạo order và gọi thêm món. |
| `PaymentsPage` | Giao diện thanh toán và xử lý order đang mở. |
| `EmployeesPage` | Giao diện quản lý nhân viên. |
| `InventoryPage` | Giao diện quản lý kho nguyên liệu. |

## 4.4.4. Nhận Xét

Các lớp trong hệ thống được phân chia rõ ràng theo trách nhiệm. Lớp giao diện phụ trách tương tác với người dùng, lớp điều khiển và service xử lý nghiệp vụ, còn lớp thực thể biểu diễn dữ liệu chính trong hệ thống. Cách thiết kế này giúp mã nguồn dễ bảo trì, dễ kiểm thử và dễ mở rộng thêm chức năng mới trong tương lai.
