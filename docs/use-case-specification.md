# Đặc Tả Use Case

Tài liệu này đặc tả 5 use case chính của hệ thống quản lý quán cafe.

## UC01. Đăng Nhập

| Mục | Nội dung |
| --- | --- |
| Mã use case | UC01 |
| Tên use case | Đăng nhập |
| Tác nhân chính | Admin, Nhân viên |
| Mục tiêu | Cho phép người dùng đăng nhập vào hệ thống theo đúng tài khoản và quyền hạn. |
| Tiền điều kiện | Người dùng đã có tài khoản trong hệ thống và tài khoản đang hoạt động. |
| Hậu điều kiện | Người dùng đăng nhập thành công và được chuyển vào giao diện phù hợp với vai trò. |

### Luồng sự kiện chính

| Bước | Tác nhân | Hành động |
| --- | --- | --- |
| 1 | Người dùng | Mở trang đăng nhập. |
| 2 | Hệ thống | Hiển thị form nhập tài khoản và mật khẩu. |
| 3 | Người dùng | Nhập tài khoản và mật khẩu. |
| 4 | Người dùng | Bấm nút đăng nhập. |
| 5 | Frontend | Gửi thông tin đăng nhập đến backend. |
| 6 | Backend | Kiểm tra tài khoản, mật khẩu và trạng thái tài khoản. |
| 7 | Backend | Tạo access token nếu thông tin hợp lệ. |
| 8 | Frontend | Lưu token và thông tin người dùng. |
| 9 | Hệ thống | Chuyển người dùng vào trang chính. |
| 10 | Hệ thống | Hiển thị chức năng phù hợp theo vai trò Admin hoặc Nhân viên. |

### Luồng thay thế / ngoại lệ

| Mã | Trường hợp | Xử lý |
| --- | --- | --- |
| UC01-E1 | Tài khoản hoặc mật khẩu sai | Hệ thống thông báo tài khoản hoặc mật khẩu không đúng. |
| UC01-E2 | Tài khoản bị khóa | Hệ thống thông báo tài khoản không còn hoạt động. |
| UC01-E3 | Backend không kết nối được | Hệ thống thông báo backend chưa chạy hoặc không kết nối được. |
| UC01-E4 | Token hết hạn hoặc không hợp lệ | Hệ thống yêu cầu người dùng đăng nhập lại. |

### Quy tắc nghiệp vụ liên quan

- Chỉ tài khoản đang hoạt động mới được đăng nhập.
- Mật khẩu không được lưu dạng văn bản thường trong database.
- Sau khi đăng nhập, quyền truy cập được xác định theo vai trò của tài khoản.
- Admin được truy cập các chức năng quản trị; nhân viên chỉ được truy cập các chức năng vận hành được cho phép.
- Khi token không hợp lệ hoặc hết hạn, người dùng phải đăng nhập lại.

## UC02. Quản Lý Món

| Mục | Nội dung |
| --- | --- |
| Mã use case | UC02 |
| Tên use case | Quản lý món |
| Tác nhân chính | Admin |
| Mục tiêu | Cho phép Admin thêm, sửa, xóa hoặc ngừng bán món trong menu. |
| Tiền điều kiện | Admin đã đăng nhập thành công. |
| Hậu điều kiện | Thông tin món được cập nhật trong database và hiển thị ở trang menu/order. |

### Luồng sự kiện chính

| Bước | Tác nhân | Hành động |
| --- | --- | --- |
| 1 | Admin | Mở trang quản lý menu. |
| 2 | Hệ thống | Hiển thị danh sách món hiện có. |
| 3 | Admin | Tìm kiếm hoặc lọc món theo danh mục nếu cần. |
| 4 | Admin | Chọn thêm món mới hoặc sửa món hiện có. |
| 5 | Hệ thống | Hiển thị form thông tin món. |
| 6 | Admin | Nhập tên món, danh mục, giá, ảnh, mô tả và trạng thái. |
| 7 | Admin | Cấu hình kích cỡ và giá cộng thêm. |
| 8 | Admin | Cấu hình các nhóm tùy chọn như đường, đá, sữa, topping. |
| 9 | Admin | Cấu hình công thức nguyên liệu của món. |
| 10 | Admin | Bấm lưu món. |
| 11 | Hệ thống | Kiểm tra dữ liệu nhập vào. |
| 12 | Backend | Lưu món, kích cỡ, tùy chọn và công thức vào database. |
| 13 | Hệ thống | Cập nhật danh sách món trên giao diện. |
| 14 | Hệ thống | Cho phép món xuất hiện ở trang order nếu trạng thái là đang bán. |

