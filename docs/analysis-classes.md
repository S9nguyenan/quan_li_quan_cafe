# 3.1. Xác Định Các Lớp Phân Tích

Trong giai đoạn phân tích yêu cầu, hệ thống được xem xét theo các đối tượng tham gia vào nghiệp vụ quản lý quán cafe. Dựa trên các chức năng đã xác định, các lớp phân tích được chia thành ba nhóm chính:

- **Lớp biên (Boundary Class):** đại diện cho các màn hình hoặc giao diện mà người dùng tương tác.
- **Lớp điều khiển (Control Class):** đại diện cho các thành phần xử lý, điều phối luồng nghiệp vụ.
- **Lớp thực thể (Entity Class):** đại diện cho các đối tượng dữ liệu chính của hệ thống.

Cách phân chia này giúp hệ thống dễ phân tích, dễ thiết kế và thuận tiện khi chuyển sang giai đoạn cài đặt.

## 3.1.1. Lớp Biên

Lớp biên là các lớp chịu trách nhiệm giao tiếp trực tiếp với người dùng. Trong hệ thống quản lý quán cafe, lớp biên thường tương ứng với các màn hình giao diện trên frontend.

| STT | Lớp phân tích | Mô tả |
| --- | --- | --- |
| 1 | LoginPage | Giao diện đăng nhập hệ thống cho Admin và Nhân viên. |
| 2 | DashboardPage | Giao diện hiển thị thống kê doanh thu, số đơn, sản phẩm bán chạy và đơn hàng gần đây. |
| 3 | TablesPage | Giao diện quản lý danh sách bàn, trạng thái bàn, số ghế và khu vực/phòng. |
| 4 | MenuPage | Giao diện hiển thị, tìm kiếm, lọc, sửa và xóa món trong menu. |
| 5 | MenuForm | Giao diện thêm hoặc sửa thông tin món, kích cỡ, tùy chọn và công thức nguyên liệu. |
| 6 | OrdersPage | Giao diện tạo order, chọn bàn, chọn món, chọn kích cỡ và tùy chọn đi kèm. |
| 7 | PaymentsPage | Giao diện thanh toán order, kiểm tra hóa đơn, chọn phương thức thanh toán và xử lý hủy/sửa order. |
| 8 | EmployeesPage | Giao diện quản lý tài khoản nhân viên, trạng thái tài khoản và quyền hạn. |
| 9 | InventoryPage | Giao diện quản lý nguyên liệu, nhập kho, điều chỉnh kho, tìm kiếm, lọc và xem lịch sử kho. |

## 3.1.2. Lớp Điều Khiển

Lớp điều khiển chịu trách nhiệm tiếp nhận yêu cầu từ lớp biên, xử lý nghiệp vụ và làm việc với các lớp thực thể. Trong hệ thống, nhóm lớp này thường tương ứng với các controller và service ở backend.

| STT | Lớp phân tích | Mô tả |
| --- | --- | --- |
| 1 | AuthController / AuthService | Xử lý đăng nhập, xác thực tài khoản, tạo token và phân quyền người dùng. |
| 2 | TableController / TableService | Xử lý thêm, sửa, xóa, ẩn bàn và cập nhật trạng thái bàn. |
| 3 | MenuController / MenuService | Xử lý thêm, sửa, xóa/ngừng bán món, quản lý kích cỡ, tùy chọn và công thức món. |
| 4 | OrderController / OrderService | Xử lý tạo order, gọi thêm món, kiểm tra tồn kho, sửa/xóa món trong order và hủy order. |
| 5 | PaymentController / PaymentService | Xử lý thanh toán, lưu thông tin payment, cập nhật trạng thái order và bàn. |
| 6 | EmployeeController / EmployeeService | Xử lý quản lý tài khoản nhân viên, khóa/mở tài khoản và phân quyền. |
| 7 | InventoryController / InventoryService | Xử lý quản lý nguyên liệu, nhập kho, điều chỉnh kho, trừ kho và hoàn kho. |
| 8 | DashboardController / DashboardService | Xử lý thống kê doanh thu, đơn hàng, sản phẩm bán chạy và hiệu suất nhân viên. |

## 3.1.3. Lớp Thực Thể

