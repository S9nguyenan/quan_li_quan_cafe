# 2.4. Các Yêu Cầu Phi Chức Năng

Phần này mô tả các yêu cầu phi chức năng của hệ thống quản lý quán cafe. Các yêu cầu này không trực tiếp mô tả nghiệp vụ cụ thể, nhưng ảnh hưởng đến chất lượng, độ ổn định, bảo mật, khả năng sử dụng và khả năng mở rộng của hệ thống.

## 2.4.1. Yêu Cầu Hiệu Năng

Hệ thống cần đảm bảo khả năng phản hồi ổn định trong quá trình sử dụng hằng ngày tại quán cafe. Các thao tác phổ biến như đăng nhập, xem danh sách bàn, xem menu, tạo order, gọi thêm món, thanh toán và xem tồn kho cần được xử lý trong thời gian hợp lý.

Các yêu cầu cụ thể:

| STT | Yêu cầu | Mô tả |
| --- | --- | --- |
| 1 | Phản hồi nhanh | Các thao tác thông thường như xem bàn, xem món, tạo order và thanh toán cần phản hồi nhanh, tránh làm gián đoạn quá trình phục vụ khách. |
| 2 | Xử lý ổn định | Các thao tác quan trọng như tạo order, thanh toán, nhập kho và điều chỉnh kho cần được xử lý ổn định, tránh ghi dữ liệu thiếu hoặc sai. |
| 3 | Hạn chế tải lại trang | Hệ thống nên cập nhật dữ liệu trên giao diện sau khi thao tác thành công, hạn chế việc tải lại toàn bộ trang. |
| 4 | Tối ưu danh sách dài | Các danh sách có nhiều dữ liệu như món, nguyên liệu kho hoặc lịch sử giao dịch cần có tìm kiếm, lọc hoặc phân trang. |
| 5 | Truy vấn hợp lý | Backend cần truy vấn database theo đúng nhu cầu từng chức năng, tránh lấy dữ liệu dư thừa không cần thiết. |
| 6 | Phù hợp quy mô quán nhỏ/vừa | Hệ thống cần đáp ứng tốt nhu cầu vận hành của một quán cafe nhỏ hoặc vừa, với nhiều bàn, nhiều món và nhiều nguyên liệu. |

## 2.4.2. Yêu Cầu Bảo Mật

Hệ thống cần đảm bảo chỉ người dùng hợp lệ mới có thể truy cập và thao tác các chức năng tương ứng với vai trò của mình. Các dữ liệu quan trọng như tài khoản, order, thanh toán và kho cần được kiểm tra trước khi lưu hoặc thay đổi.

Các yêu cầu cụ thể:

| STT | Yêu cầu | Mô tả |
| --- | --- | --- |
| 1 | Xác thực người dùng | Người dùng phải đăng nhập trước khi sử dụng các chức năng của hệ thống. |
| 2 | Phân quyền theo vai trò | Admin được truy cập chức năng quản trị; nhân viên chỉ được truy cập các chức năng vận hành được cho phép. |
| 3 | Bảo vệ mật khẩu | Mật khẩu không được lưu trực tiếp dưới dạng văn bản thường trong database. |
| 4 | Kiểm tra token | Các API quan trọng cần kiểm tra token đăng nhập trước khi xử lý yêu cầu. |
| 5 | Kiểm tra quyền Admin | Các API dành cho Admin cần kiểm tra quyền Admin trước khi cho phép thao tác. |
| 6 | Bảo vệ tài khoản quản trị | Không cho phép Admin tự xóa, khóa hoặc hạ quyền chính mình. |
| 7 | Bảo vệ Admin chủ hệ thống | Tài khoản Admin chủ hệ thống không được xóa, khóa hoặc hạ quyền. |
| 8 | Kiểm tra dữ liệu đầu vào | Dữ liệu gửi từ frontend lên backend cần được kiểm tra hợp lệ trước khi lưu vào database. |
| 9 | Xác nhận thao tác nguy hiểm | Các thao tác như xóa món, xóa bàn, xóa nhân viên, hủy order hoặc xóa món khỏi order cần có xác nhận từ người dùng. |
| 10 | Giữ lịch sử vận hành | Các dữ liệu đã phát sinh order hoặc hóa đơn không nên bị xóa cứng nếu việc xóa có thể làm mất lịch sử. |

## 2.4.3. Yêu Cầu Giao Diện

