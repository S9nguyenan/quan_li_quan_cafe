# 4.4. Thiết Kế Chi Tiết Lớp - Bản Tối Ưu

Phần này trình bày thiết kế chi tiết các lớp chính của hệ thống quản lý quán cafe theo hướng gần với cấu trúc chương trình thực tế. Khác với phần thiết kế cơ sở dữ liệu, nội dung ở đây không tập trung mô tả lại toàn bộ bảng dữ liệu, mà tập trung vào trách nhiệm xử lý của từng nhóm lớp trong hệ thống.

Các lớp được chia thành bốn nhóm chính:

- **Boundary/Page:** lớp giao diện, đại diện cho các màn hình người dùng thao tác.
- **API Client:** lớp trung gian ở frontend dùng để gọi REST API.
- **Controller:** lớp tiếp nhận request từ frontend và trả response.
- **Service:** lớp xử lý nghiệp vụ chính của hệ thống.
- **Entity/Model:** lớp dữ liệu nghiệp vụ quan trọng, chỉ mô tả ở mức cần thiết để tránh trùng với phần thiết kế cơ sở dữ liệu.

## 4.4.1. Tổng Quan Phân Lớp

```mermaid
flowchart LR
    User[Người dùng]
    Page[Boundary/Page<br/>React Pages]
    Api[API Client<br/>Frontend Services]
    Controller[Controller<br/>Express Controllers]
    Service[Service<br/>Business Logic]
    Model[Entity/Model<br/>Prisma Models]
    Database[(MySQL Database)]

    User --> Page
    Page --> Api
    Api --> Controller
    Controller --> Service
    Service --> Model
    Model --> Database
```

Mỗi nhóm lớp có vai trò riêng:

| Nhóm lớp | Vai trò chính |
| --- | --- |
| Boundary/Page | Hiển thị giao diện, nhận thao tác từ người dùng, kiểm tra dữ liệu nhập cơ bản. |
| API Client | Đóng gói cách gọi API từ frontend đến backend. |
| Controller | Nhận request, lấy dữ liệu đầu vào, gọi service phù hợp và trả kết quả. |
| Service | Xử lý nghiệp vụ chính, kiểm tra quy tắc, tính toán, cập nhật nhiều dữ liệu liên quan. |
| Entity/Model | Đại diện dữ liệu nghiệp vụ được lưu bằng Prisma/MySQL. |

## 4.4.2. Nhóm Lớp Boundary/Page

Nhóm lớp Boundary/Page nằm ở frontend. Các lớp này không thao tác trực tiếp với database mà gọi API thông qua API client.

### `LoginPage`

| Mục | Nội dung |
| --- | --- |
| Vai trò | Cung cấp giao diện đăng nhập cho admin và nhân viên. |
| Dữ liệu xử lý | `username`, `password`, thông tin lỗi đăng nhập. |
| Phương thức/chức năng chính | Nhập tài khoản, gửi yêu cầu đăng nhập, lưu token, chuyển hướng sau đăng nhập. |
| Lớp liên quan | `authApi`, `AuthController`, `AuthService`. |

### `DashboardPage`

| Mục | Nội dung |
| --- | --- |
| Vai trò | Hiển thị thống kê doanh thu, số đơn, sản phẩm bán chạy và hiệu suất nhân viên. |
| Dữ liệu xử lý | Doanh thu theo thời gian, top sản phẩm, đơn hàng gần đây, bộ lọc thời gian. |
| Phương thức/chức năng chính | Chọn khoảng thời gian, tải dữ liệu dashboard, hiển thị biểu đồ và bảng thống kê. |
| Lớp liên quan | `dashboardApi`, `DashboardController`, `DashboardService`. |

### `TablesPage`

| Mục | Nội dung |
| --- | --- |
| Vai trò | Quản lý bàn trong quán. |
| Dữ liệu xử lý | Tên bàn, số ghế, khu vực/phòng, trạng thái bàn. |
| Phương thức/chức năng chính | Thêm bàn, sửa bàn, xóa/ẩn bàn, lọc trạng thái bàn. |
| Lớp liên quan | `tablesApi`, `TableController`, `TableService`. |

### `MenuPage`

| Mục | Nội dung |
| --- | --- |
| Vai trò | Hiển thị danh sách món và cho phép admin quản lý món. |
| Dữ liệu xử lý | Danh sách món, danh mục, trạng thái bán, hình ảnh, giá, tồn kho khả dụng. |
| Phương thức/chức năng chính | Tìm kiếm món, lọc theo danh mục, mở trang thêm/sửa món, xóa hoặc ngừng bán món. |
| Lớp liên quan | `menuApi`, `MenuController`, `MenuService`. |