Lớp thực thể biểu diễn các đối tượng dữ liệu quan trọng của hệ thống. Đây là các lớp có mối quan hệ chặt chẽ với cơ sở dữ liệu và là nền tảng để xây dựng các chức năng nghiệp vụ.

| STT | Lớp phân tích | Mô tả |
| --- | --- | --- |
| 1 | User | Đại diện cho tài khoản người dùng trong hệ thống, bao gồm Admin và Nhân viên. |
| 2 | CafeTable | Đại diện cho bàn trong quán cafe, gồm tên bàn, số ghế, khu vực/phòng và trạng thái. |
| 3 | Category | Đại diện cho danh mục món như Cà phê, Trà, Bánh, Nước ép. |
| 4 | MenuItem | Đại diện cho món trong menu, gồm tên món, giá, mô tả, ảnh, trạng thái và danh mục. |
| 5 | ProductSize | Đại diện cho kích cỡ của món và giá cộng thêm tương ứng. |
| 6 | ProductOptionGroup | Đại diện cho nhóm tùy chọn của món như Đường, Đá, Sữa, Topping. |
| 7 | ProductOptionChoice | Đại diện cho từng lựa chọn cụ thể trong một nhóm tùy chọn. |
| 8 | ProductRecipe | Đại diện cho công thức nguyên liệu cần dùng để làm một món. |
| 9 | Ingredient | Đại diện cho nguyên liệu trong kho, gồm tên, đơn vị tính, tồn kho và mức cảnh báo. |
| 10 | StockTransaction | Đại diện cho lịch sử giao dịch kho như nhập kho, điều chỉnh, trừ kho và hoàn kho. |
| 11 | Order | Đại diện cho order của một bàn, gồm người tạo, bàn, trạng thái và tổng tiền. |
| 12 | OrderItem | Đại diện cho từng món trong order, gồm số lượng, giá, kích cỡ và tùy chọn đã chọn. |
| 13 | Payment | Đại diện cho thông tin thanh toán của một order, gồm số tiền, phương thức và nhân viên thu ngân. |

## 3.1.4. Mối Quan Hệ Giữa Các Lớp Thực Thể Chính

Các lớp thực thể có quan hệ với nhau như sau:

| Quan hệ | Mô tả |
| --- | --- |
| User - Order | Một người dùng có thể tạo nhiều order. |
| User - Payment | Một người dùng có thể là nhân viên thu ngân cho nhiều payment. |
| CafeTable - Order | Một bàn có thể phát sinh nhiều order theo thời gian. |
| Category - MenuItem | Một danh mục có thể chứa nhiều món. |
| MenuItem - ProductSize | Một món có thể có nhiều kích cỡ. |
| MenuItem - ProductOptionGroup | Một món có thể có nhiều nhóm tùy chọn. |
| ProductOptionGroup - ProductOptionChoice | Một nhóm tùy chọn có thể có nhiều lựa chọn. |
| MenuItem - ProductRecipe | Một món có thể có nhiều nguyên liệu trong công thức. |
| Ingredient - ProductRecipe | Một nguyên liệu có thể được sử dụng trong nhiều công thức món. |
| Ingredient - StockTransaction | Một nguyên liệu có thể có nhiều giao dịch kho. |
| Order - OrderItem | Một order có thể có nhiều món được gọi. |
| MenuItem - OrderItem | Một món có thể xuất hiện trong nhiều chi tiết order. |
| Order - Payment | Một order sau khi thanh toán sẽ có một bản ghi payment. |

## 3.1.5. Nhận Xét

Việc xác định các lớp phân tích giúp làm rõ cấu trúc nghiệp vụ của hệ thống trước khi chuyển sang thiết kế chi tiết. Trong hệ thống quản lý quán cafe, các lớp thực thể như `User`, `CafeTable`, `MenuItem`, `Order`, `Payment`, `Ingredient` và `StockTransaction` là các lớp quan trọng nhất vì chúng phản ánh trực tiếp dữ liệu vận hành của quán.

Các lớp điều khiển giúp tách biệt xử lý nghiệp vụ khỏi giao diện, còn các lớp biên giúp người dùng tương tác với hệ thống thông qua các màn hình chức năng. Cách phân tách này giúp hệ thống dễ bảo trì, dễ mở rộng và phù hợp với định hướng xây dựng phần mềm theo module.