### Luồng thay thế / ngoại lệ

| Mã | Trường hợp | Xử lý |
| --- | --- | --- |
| UC02-E1 | Thiếu tên món, danh mục hoặc giá | Hệ thống báo lỗi và không lưu. |
| UC02-E2 | Link ảnh không hợp lệ | Hệ thống báo lỗi link ảnh không hợp lệ. |
| UC02-E3 | Tên món bị trùng | Hệ thống không tạo trùng món, yêu cầu đổi tên hoặc cập nhật món cũ. |
| UC02-E4 | Món đã từng nằm trong order | Hệ thống ngừng bán/ẩn món thay vì xóa cứng để giữ lịch sử hóa đơn. |
| UC02-E5 | Nguyên liệu trong công thức không tồn tại | Hệ thống yêu cầu tạo nguyên liệu trước hoặc chọn nguyên liệu hợp lệ. |

### Quy tắc nghiệp vụ liên quan

- Chỉ Admin được thêm, sửa, xóa hoặc ngừng bán món.
- Tên món nên là duy nhất để tránh nhầm lẫn khi order và thống kê doanh thu.
- Giá gốc của món phải lớn hơn 0.
- Kích cỡ có thể có giá cộng thêm bằng 0 hoặc lớn hơn 0.
- Món đã phát sinh trong order không nên xóa cứng để tránh mất lịch sử hóa đơn.
- Món ngừng bán sẽ không xuất hiện như món có thể order.
- Nếu muốn quản lý kho chính xác, món cần có công thức nguyên liệu.
- Khi sửa công thức món, các order mới sẽ dùng công thức mới.

## UC03. Tạo Order

| Mục | Nội dung |
| --- | --- |
| Mã use case | UC03 |
| Tên use case | Tạo order |
| Tác nhân chính | Nhân viên, Admin |
| Mục tiêu | Cho phép nhân viên tạo order mới hoặc gọi thêm món cho bàn đang phục vụ. |
| Tiền điều kiện | Người dùng đã đăng nhập; bàn và món đang hoạt động; nguyên liệu đủ để làm món. |
| Hậu điều kiện | Order được lưu vào database, bàn chuyển sang đang phục vụ và kho bị trừ theo công thức món. |

### Luồng sự kiện chính

| Bước | Tác nhân | Hành động |
| --- | --- | --- |
| 1 | Nhân viên/Admin | Mở trang tạo order. |
| 2 | Hệ thống | Hiển thị danh sách bàn và danh sách món. |
| 3 | Nhân viên/Admin | Chọn bàn cần phục vụ. |
| 4 | Nhân viên/Admin | Lọc hoặc chọn món cần order. |
| 5 | Hệ thống | Hiển thị thông tin món, kích cỡ và tùy chọn. |
| 6 | Nhân viên/Admin | Chọn kích cỡ, thuộc tính và số lượng. |
| 7 | Nhân viên/Admin | Thêm món vào giỏ order. |
| 8 | Nhân viên/Admin | Tiếp tục chọn thêm món nếu cần. |
| 9 | Nhân viên/Admin | Bấm gửi order. |
| 10 | Hệ thống | Kiểm tra bàn có order mở hay chưa. |
| 11 | Hệ thống | Kiểm tra tồn kho nguyên liệu theo công thức từng món. |
| 12 | Backend | Lưu order mới hoặc thêm món vào order đang mở nếu đủ nguyên liệu. |
| 13 | Backend | Trừ kho nguyên liệu theo công thức món. |
| 14 | Backend | Ghi nhận lịch sử trừ kho. |
| 15 | Backend | Cập nhật trạng thái bàn thành đang phục vụ. |
| 16 | Hệ thống | Thông báo tạo order thành công. |
| 17 | Hệ thống | Hiển thị order ở trang thanh toán. |

