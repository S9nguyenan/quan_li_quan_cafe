# 4.5. Sơ Đồ Lớp Chi Tiết

Mục này trình bày sơ đồ lớp chi tiết của hệ thống quản lý quán cafe. Nội dung được xây dựng dựa trên phần **4.4. Thiết kế chi tiết lớp**, trong đó các lớp được chia theo hướng chương trình thực tế gồm: giao diện, API client, controller, service và entity/model.

Để sơ đồ dễ đọc và dễ đưa vào báo cáo, phần này không chỉ sử dụng một sơ đồ lớn duy nhất mà chia thành nhiều sơ đồ nhỏ theo từng nhóm chức năng.

## 4.5.1. Sơ Đồ Lớp Tổng Quan

Sơ đồ tổng quan thể hiện cách các nhóm lớp chính phối hợp với nhau trong kiến trúc hệ thống.

```mermaid
classDiagram
    class BoundaryPage {
        <<Boundary>>
        +render()
        +handleUserAction()
        +showValidationError()
    }

    class ApiClient {
        <<Client>>
        +get(endpoint)
        +post(endpoint, data)
        +put(endpoint, data)
        +patch(endpoint, data)
        +delete(endpoint)
    }

    class Controller {
        <<Control>>
        +handleRequest(req, res)
        +returnResponse()
    }

    class Service {
        <<Service>>
        +validateBusinessRule()
        +processData()
        +callModel()
    }

    class PrismaModel {
        <<Entity>>
        +id
        +createdAt
        +updatedAt
    }

    BoundaryPage --> ApiClient : gọi API
    ApiClient --> Controller : gửi HTTP request
    Controller --> Service : gọi xử lý nghiệp vụ
    Service --> PrismaModel : đọc ghi dữ liệu
```

Ý nghĩa các nhóm lớp:

| Nhóm lớp | Ý nghĩa |
| --- | --- |
| `BoundaryPage` | Đại diện các trang giao diện React như đăng nhập, order, thanh toán, kho. |
| `ApiClient` | Trung gian gọi REST API từ frontend đến backend. |
| `Controller` | Nhận request từ frontend và gọi service tương ứng. |
| `Service` | Chứa nghiệp vụ chính của hệ thống. |
| `PrismaModel` | Đại diện dữ liệu được lưu trong MySQL thông qua Prisma. |

## 4.5.2. Sơ Đồ Lớp Module Đăng Nhập

```mermaid
classDiagram
    class LoginPage {
        <<Boundary>>
        -username
        -password
        -errorMessage
        +submitLogin()
        +showError()
        +redirectByRole()
    }

    class AuthApi {
        <<Client>>
        +login(username, password)
        +getCurrentUser()
    }

    class AuthController {
        <<Control>>
        +login(req, res)
        +getProfile(req, res)
    }

    class AuthService {
        <<Service>>
        +login(username, password)
        +verifyPassword(password, hash)
        +generateToken(user)
        +getCurrentUser(userId)
    }

    class User {
        <<Entity>>
        +id
        +fullName
        +username
        +passwordHash
        +role
        +isActive
        +isSystemOwner
    }

    LoginPage --> AuthApi : sử dụng
    AuthApi --> AuthController : POST /auth/login
    AuthController --> AuthService : gọi
    AuthService --> User : kiểm tra tài khoản
```

Module đăng nhập xử lý xác thực tài khoản và phân quyền ban đầu. Lớp `LoginPage` chỉ xử lý giao diện, còn kiểm tra tài khoản, mật khẩu và tạo token được thực hiện ở `AuthService`.

## 4.5.3. Sơ Đồ Lớp Module Quản Lý Bàn

