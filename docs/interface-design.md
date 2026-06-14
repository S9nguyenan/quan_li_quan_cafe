# 4.6. Thiết Kế Giao Diện

Mục này trình bày thiết kế giao diện của hệ thống quản lý quán cafe. Giao diện được xây dựng theo hướng rõ ràng, dễ thao tác và phù hợp với môi trường vận hành thực tế tại quán cafe. Người dùng chính của hệ thống gồm **Quản trị viên** và **Nhân viên**, do đó giao diện cần hỗ trợ tốt cả thao tác quản lý và thao tác bán hàng hằng ngày.

## 4.6.1. Mục Tiêu Thiết Kế Giao Diện

Giao diện của hệ thống được thiết kế theo các mục tiêu sau:

| Mục tiêu | Mô tả |
| --- | --- |
| Dễ sử dụng | Các chức năng chính được đặt rõ ràng trên thanh điều hướng, giúp người dùng dễ tìm và thao tác. |
| Phù hợp nghiệp vụ | Các màn hình được chia theo quy trình vận hành của quán: quản lý bàn, quản lý món, tạo order, thanh toán, kho và doanh thu. |
| Phân quyền rõ ràng | Admin nhìn thấy toàn bộ chức năng; nhân viên chỉ nhìn thấy các chức năng phục vụ vận hành như bàn, order và thanh toán. |
| Dữ liệu trực quan | Các trạng thái bàn, tồn kho, doanh thu và order được hiển thị bằng thẻ, bảng, nhãn trạng thái và biểu đồ. |
| Responsive | Giao diện có thể sử dụng trên màn hình máy tính và thu gọn hợp lý trên thiết bị nhỏ. |

## 4.6.2. Sơ Đồ Điều Hướng Giao Diện

```mermaid
flowchart LR
    Login[Trang đăng nhập]
    Layout[Khung giao diện chính]

    Dashboard[Dashboard doanh thu]
    Tables[Quản lý bàn]
    Menu[Quản lý món]
    MenuForm[Thêm/Sửa món]
    Orders[Tạo order]
    Payments[Thanh toán]
    Employees[Quản lý nhân viên]
    Inventory[Quản lý kho]
    NoAccess[Trang không có quyền]

    Login --> Layout
    Layout --> Dashboard
    Layout --> Tables
    Layout --> Menu
    Menu --> MenuForm
    Layout --> Orders
    Layout --> Payments
    Layout --> Employees
    Layout --> Inventory
    Layout --> NoAccess
```

Các màn hình được tổ chức theo menu bên trái. Sau khi đăng nhập, hệ thống tự động chuyển người dùng đến trang phù hợp với vai trò:

| Vai trò | Trang mặc định sau đăng nhập | Chức năng được hiển thị |
| --- | --- | --- |
| Admin | Dashboard doanh thu | Doanh thu, Bàn, Món, Kho, Order, Thanh toán, Nhân viên. |
| Nhân viên | Quản lý bàn | Bàn, Order, Thanh toán. |

## 4.6.3. Bố Cục Giao Diện Chung

Giao diện chính sau khi đăng nhập gồm ba vùng:

| Khu vực | Chức năng |
| --- | --- |
| Sidebar | Hiển thị menu chức năng theo quyền người dùng. |
| Topbar | Hiển thị thông tin tài khoản đang đăng nhập và nút đăng xuất. |
| Content | Hiển thị nội dung chính của từng trang chức năng. |

```mermaid
flowchart LR
    App[App Layout]
    Sidebar[Sidebar<br/>Menu chức năng]
    Topbar[Topbar<br/>Tài khoản và đăng xuất]
    Content[Content<br/>Nội dung trang]

    App --> Sidebar
    App --> Topbar
    App --> Content
```

Đặc điểm thiết kế:

- Sidebar dùng nền tối để tách biệt với vùng nội dung.
- Menu có icon đi kèm tên chức năng để dễ nhận diện.
- Vùng nội dung dùng nền sáng, thẻ trắng và khoảng cách rõ ràng.
- Các nút chính dùng màu xanh để thể hiện hành động tạo mới, lưu hoặc xác nhận.
- Các hành động nguy hiểm như xóa dùng màu đỏ hoặc cảnh báo.

## 4.6.4. Giao Diện Đăng Nhập

Trang đăng nhập là màn hình đầu tiên khi người dùng truy cập hệ thống.