### `MenuCreatePage`

| Mục | Nội dung |
| --- | --- |
| Vai trò | Giao diện thêm mới hoặc chỉnh sửa món. |
| Dữ liệu xử lý | Thông tin món, kích cỡ, nhóm tùy chọn, lựa chọn tùy chọn, công thức nguyên liệu. |
| Phương thức/chức năng chính | Tạo món, cập nhật món, cấu hình size, cấu hình topping/tùy chọn, cấu hình công thức kho. |
| Lớp liên quan | `MenuForm`, `menuApi`, `MenuController`, `MenuService`, `InventoryService`. |

### `OrdersPage`

| Mục | Nội dung |
| --- | --- |
| Vai trò | Cho nhân viên tạo order và gọi thêm món cho bàn đang phục vụ. |
| Dữ liệu xử lý | Bàn được chọn, món được chọn, size, tùy chọn, số lượng, ghi chú. |
| Phương thức/chức năng chính | Chọn bàn, lọc món, chọn tùy chọn món, tạo order, gọi thêm món, kiểm tra số lượng có thể bán. |
| Lớp liên quan | `ordersApi`, `OrderController`, `OrderService`, `InventoryService`. |

### `PaymentsPage`

| Mục | Nội dung |
| --- | --- |
| Vai trò | Xử lý thanh toán cho các order đang mở. |
| Dữ liệu xử lý | Order chưa thanh toán, danh sách món, tổng tiền, phương thức thanh toán. |
| Phương thức/chức năng chính | Xem hóa đơn, giảm/xóa món trong order, thanh toán, trả bàn về trạng thái trống. |
| Lớp liên quan | `paymentsApi`, `PaymentController`, `PaymentService`, `OrderService`. |

### `EmployeesPage`

| Mục | Nội dung |
| --- | --- |
| Vai trò | Quản lý tài khoản nhân viên và admin. |
| Dữ liệu xử lý | Tên nhân viên, tài khoản, vai trò, trạng thái hoạt động. |
| Phương thức/chức năng chính | Thêm nhân viên, sửa thông tin, khóa/mở khóa tài khoản, hạ quyền admin phụ, bảo vệ admin chủ. |
| Lớp liên quan | `employeesApi`, `EmployeeController`, `EmployeeService`. |

### `InventoryPage`

| Mục | Nội dung |
| --- | --- |
| Vai trò | Quản lý kho nguyên liệu. |
| Dữ liệu xử lý | Nguyên liệu, đơn vị tính, tồn kho, mức cảnh báo, lịch sử nhập/xuất/điều chỉnh. |
| Phương thức/chức năng chính | Thêm nguyên liệu, sửa nguyên liệu, nhập kho, điều chỉnh kho, lọc hết hàng/sắp hết. |
| Lớp liên quan | `inventoryApi`, `InventoryController`, `InventoryService`. |

## 4.4.3. Nhóm Lớp API Client

API Client là nhóm lớp/hàm nằm ở frontend, có nhiệm vụ chuẩn hóa việc gọi API. Nhóm này giúp các trang giao diện không phải viết lặp lại logic gọi `fetch`, gắn token, xử lý lỗi hoặc parse response.

### `apiClient`

| Mục | Nội dung |
| --- | --- |
| Vai trò | Cấu hình URL backend, gắn token đăng nhập và xử lý response chung. |
| Dữ liệu xử lý | Access token, endpoint, method, body, lỗi API. |
| Phương thức/chức năng chính | `get()`, `post()`, `put()`, `patch()`, `delete()`. |
| Lớp liên quan | Tất cả API module frontend. |

### Các API module frontend

| Lớp/module | Vai trò |
| --- | --- |
| `authApi` | Gọi API đăng nhập và lấy thông tin người dùng hiện tại. |
| `tablesApi` | Gọi API quản lý bàn. |
| `menuApi` | Gọi API danh mục, món, size, tùy chọn và công thức. |
| `ordersApi` | Gọi API tạo order, gọi thêm món, sửa/xóa món trong order. |
| `paymentsApi` | Gọi API thanh toán. |
| `employeesApi` | Gọi API quản lý nhân viên. |
| `inventoryApi` | Gọi API quản lý nguyên liệu và giao dịch kho. |
| `dashboardApi` | Gọi API thống kê dashboard. |

## 4.4.4. Nhóm Lớp Controller

Controller nằm ở backend, có nhiệm vụ tiếp nhận request từ frontend, kiểm tra dữ liệu đầu vào ở mức cơ bản, gọi service để xử lý nghiệp vụ và trả kết quả cho frontend.