### Luồng thay thế / ngoại lệ

| Mã | Trường hợp | Xử lý |
| --- | --- | --- |
| UC03-E1 | Chưa chọn bàn | Hệ thống yêu cầu chọn bàn trước khi gửi order. |
| UC03-E2 | Chưa chọn món | Hệ thống yêu cầu thêm ít nhất một món vào order. |
| UC03-E3 | Bàn đã có order mở | Hệ thống chuyển sang luồng gọi thêm món cho order hiện tại. |
| UC03-E4 | Món hết nguyên liệu | Hệ thống báo món không đủ nguyên liệu và không cho order món đó. |
| UC03-E5 | Số lượng gọi vượt quá khả năng tồn kho | Hệ thống báo số lượng tối đa có thể làm. |
| UC03-E6 | Món đã ngừng bán | Hệ thống không cho thêm món vào order. |

### Quy tắc nghiệp vụ liên quan

- Một bàn chỉ nên có một order đang mở tại cùng thời điểm.
- Nếu bàn đã có order mở, thao tác mới được hiểu là gọi thêm món.
- Order phải có ít nhất một món.
- Hệ thống phải kiểm tra tồn kho trước khi lưu order.
- Nếu không đủ nguyên liệu, hệ thống không được trừ kho và không được lưu món đó vào order.
- Khi order thành công, nguyên liệu bị trừ theo công thức của từng món.
- Khi order thành công, bàn chuyển sang trạng thái đang phục vụ.
- Nhân viên tạo order được ghi nhận để phục vụ thống kê vận hành.

## UC04. Thanh Toán

| Mục | Nội dung |
| --- | --- |
| Mã use case | UC04 |
| Tên use case | Thanh toán |
| Tác nhân chính | Nhân viên, Admin |
| Mục tiêu | Ghi nhận thanh toán cho order, lưu hóa đơn và cập nhật trạng thái bàn. |
| Tiền điều kiện | Có order đang mở/chờ thanh toán. |
| Hậu điều kiện | Payment được lưu, order chuyển sang đã thanh toán, bàn trở về trống và dashboard có dữ liệu doanh thu. |

### Luồng sự kiện chính

| Bước | Tác nhân | Hành động |
| --- | --- | --- |
| 1 | Nhân viên/Admin | Mở trang thanh toán. |
| 2 | Hệ thống | Hiển thị danh sách order chờ thanh toán. |
| 3 | Nhân viên/Admin | Chọn order cần thanh toán. |
| 4 | Hệ thống | Hiển thị chi tiết hóa đơn gồm bàn, món, số lượng, tùy chọn và tổng tiền. |
| 5 | Nhân viên/Admin | Kiểm tra hóa đơn. |
| 6 | Nhân viên/Admin | Chọn phương thức thanh toán. |
| 7 | Nhân viên/Admin | Bấm xác nhận thanh toán. |
| 8 | Backend | Lưu thông tin payment. |
| 9 | Backend | Cập nhật trạng thái order thành đã thanh toán. |
| 10 | Backend | Cập nhật trạng thái bàn về trống. |
| 11 | Backend | Ghi nhận nhân viên thu ngân. |
| 12 | Hệ thống | Cập nhật danh sách order chờ thanh toán. |
| 13 | Hệ thống | Cập nhật dữ liệu cho dashboard doanh thu. |

### Luồng thay thế / ngoại lệ

| Mã | Trường hợp | Xử lý |
| --- | --- | --- |
| UC04-E1 | Không có order chờ thanh toán | Hệ thống hiển thị trạng thái trống. |
| UC04-E2 | Order đã thanh toán hoặc đã hủy | Hệ thống không cho thanh toán lại. |
| UC04-E3 | Nhân viên giảm/xóa món trước khi thanh toán | Hệ thống cập nhật tổng tiền và hoàn kho phần nguyên liệu tương ứng. |
| UC04-E4 | Nhân viên hủy toàn bộ order | Hệ thống hủy order, hoàn kho và trả bàn về trống. |
| UC04-E5 | Lỗi kết nối backend | Hệ thống thông báo không thể xử lý thanh toán. |