Giao diện cần rõ ràng, dễ sử dụng và phù hợp với nghiệp vụ vận hành quán cafe. Người dùng chính của hệ thống là Admin và Nhân viên, vì vậy các thao tác cần trực quan, dễ hiểu và không gây nhầm lẫn trong quá trình phục vụ khách.

Các yêu cầu cụ thể:

| STT | Yêu cầu | Mô tả |
| --- | --- | --- |
| 1 | Giao diện rõ ràng | Các chức năng cần được trình bày dễ nhìn, dễ thao tác. |
| 2 | Chia trang theo nghiệp vụ | Hệ thống cần chia thành các trang chính như Dashboard, Bàn, Món, Order, Thanh toán, Nhân viên và Kho. |
| 3 | Tiếng Việt có dấu | Toàn bộ nội dung giao diện nên sử dụng tiếng Việt có dấu để dễ hiểu với người dùng. |
| 4 | Form nhập liệu dễ dùng | Các form như thêm món, thêm bàn, tạo order, nhập kho cần trình bày rõ ràng và hạn chế gây nhầm lẫn. |
| 5 | Hiển thị trạng thái trực quan | Các trạng thái như bàn trống, đang phục vụ, món đang bán, nguyên liệu sắp hết, order đã thanh toán cần được thể hiện rõ ràng. |
| 6 | Responsive | Giao diện cần hiển thị phù hợp trên nhiều kích thước màn hình khác nhau. |
| 7 | Hỗ trợ tìm kiếm, lọc, phân trang | Các danh sách dài cần có công cụ hỗ trợ để người dùng tìm dữ liệu nhanh hơn. |
| 8 | Thông báo rõ ràng | Khi thao tác thành công hoặc xảy ra lỗi, hệ thống cần hiển thị thông báo dễ hiểu. |
| 9 | Hạn chế dữ liệu mẫu trong ô nhập | Các ô nhập liệu không nên chứa ví dụ gây nhầm lẫn với dữ liệu thật. |
| 10 | Ưu tiên thao tác nhanh | Các màn hình phục vụ vận hành như order và thanh toán cần tối ưu cho thao tác nhanh, ít bước thừa. |

## 2.4.4. Yêu Cầu Khả Năng Mở Rộng

Hệ thống cần được thiết kế theo hướng dễ bảo trì và dễ mở rộng. Khi phát sinh thêm chức năng mới, việc thay đổi không nên ảnh hưởng lớn đến các phần khác của hệ thống.

Các yêu cầu cụ thể:

| STT | Yêu cầu | Mô tả |
| --- | --- | --- |
| 1 | Cấu trúc module rõ ràng | Backend cần tách riêng các module nghiệp vụ như auth, bàn, menu, order, thanh toán, nhân viên, dashboard và kho. |
| 2 | Tách component frontend | Frontend cần tách component theo từng chức năng, tránh dồn quá nhiều code vào một file. |
| 3 | Database có quan hệ rõ ràng | Cơ sở dữ liệu cần thể hiện rõ quan hệ giữa người dùng, bàn, món, order, thanh toán và kho. |
| 4 | Dữ liệu cấu hình lưu trong database | Danh mục, kích cỡ, tùy chọn món và công thức nguyên liệu nên được lưu trong database thay vì viết cố định trong code. |
| 5 | Dễ thêm chức năng mới | Hệ thống cần có khả năng mở rộng thêm quản lý ca làm, in hóa đơn, báo cáo kho, khách hàng hoặc tích điểm. |
| 6 | Dễ thay đổi nghiệp vụ | Khi thay đổi một chức năng, các chức năng khác không nên bị ảnh hưởng lớn. |
| 7 | Hỗ trợ mở rộng phân quyền | Trong tương lai có thể mở rộng thêm nhiều vai trò hoặc quyền chi tiết hơn. |
| 8 | Hỗ trợ mở rộng báo cáo | Dashboard có thể mở rộng thêm báo cáo doanh thu, sản phẩm bán chạy, hiệu suất nhân viên và tiêu hao nguyên liệu. |
| 9 | Hỗ trợ nhiều chi nhánh | Thiết kế hệ thống nên có khả năng mở rộng để quản lý nhiều chi nhánh nếu cần. |
| 10 | Dễ bảo trì | Code cần sạch, tên file rõ ràng, tách module hợp lý và loại bỏ code không còn sử dụng. |

## Tổng Kết

Các yêu cầu phi chức năng trên giúp hệ thống không chỉ đáp ứng đúng nghiệp vụ quản lý quán cafe, mà còn đảm bảo tính ổn định, an toàn, dễ sử dụng và có khả năng phát triển thêm trong tương lai.