| Thành phần | Mô tả |
| --- | --- |
| Khối hình ảnh thương hiệu | Hiển thị hình ảnh liên quan đến quán cafe và tên hệ thống. |
| Form đăng nhập | Gồm ô tài khoản, ô mật khẩu và nút đăng nhập. |
| Nút hiện/ẩn mật khẩu | Giúp người dùng kiểm tra mật khẩu đã nhập. |
| Danh sách tài khoản demo | Hỗ trợ chọn nhanh tài khoản demo trong quá trình kiểm thử. |
| Thông báo lỗi | Hiển thị khi sai tài khoản, sai mật khẩu hoặc backend chưa kết nối. |

Luồng giao diện đăng nhập:

```mermaid
flowchart LR
    Input[Nhập tài khoản và mật khẩu]
    Submit[Bấm đăng nhập]
    Success{Đăng nhập hợp lệ?}
    Admin[Chuyển đến Dashboard]
    Staff[Chuyển đến trang Bàn]
    Error[Hiển thị lỗi]

    Input --> Submit --> Success
    Success -->|Admin| Admin
    Success -->|Nhân viên| Staff
    Success -->|Không| Error
```

## 4.6.5. Giao Diện Dashboard Doanh Thu

Trang Dashboard dành cho Admin, dùng để theo dõi tình hình kinh doanh.

| Khu vực | Nội dung hiển thị |
| --- | --- |
| Thẻ thống kê | Doanh thu hôm nay, doanh thu tháng này, số đơn hôm nay, tổng sản phẩm đã bán, sản phẩm bán chạy nhất, nhân viên doanh thu cao nhất. |
| Bộ lọc thời gian | Hôm nay, 7 ngày gần nhất, tháng này, từ ngày đến ngày. |
| Biểu đồ | Biểu đồ doanh thu theo ngày và biểu đồ top sản phẩm bán chạy. |
| Bảng dữ liệu | Top sản phẩm bán chạy, đơn hàng gần đây, hiệu suất nhân viên. |

Mục đích của màn hình này là giúp Admin xem nhanh tình hình hoạt động của quán, từ đó đánh giá doanh thu, sản phẩm bán tốt và hiệu suất nhân viên.

## 4.6.6. Giao Diện Quản Lý Bàn

Trang quản lý bàn phục vụ cả Admin và Nhân viên.

| Thành phần | Mô tả |
| --- | --- |
| Thống kê nhanh | Tổng số bàn, bàn trống, bàn đang phục vụ, bàn đã đặt. |
| Bộ lọc | Lọc bàn theo trạng thái. |
| Danh sách bàn | Mỗi bàn hiển thị tên bàn, số ghế, khu vực/phòng và trạng thái. |
| Form thêm/sửa bàn | Cho phép Admin thêm hoặc cập nhật thông tin bàn. |
| Trạng thái bàn | Gồm trống, đang phục vụ và đã đặt. |

Quy tắc hiển thị:

- Bàn trống hiển thị trạng thái dễ nhận biết để nhân viên chọn khi tạo order.
- Bàn đang phục vụ cho biết bàn đã có order mở.
- Khi thanh toán xong, bàn được đưa về trạng thái trống.

## 4.6.7. Giao Diện Quản Lý Món

Trang quản lý món dành cho Admin, dùng để quản lý menu bán hàng.

| Thành phần | Mô tả |
| --- | --- |
| Thanh tìm kiếm | Tìm món theo tên. |
| Bộ lọc danh mục | Lọc món theo Cà phê, Trà, Bánh, Nước ép. |
| Danh sách món | Hiển thị ảnh, tên món, danh mục, giá, trạng thái và thao tác sửa/xóa. |
| Nút thêm món | Mở trang tạo món mới. |

Trang thêm/sửa món gồm các nhóm thông tin:

| Nhóm thông tin | Nội dung |
| --- | --- |
| Thông tin món | Tên món, danh mục, giá gốc, link ảnh, mô tả, trạng thái bán. |
| Kích cỡ | Admin tự tạo tên kích cỡ và giá cộng thêm. |
| Tùy chọn món | Admin tự tạo nhóm tùy chọn như Đường, Đá, Sữa, Topping. |
| Công thức nguyên liệu | Chọn nguyên liệu và số lượng cần dùng cho một món. |
| Xem trước | Hiển thị nhanh thông tin món trước khi lưu. |