### Quy tắc nghiệp vụ liên quan

- Chỉ order đang mở mới được thanh toán.
- Một order chỉ có một bản ghi thanh toán hợp lệ.
- Sau khi thanh toán, order không được sửa món hoặc hủy.
- Sau khi thanh toán, bàn phải trở về trạng thái trống.
- Tổng tiền thanh toán được tính từ các món còn lại trong order tại thời điểm thanh toán.
- Khi xóa hoặc giảm món trước thanh toán, hệ thống phải cập nhật lại tổng tiền.
- Dữ liệu payment là nguồn chính để thống kê doanh thu.

## UC05. Quản Lý Kho

| Mục | Nội dung |
| --- | --- |
| Mã use case | UC05 |
| Tên use case | Quản lý kho |
| Tác nhân chính | Admin |
| Mục tiêu | Quản lý nguyên liệu, tồn kho, cảnh báo sắp hết và lịch sử nhập/xuất kho. |
| Tiền điều kiện | Admin đã đăng nhập thành công. |
| Hậu điều kiện | Tồn kho và lịch sử giao dịch kho được cập nhật trong database. |

### Luồng sự kiện chính

| Bước | Tác nhân | Hành động |
| --- | --- | --- |
| 1 | Admin | Mở trang quản lý kho. |
| 2 | Hệ thống | Hiển thị danh sách nguyên liệu. |
| 3 | Hệ thống | Hiển thị thống kê tổng nguyên liệu, ổn định, sắp hết và hết hàng. |
| 4 | Admin | Tìm kiếm hoặc lọc nguyên liệu theo trạng thái nếu cần. |
| 5 | Admin | Chọn thêm nguyên liệu mới hoặc sửa nguyên liệu hiện có. |
| 6 | Admin | Nhập tên nguyên liệu, đơn vị tính, tồn kho ban đầu và mức cảnh báo. |
| 7 | Hệ thống | Kiểm tra dữ liệu nguyên liệu. |
| 8 | Backend | Lưu thông tin nguyên liệu vào database. |
| 9 | Admin | Thực hiện nhập kho hoặc điều chỉnh tồn kho nếu cần. |
| 10 | Backend | Cập nhật số lượng tồn kho. |
| 11 | Backend | Ghi lại lịch sử giao dịch kho. |
| 12 | Hệ thống | Tự xác định trạng thái ổn định, sắp hết hoặc hết hàng. |
| 13 | Hệ thống | Cập nhật danh sách nguyên liệu và trạng thái kho. |

### Luồng thay thế / ngoại lệ

| Mã | Trường hợp | Xử lý |
| --- | --- | --- |
| UC05-E1 | Thiếu tên nguyên liệu hoặc đơn vị tính | Hệ thống báo lỗi và không lưu. |
| UC05-E2 | Tồn kho hoặc mức cảnh báo âm | Hệ thống báo lỗi dữ liệu không hợp lệ. |
| UC05-E3 | Điều chỉnh làm tồn kho âm | Hệ thống không cho lưu giao dịch. |
| UC05-E4 | Nguyên liệu đang được dùng trong công thức món | Hệ thống ưu tiên ẩn/ngừng hoạt động thay vì xóa cứng. |
| UC05-E5 | Nguyên liệu hết hoặc sắp hết | Hệ thống hiển thị trạng thái cảnh báo và ưu tiên đưa lên đầu danh sách khi lọc tất cả. |

### Quy tắc nghiệp vụ liên quan

- Chỉ Admin được quản lý kho nguyên liệu.
- Tên nguyên liệu nên là duy nhất.
- Tồn kho không được nhỏ hơn 0.
- Mức cảnh báo không được nhỏ hơn 0.
- Nhập kho làm tăng tồn kho.
- Điều chỉnh kho có thể tăng hoặc giảm tồn kho nhưng không được làm tồn kho âm.
- Mọi thao tác nhập kho, điều chỉnh, trừ kho và hoàn kho phải được ghi vào lịch sử kho.
- Nguyên liệu hết hàng hoặc sắp hết phải được cảnh báo rõ trên giao diện.
- Ở bộ lọc tất cả, nguyên liệu hết hàng và sắp hết được ưu tiên hiển thị trước.
- Nguyên liệu đang nằm trong công thức món không nên bị xóa cứng để tránh lỗi dữ liệu menu/order.

