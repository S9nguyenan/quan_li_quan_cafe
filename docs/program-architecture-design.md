# CHƯƠNG 4. THIẾT KẾ CHƯƠNG TRÌNH

## 4.1. Thiết Kế Kiến Trúc

Hệ thống quản lý quán cafe được xây dựng theo kiến trúc 3 lớp gồm: **Frontend**, **Backend** và **Database**. Các thành phần trong hệ thống giao tiếp với nhau theo luồng tổng quát:

```text
Frontend → Backend → Database
```

Kiến trúc này giúp tách biệt phần giao diện người dùng, phần xử lý nghiệp vụ và phần lưu trữ dữ liệu. Nhờ đó hệ thống dễ bảo trì, dễ mở rộng và phù hợp với mô hình ứng dụng web quản lý.

## 4.1.1. Tổng Quan Kiến Trúc

Hệ thống sử dụng mô hình client-server. Người dùng thao tác trên giao diện web, frontend gửi yêu cầu đến backend thông qua REST API, backend xử lý nghiệp vụ và truy cập database thông qua Prisma ORM.

Kiến trúc tổng quan:

```mermaid
flowchart TD
  user[Người dùng]
  frontend[Frontend<br/>React + Vite]
  backend[Backend<br/>Node.js + Express]
  prisma[Prisma ORM]
  database[(MySQL Database)]

  user -->|Thao tác trên giao diện| frontend
  frontend -->|REST API| backend
  backend -->|Gọi Prisma Client| prisma
  prisma -->|Đọc / ghi dữ liệu| database
```

Sơ đồ rút gọn kiến trúc:

```mermaid
flowchart TD
  A[Frontend<br/>ReactJS]
  B[Backend<br/>NodeJS + ExpressJS]
  C[(MySQL Database)]

  A -->|REST API| B
  B -->|Prisma ORM| C
```

Trong đó:

- **Frontend** chịu trách nhiệm hiển thị giao diện và tiếp nhận thao tác của người dùng.
- **Backend** chịu trách nhiệm xử lý nghiệp vụ, xác thực, phân quyền và cung cấp API.
- **Prisma ORM** đóng vai trò trung gian giúp backend thao tác với database thông qua các model.
- **Database** chịu trách nhiệm lưu trữ toàn bộ dữ liệu của hệ thống.

## 4.1.2. Vai Trò Các Thành Phần

| Thành phần | Công nghệ | Vai trò |
| --- | --- | --- |
| Frontend | React + Vite | Xây dựng giao diện người dùng, hiển thị dữ liệu và gửi yêu cầu đến backend thông qua REST API. |
| Backend | Node.js + Express | Xử lý nghiệp vụ, xác thực người dùng, phân quyền, kiểm tra dữ liệu và cung cấp API cho frontend. |
| ORM | Prisma | Đóng vai trò trung gian giữa backend và database, hỗ trợ thao tác dữ liệu thông qua model. |
| Database | MySQL | Lưu trữ dữ liệu người dùng, bàn, món, order, thanh toán, kho nguyên liệu và báo cáo doanh thu. |

Mối quan hệ giữa các thành phần:

```mermaid
flowchart LR
  frontend[Frontend]
  api[REST API]
  backend[Backend]
  orm[Prisma ORM]
  mysql[(MySQL)]

  frontend --> api --> backend --> orm --> mysql
```

## 4.1.3. Luồng Xử Lý Tổng Quát

Luồng xử lý chung của hệ thống được thực hiện như sau:

| Bước | Thành phần thực hiện | Mô tả |
| --- | --- | --- |
| 1 | Người dùng | Thao tác trên giao diện web, ví dụ đăng nhập, tạo order hoặc thanh toán. |
| 2 | Frontend | Gửi request đến backend thông qua REST API. |
| 3 | Backend | Kiểm tra token đăng nhập và quyền truy cập của người dùng. |
| 4 | Backend | Kiểm tra dữ liệu đầu vào trước khi xử lý. |
| 5 | Backend | Thực hiện nghiệp vụ tương ứng, ví dụ tạo order, trừ kho hoặc thanh toán. |
| 6 | Prisma ORM | Gửi truy vấn đọc/ghi dữ liệu đến MySQL. |
| 7 | Database | Trả kết quả truy vấn cho backend. |
| 8 | Backend | Trả response về frontend. |
| 9 | Frontend | Cập nhật giao diện và hiển thị kết quả cho người dùng. |