Thiết kế này giúp menu linh hoạt cho nhiều loại sản phẩm khác nhau như đồ uống, bánh hoặc món có topping.

## 4.6.8. Giao Diện Tạo Order

Trang tạo order phục vụ nhân viên và admin trong quá trình bán hàng.

| Khu vực | Mô tả |
| --- | --- |
| Chọn bàn | Hiển thị danh sách bàn có thể thao tác. |
| Chọn món | Hiển thị menu dạng card, có lọc theo danh mục. |
| Modal tùy chọn món | Chọn size và các tùy chọn như đường, đá, sữa, topping. |
| Giỏ order | Hiển thị món đã chọn, số lượng, tùy chọn và tổng tiền tạm tính. |
| Nút tạo order/gọi thêm món | Nếu bàn trống thì tạo order mới; nếu bàn đang phục vụ thì gọi thêm món vào order hiện tại. |

Luồng thao tác chính:

```mermaid
flowchart LR
    SelectTable[Chọn bàn]
    SelectProduct[Chọn món]
    SelectOptions[Chọn size và tùy chọn]
    AddCart[Thêm vào giỏ order]
    Submit{Bàn đã có order mở?}
    CreateOrder[Tạo order mới]
    AddItems[Gọi thêm món vào order hiện tại]
    Result[Cập nhật giao diện]

    SelectTable --> SelectProduct --> SelectOptions --> AddCart --> Submit
    Submit -->|Chưa có| CreateOrder --> Result
    Submit -->|Đã có| AddItems --> Result
```

Các điểm thực tế trong giao diện:

- Món hết nguyên liệu sẽ bị khóa hoặc hiển thị cảnh báo.
- Số lượng món không được vượt quá số lượng có thể làm theo tồn kho.
- Danh sách món có kích thước card cố định và có cuộn khi nhiều món.

## 4.6.9. Giao Diện Thanh Toán

Trang thanh toán dùng để xử lý các order đang mở.

| Khu vực | Mô tả |
| --- | --- |
| Danh sách order chờ thanh toán | Hiển thị các order đang mở theo bàn. |
| Chi tiết hóa đơn | Hiển thị danh sách món, số lượng, tùy chọn và thành tiền. |
| Chỉnh sửa order | Cho phép giảm số lượng hoặc xóa món trước khi thanh toán. |
| Tổng tiền | Hiển thị tổng tiền cần thanh toán. |
| Phương thức thanh toán | Chọn tiền mặt, chuyển khoản hoặc phương thức khác nếu có. |
| Nút thanh toán | Lưu payment, cập nhật order đã thanh toán và trả bàn về trạng thái trống. |

Luồng thanh toán:

```mermaid
flowchart LR
    SelectOrder[Chọn order chờ thanh toán]
    Review[Kiểm tra chi tiết hóa đơn]
    Edit{Có chỉnh sửa món?}
    Update[Giảm hoặc xóa món]
    Method[Chọn phương thức thanh toán]
    Pay[Xác nhận thanh toán]
    Save[Lưu hóa đơn]
    EmptyTable[Trả bàn về trạng thái trống]

    SelectOrder --> Review --> Edit
    Edit -->|Có| Update --> Method
    Edit -->|Không| Method
    Method --> Pay --> Save --> EmptyTable
```

## 4.6.10. Giao Diện Quản Lý Nhân Viên

Trang quản lý nhân viên dành cho Admin.

| Thành phần | Mô tả |
| --- | --- |
| Thống kê nhanh | Tổng tài khoản, số admin, số nhân viên, số tài khoản đang hoạt động. |
| Bảng nhân viên | Hiển thị họ tên, tài khoản, vai trò, trạng thái và thao tác. |
| Form thêm/sửa | Tạo mới hoặc cập nhật thông tin nhân viên. |
| Quy tắc bảo vệ admin | Không cho admin tự xóa, tự khóa hoặc tự hạ quyền; admin chủ không bị xóa/hạ quyền. |

Màn hình này giúp Admin quản lý nhân sự ở mức tài khoản hệ thống, đảm bảo mỗi thao tác order, thanh toán hoặc kho có thể gắn với người thực hiện.

## 4.6.11. Giao Diện Quản Lý Kho