```mermaid
classDiagram
    class TablesPage {
        <<Boundary>>
        -tables
        -filterStatus
        +loadTables()
        +openCreateForm()
        +openEditForm(table)
        +deleteTable(id)
    }

    class TablesApi {
        <<Client>>
        +getTables()
        +createTable(data)
        +updateTable(id, data)
        +deleteTable(id)
    }

    class TableController {
        <<Control>>
        +getTables(req, res)
        +createTable(req, res)
        +updateTable(req, res)
        +deleteTable(req, res)
    }

    class TableService {
        <<Service>>
        +listTables()
        +createTable(data)
        +updateTable(id, data)
        +deleteTable(id)
        +setTableOccupied(id)
        +setTableEmpty(id)
    }

    class CafeTable {
        <<Entity>>
        +id
        +name
        +seats
        +room
        +status
        +isActive
    }

    class Order {
        <<Entity>>
        +id
        +status
        +totalPrice
        +tableId
    }

    TablesPage --> TablesApi
    TablesApi --> TableController
    TableController --> TableService
    TableService --> CafeTable
    CafeTable "1" --> "0..*" Order : phát sinh
```

Module bàn quản lý thông tin bàn và trạng thái sử dụng. Khi order được tạo hoặc thanh toán, trạng thái bàn được cập nhật thông qua `TableService`.

## 4.5.4. Sơ Đồ Lớp Module Quản Lý Món

```mermaid
classDiagram
    class MenuPage {
        <<Boundary>>
        -menuItems
        -categoryFilter
        -keyword
        +loadMenuItems()
        +filterMenu()
        +deleteMenuItem(id)
    }

    class MenuCreatePage {
        <<Boundary>>
        -formData
        -sizes
        -optionGroups
        -recipes
        +submitForm()
        +addSize()
        +addOptionGroup()
        +addRecipeItem()
    }

    class MenuApi {
        <<Client>>
        +getMenuItems()
        +createMenuItem(data)
        +updateMenuItem(id, data)
        +deleteMenuItem(id)
        +getCategories()
    }

    class MenuController {
        <<Control>>
        +getMenuItems(req, res)
        +createMenuItem(req, res)
        +updateMenuItem(req, res)
        +deleteMenuItem(req, res)
    }

    class MenuService {
        <<Service>>
        +listMenuItems()
        +createMenuItem(data)
        +updateMenuItem(id, data)
        +deleteMenuItem(id)
        +calculateAvailableQuantity(menuItemId)
    }

    class Category {
        <<Entity>>
        +id
        +name
    }

    class MenuItem {
        <<Entity>>
        +id
        +name
        +price
        +description
        +imageUrl
        +isActive
    }

    class ProductSize {
        <<Entity>>
        +id
        +name
        +extraPrice
        +sortOrder
    }

    class ProductOptionGroup {
        <<Entity>>
        +id
        +name
        +sortOrder
    }

    class ProductOptionChoice {
        <<Entity>>
        +id
        +name
        +extraPrice
        +sortOrder
    }

    class ProductRecipe {
        <<Entity>>
        +id
        +quantity
    }

    class Ingredient {
        <<Entity>>
        +id
        +name
        +unit
        +stock
        +warningLevel
    }

    MenuPage --> MenuApi
    MenuCreatePage --> MenuApi
    MenuApi --> MenuController
    MenuController --> MenuService
    MenuService --> MenuItem
    Category "1" --> "0..*" MenuItem : phân loại
    MenuItem "1" --> "0..*" ProductSize : có
    MenuItem "1" --> "0..*" ProductOptionGroup : có
    ProductOptionGroup "1" --> "1..*" ProductOptionChoice : gồm
    MenuItem "1" --> "0..*" ProductRecipe : có công thức
    ProductRecipe "*" --> "1" Ingredient : sử dụng
```

Module quản lý món cho phép admin cấu hình đầy đủ thông tin món, kích cỡ, tùy chọn và công thức nguyên liệu. Công thức nguyên liệu giúp hệ thống kiểm tra tồn kho và tính số lượng món có thể bán.

## 4.5.5. Sơ Đồ Lớp Module Order