### `AuthController`

| Mục | Nội dung |
| --- | --- |
| Vai trò | Điều phối các request liên quan đến đăng nhập. |
| Request xử lý | `POST /auth/login`, `GET /auth/me`. |
| Phương thức chính | `login(req, res)`, `getProfile(req, res)`. |
| Service sử dụng | `AuthService`. |

### `TableController`

| Mục | Nội dung |
| --- | --- |
| Vai trò | Điều phối các request quản lý bàn. |
| Request xử lý | Lấy danh sách bàn, thêm bàn, sửa bàn, xóa/ẩn bàn. |
| Phương thức chính | `getTables()`, `createTable()`, `updateTable()`, `deleteTable()`. |
| Service sử dụng | `TableService`. |

### `MenuController`

| Mục | Nội dung |
| --- | --- |
| Vai trò | Điều phối các request quản lý menu. |
| Request xử lý | Lấy món, thêm món, sửa món, xóa/ngừng bán món, lấy danh mục. |
| Phương thức chính | `getMenuItems()`, `createMenuItem()`, `updateMenuItem()`, `deleteMenuItem()`. |
| Service sử dụng | `MenuService`. |

### `OrderController`

| Mục | Nội dung |
| --- | --- |
| Vai trò | Điều phối các request tạo order và chỉnh sửa order. |
| Request xử lý | Tạo order, gọi thêm món, giảm số lượng món, xóa món, hủy order. |
| Phương thức chính | `createOrder()`, `addItems()`, `updateItemQuantity()`, `deleteItem()`, `cancelOrder()`. |
| Service sử dụng | `OrderService`. |

### `PaymentController`

| Mục | Nội dung |
| --- | --- |
| Vai trò | Điều phối request thanh toán. |
| Request xử lý | Lấy order chờ thanh toán, thanh toán order. |
| Phương thức chính | `getPayableOrders()`, `createPayment()`. |
| Service sử dụng | `PaymentService`. |

### `EmployeeController`

| Mục | Nội dung |
| --- | --- |
| Vai trò | Điều phối request quản lý tài khoản nhân viên/admin. |
| Request xử lý | Thêm, sửa, khóa, mở khóa, hạ quyền hoặc xóa tài khoản theo quy tắc. |
| Phương thức chính | `getEmployees()`, `createEmployee()`, `updateEmployee()`, `deleteEmployee()`. |
| Service sử dụng | `EmployeeService`. |

### `InventoryController`

| Mục | Nội dung |
| --- | --- |
| Vai trò | Điều phối request quản lý kho. |
| Request xử lý | Quản lý nguyên liệu, nhập kho, điều chỉnh kho, xem lịch sử giao dịch kho. |
| Phương thức chính | `getIngredients()`, `createIngredient()`, `updateIngredient()`, `deleteIngredient()`, `createTransaction()`. |
| Service sử dụng | `InventoryService`. |

### `DashboardController`

| Mục | Nội dung |
| --- | --- |
| Vai trò | Điều phối request thống kê. |
| Request xử lý | Lấy tổng quan doanh thu, biểu đồ, top sản phẩm, đơn gần đây. |
| Phương thức chính | `getOverview()`, `getRevenueChart()`, `getTopProducts()`, `getRecentOrders()`. |
| Service sử dụng | `DashboardService`. |

## 4.4.5. Nhóm Lớp Service

Service là phần quan trọng nhất trong thiết kế lớp vì đây là nơi xử lý nghiệp vụ chính. Các quy tắc như kiểm tra quyền, kiểm tra tồn kho, cập nhật trạng thái bàn, tính tổng tiền và ghi nhận thanh toán đều được xử lý tại tầng này.

### `AuthService`

| Mục | Nội dung |
| --- | --- |
| Vai trò | Xử lý nghiệp vụ đăng nhập và xác thực người dùng. |
| Dữ liệu xử lý | Tài khoản, mật khẩu, trạng thái người dùng, vai trò, token. |
| Phương thức chính | `login()`, `getCurrentUser()`, `verifyPassword()`, `generateToken()`. |
| Quy tắc nghiệp vụ | Chỉ tài khoản đang hoạt động mới được đăng nhập; token phải hợp lệ khi truy cập API cần xác thực. |

### `TableService`

| Mục | Nội dung |
| --- | --- |
| Vai trò | Xử lý nghiệp vụ quản lý bàn. |
| Dữ liệu xử lý | Bàn, số ghế, khu vực, trạng thái bàn, order liên quan. |
| Phương thức chính | `listTables()`, `createTable()`, `updateTable()`, `deleteTable()`, `setTableOccupied()`, `setTableEmpty()`. |
| Quy tắc nghiệp vụ | Không xóa cứng bàn đã phát sinh order; bàn có order đang mở phải ở trạng thái đang phục vụ. |