Trang quản lý kho dành cho Admin, dùng để theo dõi nguyên liệu và tồn kho.

| Thành phần | Mô tả |
| --- | --- |
| Thống kê nhanh | Tổng nguyên liệu, ổn định, sắp hết, hết hàng. |
| Tìm kiếm | Tìm nguyên liệu theo tên. |
| Bộ lọc trạng thái | Lọc tất cả, ổn định, sắp hết, hết hàng. |
| Danh sách nguyên liệu | Hiển thị tên nguyên liệu, đơn vị, tồn kho, mức cảnh báo và trạng thái. |
| Phân trang | Chia danh sách nguyên liệu thành nhiều trang để tránh quá dài. |
| Form nguyên liệu | Thêm hoặc sửa thông tin nguyên liệu. |
| Giao dịch kho | Nhập kho, điều chỉnh kho và xem lịch sử thay đổi. |

Quy tắc hiển thị:

- Ở bộ lọc tất cả, nguyên liệu hết hàng và sắp hết được ưu tiên hiển thị trước.
- Nguyên liệu hết hàng hoặc sắp hết có màu cảnh báo riêng.
- Danh sách nguyên liệu được giới hạn số hàng hiển thị và dùng phân trang để dễ quan sát.

## 4.6.12. Giao Diện Không Có Quyền Truy Cập

Khi người dùng truy cập chức năng không thuộc quyền của mình, hệ thống hiển thị trang thông báo không có quyền.

| Thành phần | Mô tả |
| --- | --- |
| Tiêu đề cảnh báo | Cho biết người dùng không có quyền truy cập. |
| Nội dung mô tả | Giải thích trang hiện tại chỉ dành cho tài khoản có quyền phù hợp. |
| Nút quay lại | Đưa người dùng về trang làm việc mặc định theo vai trò. |

Trang này giúp hệ thống tránh việc nhân viên truy cập nhầm các chức năng quản trị như doanh thu, kho, món hoặc nhân viên.

## 4.6.13. Thiết Kế Responsive

Giao diện được thiết kế responsive để phù hợp với nhiều kích thước màn hình.

| Kích thước màn hình | Cách hiển thị |
| --- | --- |
| Màn hình lớn | Sidebar cố định bên trái, nội dung chia nhiều cột nếu cần. |
| Tablet | Sidebar có thể thu gọn, các grid chuyển xuống ít cột hơn. |
| Mobile | Sidebar mở bằng nút menu, các bảng/card chuyển về một cột, form và modal chiếm toàn chiều rộng phù hợp. |

Một số nguyên tắc responsive:

- Các bảng có thể cuộn ngang khi dữ liệu nhiều cột.
- Các card tự xuống dòng theo chiều rộng màn hình.
- Form thêm/sửa chuyển từ nhiều cột về một cột trên màn hình nhỏ.
- Panel giỏ order và thanh toán không cố định trên mobile để tránh che nội dung.

## 4.6.14. Quy Ước Màu Sắc Và Trạng Thái

| Nhóm màu | Ý nghĩa |
| --- | --- |
| Xanh lá | Hành động chính, trạng thái tốt, bàn trống, tồn kho ổn định. |
| Vàng/cam | Cảnh báo nhẹ, bàn đã đặt, nguyên liệu sắp hết. |
| Đỏ | Lỗi, hành động nguy hiểm, hết hàng, bàn đang phục vụ hoặc cảnh báo cần chú ý. |
| Xám/xanh nhạt | Nền phụ, trạng thái trung tính, vùng dữ liệu chưa có ảnh hoặc chưa có dữ liệu. |

Các trạng thái quan trọng được thể hiện bằng nhãn màu để người dùng dễ nhận biết nhanh trong quá trình vận hành.

## 4.6.15. Nhận Xét

Giao diện hệ thống được thiết kế theo hướng thực dụng, tập trung vào thao tác vận hành của quán cafe. Admin có đầy đủ các màn hình quản trị như doanh thu, món, kho, nhân viên và bàn. Nhân viên được giới hạn ở các màn hình phục vụ bán hàng như bàn, order và thanh toán.

Cách bố trí theo sidebar, thẻ thống kê, bảng dữ liệu, card sản phẩm, modal chọn tùy chọn và form dạng panel giúp giao diện dễ sử dụng, dễ mở rộng và phù hợp với quy trình thực tế của một quán bán đồ uống.