```mermaid
classDiagram
    class OrdersPage {
        <<Boundary>>
        -selectedTable
        -selectedItems
        -categoryFilter
        +selectTable(table)
        +selectMenuItem(item)
        +addToCart(item)
        +submitOrder()
        +addItemsToOpenOrder()
    }

    class OrdersApi {
        <<Client>>
        +getOrders()
        +createOrder(data)
        +addItems(orderId, data)
        +updateItem(orderItemId, data)
        +deleteItem(orderItemId)
        +cancelOrder(orderId)
    }

    class OrderController {
        <<Control>>
        +getOrders(req, res)
        +createOrder(req, res)
        +addItems(req, res)
        +updateItem(req, res)
        +deleteItem(req, res)
        +cancelOrder(req, res)
    }

    class OrderService {
        <<Service>>
        +listOrders()
        +createOrder(data)
        +addItemsToOrder(orderId, items)
        +updateOrderItemQuantity(id, quantity)
        +deleteOrderItem(id)
        +cancelOrder(id)
        +recalculateTotal(orderId)
    }

    class InventoryService {
        <<Service>>
        +checkAvailability(items)
        +consumeStock(items)
        +restoreStock(items)
    }

    class TableService {
        <<Service>>
        +setTableOccupied(id)
        +setTableEmpty(id)
    }

    class Order {
        <<Entity>>
        +id
        +status
        +totalPrice
        +note
        +createdAt
    }

    class OrderItem {
        <<Entity>>
        +id
        +quantity
        +unitPrice
        +lineTotal
        +sizeName
        +selectedOptions
    }

    class MenuItem {
        <<Entity>>
        +id
        +name
        +price
    }

    class CafeTable {
        <<Entity>>
        +id
        +name
        +status
    }

    class User {
        <<Entity>>
        +id
        +fullName
        +role
    }

    OrdersPage --> OrdersApi
    OrdersApi --> OrderController
    OrderController --> OrderService
    OrderService --> InventoryService : kiểm tra/trừ/hoàn kho
    OrderService --> TableService : cập nhật bàn
    Order "1" --> "1..*" OrderItem : gồm
    OrderItem "*" --> "1" MenuItem : chọn món
    CafeTable "1" --> "0..*" Order : phát sinh
    User "1" --> "0..*" Order : tạo
```

Module order là module nghiệp vụ trung tâm. Khi tạo order, hệ thống phải kiểm tra bàn, kiểm tra món, kiểm tra tồn kho, lưu order, trừ kho và chuyển bàn sang trạng thái đang phục vụ.

## 4.5.6. Sơ Đồ Lớp Module Thanh Toán

```mermaid
classDiagram
    class PaymentsPage {
        <<Boundary>>
        -payableOrders
        -selectedOrder
        -paymentMethod
        +loadPayableOrders()
        +selectOrder(order)
        +updateOrderItem()
        +deleteOrderItem()
        +submitPayment()
    }

    class PaymentsApi {
        <<Client>>
        +getPayableOrders()
        +createPayment(data)
    }

    class PaymentController {
        <<Control>>
        +getPayableOrders(req, res)
        +createPayment(req, res)
    }

    class PaymentService {
        <<Service>>
        +listPayableOrders()
        +createPayment(orderId, method, cashierId)
        +markOrderPaid(orderId)
        +releaseTable(tableId)
    }

    class OrderService {
        <<Service>>
        +validatePayableOrder(orderId)
        +recalculateTotal(orderId)
    }

    class TableService {
        <<Service>>
        +setTableEmpty(id)
    }

    class Payment {
        <<Entity>>
        +id
        +amount
        +method
        +paidAt
    }

    class Order {
        <<Entity>>
        +id
        +status
        +totalPrice
    }

    class CafeTable {
        <<Entity>>
        +id
        +status
    }

    class User {
        <<Entity>>
        +id
        +fullName
        +role
    }

    PaymentsPage --> PaymentsApi
    PaymentsApi --> PaymentController
    PaymentController --> PaymentService
    PaymentService --> OrderService : kiểm tra order
    PaymentService --> TableService : trả bàn
    Order "1" --> "0..1" Payment : thanh toán
    Payment "*" --> "1" User : thu ngân
    CafeTable "1" --> "0..*" Order : có order
```