Ghi chú: các sequence chi tiết như đăng nhập, tạo order và thanh toán đã được trình bày ở mục **3.2. Xây dựng biểu đồ trình tự**, nên phần 4.1 chỉ mô tả luồng xử lý ở mức kiến trúc.

## 4.1.4. Lý Do Lựa Chọn Kiến Trúc

Kiến trúc **Frontend → Backend → Database** phù hợp với hệ thống quản lý quán cafe vì các lý do sau:

| Lý do | Giải thích |
| --- | --- |
| Tách biệt trách nhiệm | Frontend chỉ tập trung vào giao diện, backend xử lý nghiệp vụ, database lưu trữ dữ liệu. |
| Dễ bảo trì | Khi cần sửa giao diện hoặc nghiệp vụ, có thể sửa từng phần mà ít ảnh hưởng đến phần còn lại. |
| Dễ mở rộng | Có thể bổ sung thêm chức năng mới như ca làm việc, in hóa đơn, khách hàng hoặc nhiều chi nhánh. |
| Bảo mật tốt hơn | Backend kiểm soát xác thực, phân quyền và kiểm tra dữ liệu trước khi truy cập database. |
| Quản lý dữ liệu tập trung | Dữ liệu được lưu trong MySQL, giúp dễ truy vấn, thống kê và sao lưu. |
| Phù hợp REST API | Frontend và backend giao tiếp rõ ràng thông qua các API như đăng nhập, quản lý món, tạo order, thanh toán và quản lý kho. |

## 4.1.5. Các Module Chính Trong Hệ Thống

Backend được tổ chức theo các module nghiệp vụ để dễ quản lý và mở rộng:

```mermaid
flowchart TB
  backend[Backend<br/>Node.js + Express]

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

Mô tả các module backend:

| Module | Chức năng chính |
| --- | --- |
| Auth | Đăng nhập, xác thực và phân quyền người dùng. |
| Tables | Quản lý bàn và trạng thái bàn. |
| Menu | Quản lý món, danh mục, kích cỡ, tùy chọn và công thức nguyên liệu. |
| Orders | Tạo order, gọi thêm món, sửa/xóa món trong order và hủy order. |
| Payments | Thanh toán order và cập nhật trạng thái bàn. |
| Employees | Quản lý tài khoản nhân viên và admin. |
| Inventory | Quản lý nguyên liệu, nhập kho, điều chỉnh kho, trừ kho và hoàn kho. |
| Dashboard | Thống kê doanh thu, đơn hàng và sản phẩm bán chạy. |

Frontend cũng được chia thành các trang và component tương ứng với từng nghiệp vụ chính:

```mermaid
flowchart TB
  frontend[Frontend<br/>React + Vite]

  login[LoginPage]
  dashboardPage[DashboardPage]
  tablesPage[TablesPage]
  menuPage[MenuPage]
  ordersPage[OrdersPage]
  paymentsPage[PaymentsPage]
  employeesPage[EmployeesPage]
  inventoryPage[InventoryPage]

  frontend --> login
  frontend --> dashboardPage
  frontend --> tablesPage
  frontend --> menuPage
  frontend --> ordersPage
  frontend --> paymentsPage
  frontend --> employeesPage
  frontend --> inventoryPage
```

## 4.1.6. Nhận Xét

Với kiến trúc trên, hệ thống có sự phân tách rõ ràng giữa giao diện, xử lý nghiệp vụ và lưu trữ dữ liệu. Điều này giúp quá trình phát triển, kiểm thử và bảo trì thuận lợi hơn. Đồng thời, kiến trúc này cũng tạo nền tảng để hệ thống có thể mở rộng thêm các chức năng mới trong tương lai.