### `MenuService`

| Mục | Nội dung |
| --- | --- |
| Vai trò | Xử lý nghiệp vụ quản lý món. |
| Dữ liệu xử lý | Món, danh mục, kích cỡ, tùy chọn, công thức nguyên liệu, trạng thái bán. |
| Phương thức chính | `listMenuItems()`, `createMenuItem()`, `updateMenuItem()`, `deleteMenuItem()`, `calculateAvailableQuantity()`. |
| Quy tắc nghiệp vụ | Món có order phát sinh nên được ẩn/ngừng bán thay vì xóa cứng; món cần công thức để tính số lượng có thể bán theo tồn kho. |

### `OrderService`

| Mục | Nội dung |
| --- | --- |
| Vai trò | Xử lý nghiệp vụ tạo order và cập nhật order. |
| Dữ liệu xử lý | Bàn, món, size, tùy chọn, số lượng, tồn kho, tổng tiền, trạng thái order. |
| Phương thức chính | `createOrder()`, `addItemsToOrder()`, `updateOrderItemQuantity()`, `deleteOrderItem()`, `cancelOrder()`, `recalculateTotal()`. |
| Quy tắc nghiệp vụ | Khi tạo order phải kiểm tra tồn kho; nếu đủ nguyên liệu thì trừ kho; khi xóa/giảm món phải hoàn kho; bàn được chuyển sang đang phục vụ sau khi tạo order. |

### `PaymentService`

| Mục | Nội dung |
| --- | --- |
| Vai trò | Xử lý nghiệp vụ thanh toán. |
| Dữ liệu xử lý | Order, payment, tổng tiền, phương thức thanh toán, bàn liên quan. |
| Phương thức chính | `listPayableOrders()`, `createPayment()`, `markOrderPaid()`, `releaseTable()`. |
| Quy tắc nghiệp vụ | Chỉ order đang mở mới được thanh toán; sau thanh toán phải lưu hóa đơn, cập nhật order đã thanh toán và trả bàn về trạng thái trống. |

### `EmployeeService`

| Mục | Nội dung |
| --- | --- |
| Vai trò | Xử lý nghiệp vụ quản lý tài khoản nhân viên và admin. |
| Dữ liệu xử lý | Người dùng, vai trò, trạng thái hoạt động, admin chủ. |
| Phương thức chính | `listEmployees()`, `createEmployee()`, `updateEmployee()`, `lockEmployee()`, `demoteAdmin()`, `deleteEmployee()`. |
| Quy tắc nghiệp vụ | Admin chủ không thể bị xóa hoặc hạ quyền; admin không được tự xóa, tự khóa hoặc tự hạ quyền chính mình; admin phụ có thể bị hạ xuống nhân viên. |

### `InventoryService`

| Mục | Nội dung |
| --- | --- |
| Vai trò | Xử lý nghiệp vụ quản lý kho nguyên liệu. |
| Dữ liệu xử lý | Nguyên liệu, tồn kho, mức cảnh báo, giao dịch kho, công thức món. |
| Phương thức chính | `listIngredients()`, `createIngredient()`, `updateIngredient()`, `deleteIngredient()`, `increaseStock()`, `adjustStock()`, `consumeStock()`, `restoreStock()`. |
| Quy tắc nghiệp vụ | Mọi thay đổi tồn kho cần có giao dịch kho; nguyên liệu hết hoặc sắp hết phải được cảnh báo; order không được tạo nếu nguyên liệu không đủ. |

### `DashboardService`

| Mục | Nội dung |
| --- | --- |
| Vai trò | Tổng hợp dữ liệu thống kê cho admin. |
| Dữ liệu xử lý | Payment, order, order item, sản phẩm, nhân viên, khoảng thời gian. |
| Phương thức chính | `getOverview()`, `getRevenueByDate()`, `getTopProducts()`, `getRecentOrders()`, `getEmployeePerformance()`. |
| Quy tắc nghiệp vụ | Doanh thu chỉ tính từ các order đã thanh toán; dữ liệu thống kê phụ thuộc bộ lọc thời gian. |

## 4.4.6. Nhóm Lớp Entity/Model Nghiệp Vụ Chính

Phần này chỉ mô tả các entity quan trọng ở mức tổng quan. Chi tiết đầy đủ về bảng, khóa chính, khóa ngoại và kiểu dữ liệu đã được trình bày trong phần **4.2.2. Mô tả các bảng dữ liệu**.