Module thanh toán ghi nhận hóa đơn, cập nhật trạng thái order thành đã thanh toán và trả bàn về trạng thái trống.

## 4.5.7. Sơ Đồ Lớp Module Quản Lý Nhân Viên

```mermaid
classDiagram
    class EmployeesPage {
        <<Boundary>>
        -employees
        -selectedEmployee
        +loadEmployees()
        +createEmployee()
        +updateEmployee()
        +lockEmployee()
        +deleteEmployee()
    }

    class EmployeesApi {
        <<Client>>
        +getEmployees()
        +createEmployee(data)
        +updateEmployee(id, data)
        +deleteEmployee(id)
    }

    class EmployeeController {
        <<Control>>
        +getEmployees(req, res)
        +createEmployee(req, res)
        +updateEmployee(req, res)
        +deleteEmployee(req, res)
    }

    class EmployeeService {
        <<Service>>
        +listEmployees()
        +createEmployee(data)
        +updateEmployee(id, data)
        +lockEmployee(id)
        +demoteAdmin(id)
        +deleteEmployee(id)
        +validateAdminProtection(actor, target)
    }

    class User {
        <<Entity>>
        +id
        +fullName
        +username
        +role
        +isActive
        +isSystemOwner
    }

    EmployeesPage --> EmployeesApi
    EmployeesApi --> EmployeeController
    EmployeeController --> EmployeeService
    EmployeeService --> User
```

Module nhân viên tập trung vào quản lý tài khoản và quyền hạn. Quy tắc quan trọng là admin chủ không thể bị xóa hoặc hạ quyền; admin không được tự xóa, tự khóa hoặc tự hạ quyền chính mình.

## 4.5.8. Sơ Đồ Lớp Module Kho

```mermaid
classDiagram
    class InventoryPage {
        <<Boundary>>
        -ingredients
        -filterStatus
        -keyword
        +loadIngredients()
        +createIngredient()
        +updateIngredient()
        +createStockTransaction()
        +filterIngredients()
    }

    class InventoryApi {
        <<Client>>
        +getIngredients()
        +createIngredient(data)
        +updateIngredient(id, data)
        +deleteIngredient(id)
        +createTransaction(data)
        +getTransactions()
    }

    class InventoryController {
        <<Control>>
        +getIngredients(req, res)
        +createIngredient(req, res)
        +updateIngredient(req, res)
        +deleteIngredient(req, res)
        +createTransaction(req, res)
        +getTransactions(req, res)
    }

    class InventoryService {
        <<Service>>
        +listIngredients()
        +createIngredient(data)
        +updateIngredient(id, data)
        +deleteIngredient(id)
        +increaseStock(id, quantity)
        +adjustStock(id, quantity)
        +consumeStock(items)
        +restoreStock(items)
        +getIngredientStatus(ingredient)
    }

    class Ingredient {
        <<Entity>>
        +id
        +name
        +unit
        +stock
        +warningLevel
        +isActive
    }

    class StockTransaction {
        <<Entity>>
        +id
        +type
        +quantity
        +beforeStock
        +afterStock
        +note
        +createdAt
    }

    class ProductRecipe {
        <<Entity>>
        +id
        +quantity
    }

    class MenuItem {
        <<Entity>>
        +id
        +name
    }

    class User {
        <<Entity>>
        +id
        +fullName
    }

    InventoryPage --> InventoryApi
    InventoryApi --> InventoryController
    InventoryController --> InventoryService
    InventoryService --> Ingredient
    Ingredient "1" --> "0..*" StockTransaction : có lịch sử
    Ingredient "1" --> "0..*" ProductRecipe : được dùng trong
    MenuItem "1" --> "0..*" ProductRecipe : có công thức
    User "1" --> "0..*" StockTransaction : thực hiện
```