## Ghi Chú Chung

## UC06. Quản Lý Bàn

| Mục | Nội dung |
| --- | --- |
| Mã use case | UC06 |
| Tên use case | Quản lý bàn |
| Tác nhân chính | Admin |
| Mục tiêu | Cho phép Admin quản lý danh sách bàn, khu vực/phòng, số ghế và trạng thái hoạt động của bàn. |
| Tiền điều kiện | Admin đã đăng nhập thành công. |
| Hậu điều kiện | Thông tin bàn được cập nhật trong database và được sử dụng ở trang tạo order, thanh toán. |

### Luồng sự kiện chính

| Bước | Tác nhân | Hành động |
| --- | --- | --- |
| 1 | Admin | Mở trang quản lý bàn. |
| 2 | Hệ thống | Hiển thị danh sách bàn hiện có. |
| 3 | Hệ thống | Hiển thị trạng thái của từng bàn như trống, đang phục vụ hoặc đã đặt trước. |
| 4 | Admin | Chọn thêm bàn mới hoặc sửa bàn hiện có. |
| 5 | Hệ thống | Hiển thị form thông tin bàn. |
| 6 | Admin | Nhập tên bàn, số ghế, khu vực/phòng và trạng thái bàn. |
| 7 | Admin | Bấm lưu thông tin bàn. |
| 8 | Hệ thống | Kiểm tra dữ liệu bàn. |
| 9 | Backend | Lưu hoặc cập nhật thông tin bàn vào database. |
| 10 | Hệ thống | Cập nhật danh sách bàn trên giao diện. |
| 11 | Hệ thống | Đồng bộ thông tin bàn sang các chức năng tạo order và thanh toán. |

### Luồng thay thế / ngoại lệ

| Mã | Trường hợp | Xử lý |
| --- | --- | --- |
| UC06-E1 | Thiếu tên bàn | Hệ thống báo lỗi và không lưu. |
| UC06-E2 | Tên bàn bị trùng | Hệ thống báo lỗi hoặc yêu cầu đổi tên bàn. |
| UC06-E3 | Số ghế không hợp lệ | Hệ thống yêu cầu nhập số ghế lớn hơn 0. |
| UC06-E4 | Bàn đang có order mở | Hệ thống không cho xóa bàn đang phục vụ. |
| UC06-E5 | Bàn đã có lịch sử order | Hệ thống ưu tiên ẩn/ngừng hoạt động bàn thay vì xóa cứng. |
| UC06-E6 | Lỗi kết nối backend | Hệ thống thông báo không thể tải hoặc lưu dữ liệu bàn. |

### Quy tắc nghiệp vụ liên quan

- Chỉ Admin được thêm, sửa, xóa hoặc ẩn bàn.
- Tên bàn nên là duy nhất để tránh nhầm lẫn khi tạo order và thanh toán.
- Số ghế của bàn phải lớn hơn 0.
- Bàn đang có order mở không được xóa hoặc ngừng hoạt động.
- Bàn đã phát sinh lịch sử order không nên xóa cứng để tránh mất dữ liệu vận hành.
- Khi tạo order thành công, bàn chuyển sang trạng thái đang phục vụ.
- Khi thanh toán hoặc hủy order, bàn trở về trạng thái trống.
- Chỉ bàn đang hoạt động mới nên hiển thị trong luồng tạo order.

- Các use case chính đều có kiểm tra đăng nhập thông qua token.
- Admin có quyền thao tác rộng hơn nhân viên.
- Các chức năng order, thanh toán và kho có liên kết trực tiếp với database.
- Hệ thống ưu tiên giữ lịch sử vận hành, nên các dữ liệu đã phát sinh order/hóa đơn thường được ẩn hoặc ngừng bán thay vì xóa cứng.