| Entity/Model | Vai trò nghiệp vụ |
| --- | --- |
| `User` | Đại diện tài khoản admin hoặc nhân viên, phục vụ đăng nhập, phân quyền và ghi nhận người thực hiện thao tác. |
| `CafeTable` | Đại diện bàn trong quán, dùng để quản lý trạng thái phục vụ và liên kết với order. |
| `MenuItem` | Đại diện món bán trong menu, có giá, danh mục, size, tùy chọn và công thức nguyên liệu. |
| `Order` | Đại diện đơn gọi món của một bàn, chứa nhiều món và có trạng thái xử lý. |
| `OrderItem` | Đại diện một dòng món trong order, gồm số lượng, size, tùy chọn và thành tiền. |
| `Payment` | Đại diện hóa đơn thanh toán của order, phục vụ ghi nhận doanh thu. |
| `Ingredient` | Đại diện nguyên liệu trong kho, dùng để kiểm tra tồn kho và tính số món có thể bán. |
| `StockTransaction` | Đại diện lịch sử thay đổi kho như nhập kho, điều chỉnh, trừ kho và hoàn kho. |

## 4.4.7. Luồng Phối Hợp Giữa Các Lớp Chính

### Luồng đăng nhập

```mermaid
sequenceDiagram
    actor User as Người dùng
    participant Page as LoginPage
    participant Api as authApi
    participant Controller as AuthController
    participant Service as AuthService
    participant Model as User Model

    User->>Page: Nhập tài khoản và mật khẩu
    Page->>Api: Gửi yêu cầu đăng nhập
    Api->>Controller: POST /auth/login
    Controller->>Service: login(username, password)
    Service->>Model: Tìm user theo username
    Model-->>Service: Thông tin user
    Service-->>Controller: Token và thông tin người dùng
    Controller-->>Api: Response đăng nhập
    Api-->>Page: Lưu token và chuyển trang
```

### Luồng tạo order

```mermaid
sequenceDiagram
    actor Staff as Nhân viên
    participant Page as OrdersPage
    participant Api as ordersApi
    participant Controller as OrderController
    participant Service as OrderService
    participant Inventory as InventoryService
    participant Table as TableService
    participant Model as Order/Menu/Stock Models

    Staff->>Page: Chọn bàn và chọn món
    Page->>Api: Gửi yêu cầu tạo order
    Api->>Controller: POST /orders
    Controller->>Service: createOrder(data)
    Service->>Inventory: Kiểm tra và trừ nguyên liệu
    Inventory->>Model: Cập nhật tồn kho, tạo giao dịch kho
    Service->>Model: Tạo order và order item
    Service->>Table: Chuyển bàn sang đang phục vụ
    Service-->>Controller: Order đã tạo
    Controller-->>Api: Response thành công
    Api-->>Page: Cập nhật giao diện order
```

### Luồng thanh toán

```mermaid
sequenceDiagram
    actor Staff as Nhân viên
    participant Page as PaymentsPage
    participant Api as paymentsApi
    participant Controller as PaymentController
    participant Service as PaymentService
    participant OrderService as OrderService
    participant TableService as TableService
    participant Model as Payment/Order Models

    Staff->>Page: Chọn order cần thanh toán
    Page->>Api: Gửi yêu cầu thanh toán
    Api->>Controller: POST /payments
    Controller->>Service: createPayment(orderId, method)
    Service->>OrderService: Kiểm tra order đang mở
    Service->>Model: Lưu payment
    Service->>OrderService: Cập nhật order đã thanh toán
    Service->>TableService: Trả bàn về trạng thái trống
    Service-->>Controller: Kết quả thanh toán
    Controller-->>Api: Response thành công
    Api-->>Page: Cập nhật danh sách thanh toán
```

## 4.4.8. Nhận Xét

Bản thiết kế chi tiết lớp này tập trung vào cách các lớp phối hợp trong chương trình thay vì lặp lại cấu trúc bảng dữ liệu. Các lớp Page chịu trách nhiệm giao diện, API Client chịu trách nhiệm giao tiếp với backend, Controller nhận request, Service xử lý nghiệp vụ, còn Entity/Model là lớp dữ liệu được sử dụng bởi tầng Service.

Cách trình bày này giúp phần **4.4. Thiết kế chi tiết lớp** khác rõ với phần **4.2. Thiết kế cơ sở dữ liệu**. Đồng thời, nó cũng phản ánh đúng cấu trúc code hiện tại của hệ thống, giúp dễ bảo trì, dễ kiểm thử và dễ mở rộng thêm chức năng mới.