Module kho quản lý tồn nguyên liệu và lịch sử biến động kho. Khi tạo order hoặc chỉnh sửa order, `InventoryService` được sử dụng để trừ kho hoặc hoàn kho.

## 4.5.9. Sơ Đồ Lớp Module Dashboard

```mermaid
classDiagram
    class DashboardPage {
        <<Boundary>>
        -filter
        -overviewData
        -revenueChart
        -topProducts
        +loadDashboard()
        +changeFilter()
        +renderChart()
    }

    class DashboardApi {
        <<Client>>
        +getOverview(filter)
        +getRevenueChart(filter)
        +getTopProducts(filter)
        +getRecentOrders(filter)
        +getEmployeePerformance(filter)
    }

    class DashboardController {
        <<Control>>
        +getOverview(req, res)
        +getRevenueChart(req, res)
        +getTopProducts(req, res)
        +getRecentOrders(req, res)
        +getEmployeePerformance(req, res)
    }

    class DashboardService {
        <<Service>>
        +getOverview(filter)
        +getRevenueByDate(filter)
        +getTopProducts(filter)
        +getRecentOrders(filter)
        +getEmployeePerformance(filter)
    }

    class Order {
        <<Entity>>
        +id
        +status
        +totalPrice
        +createdAt
    }

    class OrderItem {
        <<Entity>>
        +id
        +quantity
        +lineTotal
    }

    class Payment {
        <<Entity>>
        +id
        +amount
        +paidAt
    }

    class MenuItem {
        <<Entity>>
        +id
        +name
    }

    class User {
        <<Entity>>
        +id
        +fullName
        +role
    }

    DashboardPage --> DashboardApi
    DashboardApi --> DashboardController
    DashboardController --> DashboardService
    DashboardService --> Order
    DashboardService --> OrderItem
    DashboardService --> Payment
    DashboardService --> MenuItem
    DashboardService --> User
```

Module dashboard không tạo dữ liệu nghiệp vụ mới mà tổng hợp dữ liệu từ order, payment, sản phẩm và nhân viên để phục vụ thống kê.

## 4.5.10. Ghi Chú Ký Hiệu

| Ký hiệu | Ý nghĩa |
| --- | --- |
| `<<Boundary>>` | Lớp giao diện, nơi người dùng thao tác. |
| `<<Client>>` | Lớp/hàm gọi API từ frontend. |
| `<<Control>>` | Lớp controller nhận request và điều phối xử lý. |
| `<<Service>>` | Lớp xử lý nghiệp vụ chính. |
| `<<Entity>>` | Lớp dữ liệu nghiệp vụ, thường ánh xạ với model/database. |
| `1` | Một đối tượng. |
| `0..1` | Có thể không có hoặc có một đối tượng liên quan. |
| `0..*` | Có thể không có hoặc có nhiều đối tượng liên quan. |
| `1..*` | Có ít nhất một hoặc nhiều đối tượng liên quan. |

## 4.5.11. Nhận Xét

Sơ đồ lớp chi tiết cho thấy hệ thống được tổ chức theo hướng tách rõ giao diện, gọi API, điều phối request, xử lý nghiệp vụ và lưu trữ dữ liệu. Cách thiết kế này giúp các module ít phụ thuộc trực tiếp vào nhau, dễ kiểm thử và dễ mở rộng.

Các sơ đồ nhỏ theo module cũng giúp phần báo cáo dễ trình bày hơn so với một sơ đồ duy nhất quá lớn. Khi đưa vào tài liệu Word, có thể chụp từng sơ đồ module tương ứng với từng chức năng để đảm bảo nội dung rõ và dễ đọc.
