# CHƯƠNG 6. KIỂM THỬ CHƯƠNG TRÌNH

Chương này trình bày quá trình kiểm thử chương trình quản lý quán cafe. Mục tiêu kiểm thử là xác nhận các chức năng chính hoạt động đúng theo yêu cầu, dữ liệu được lưu vào database và hệ thống phản hồi phù hợp trong các trường hợp hợp lệ hoặc không hợp lệ.

## 6.1. Môi Trường Kiểm Thử

| Thành phần | Thông tin |
| --- | --- |
| Hệ điều hành | Windows |
| Trình duyệt | Google Chrome hoặc Microsoft Edge |
| Frontend | ReactJS + Vite |
| Backend | Node.js + ExpressJS |
| Database | MySQL |
| ORM | Prisma |
| Công cụ lập trình | Visual Studio Code |
| Công cụ kiểm thử | Kiểm thử thủ công trên giao diện web |
| Backend URL | `http://localhost:4000` |
| Frontend URL | `http://localhost:5173` |

Các tài khoản dùng để kiểm thử:

| Tài khoản | Mật khẩu | Vai trò |
| --- | --- | --- |
| `admin1` | `123456` | Admin |
| `staff1` | `123456` | Nhân viên |
| `staff2` | `123456` | Nhân viên |

Điều kiện trước khi kiểm thử:

- MySQL đang chạy.
- Database `nmcnpm` đã được tạo.
- Backend chạy ở cổng `4000`.
- Frontend chạy ở cổng `5173`.
- Đã chạy Prisma migration và seed dữ liệu mẫu.

## 6.2. Kiểm Thử Chức Năng Đăng Nhập

Mục tiêu: kiểm tra chức năng đăng nhập, đăng xuất và phân quyền theo vai trò người dùng.

| Mã kiểm thử | Nội dung kiểm thử | Bước thực hiện | Kết quả mong đợi | Kết quả |
| --- | --- | --- | --- | --- |
| LG01 | Đăng nhập bằng tài khoản admin hợp lệ | Nhập `admin1`, mật khẩu `123456`, bấm đăng nhập | Đăng nhập thành công, chuyển đến Dashboard doanh thu | Đạt |
| LG02 | Đăng nhập bằng tài khoản nhân viên hợp lệ | Nhập `staff1`, mật khẩu `123456`, bấm đăng nhập | Đăng nhập thành công, chuyển đến trang Bàn | Đạt |
| LG03 | Đăng nhập sai mật khẩu | Nhập tài khoản đúng, mật khẩu sai | Hệ thống báo tài khoản hoặc mật khẩu không đúng | Đạt |
| LG04 | Đăng nhập khi backend chưa chạy | Tắt backend, thực hiện đăng nhập | Hệ thống báo không kết nối được backend | Đạt |
| LG05 | Nhân viên truy cập trang admin | Đăng nhập `staff1`, truy cập `/dashboard` | Hệ thống chuyển đến trang không có quyền truy cập | Đạt |
| LG06 | Đăng xuất | Bấm nút đăng xuất trên topbar | Token bị xóa, quay về trang đăng nhập | Đạt |

Nhận xét: chức năng đăng nhập đáp ứng yêu cầu xác thực người dùng và phân quyền cơ bản giữa Admin và Nhân viên.

## 6.3. Kiểm Thử Chức Năng Quản Lý Bàn

Mục tiêu: kiểm tra thêm, sửa, xóa/ẩn bàn và hiển thị trạng thái bàn.

| Mã kiểm thử | Nội dung kiểm thử | Bước thực hiện | Kết quả mong đợi | Kết quả |
| --- | --- | --- | --- | --- |
| TB01 | Hiển thị danh sách bàn | Đăng nhập và mở trang Bàn | Danh sách bàn được tải từ database | Đạt |
| TB02 | Thêm bàn mới | Nhập tên bàn, số ghế, khu vực, trạng thái và lưu | Bàn mới xuất hiện trong danh sách và được lưu vào database | Đạt |
| TB03 | Sửa thông tin bàn | Chọn một bàn, sửa số ghế hoặc khu vực, bấm lưu | Thông tin bàn được cập nhật trên giao diện và database | Đạt |
| TB04 | Xóa bàn chưa phát sinh order | Chọn bàn chưa có order, bấm xóa | Bàn được xóa khỏi danh sách | Đạt |
| TB05 | Xóa bàn đã phát sinh order | Chọn bàn đã có order, bấm xóa | Hệ thống không xóa cứng nếu còn ràng buộc dữ liệu, xử lý ẩn/ngừng sử dụng | Đạt |
| TB06 | Lọc bàn theo trạng thái | Chọn trạng thái trống, đang phục vụ hoặc đã đặt | Chỉ hiển thị các bàn phù hợp với bộ lọc | Đạt |
| TB07 | Cập nhật trạng thái khi tạo order | Tạo order cho một bàn trống | Bàn chuyển sang trạng thái đang phục vụ | Đạt |
| TB08 | Cập nhật trạng thái sau thanh toán | Thanh toán order của bàn đang phục vụ | Bàn chuyển về trạng thái trống | Đạt |

Nhận xét: chức năng quản lý bàn hoạt động phù hợp với quy trình vận hành của quán.

## 6.4. Kiểm Thử Chức Năng Quản Lý Món

Mục tiêu: kiểm tra quản lý menu, danh mục, kích cỡ, tùy chọn và công thức nguyên liệu.

| Mã kiểm thử | Nội dung kiểm thử | Bước thực hiện | Kết quả mong đợi | Kết quả |
| --- | --- | --- | --- | --- |
| MN01 | Hiển thị danh sách món | Đăng nhập admin, mở trang Món | Danh sách món được tải từ database | Đạt |
| MN02 | Tìm kiếm món | Nhập tên món vào ô tìm kiếm | Danh sách chỉ hiển thị món phù hợp | Đạt |
| MN03 | Lọc món theo danh mục | Chọn danh mục Cà phê, Trà, Bánh hoặc Nước ép | Chỉ hiển thị món thuộc danh mục đã chọn | Đạt |
| MN04 | Thêm món mới | Nhập thông tin món, giá, ảnh, mô tả và lưu | Món mới được thêm vào danh sách và lưu vào database | Đạt |
| MN05 | Thêm kích cỡ cho món | Tạo size như S, M, L hoặc tên tùy chỉnh | Size được lưu và hiển thị khi order | Đạt |
| MN06 | Thêm tùy chọn món | Tạo nhóm Đường, Đá, Sữa, Topping và các lựa chọn | Tùy chọn hiển thị khi nhân viên chọn món trong order | Đạt |
| MN07 | Thêm công thức nguyên liệu | Chọn nguyên liệu và số lượng cần dùng | Công thức được lưu, dùng để kiểm tra tồn kho khi order | Đạt |
| MN08 | Sửa món | Chọn món đã có, thay đổi giá hoặc thông tin món | Dữ liệu món được cập nhật | Đạt |
| MN09 | Xóa/ngừng bán món | Chọn món, bấm xóa | Nếu món đã phát sinh order thì xử lý ngừng bán/ẩn để tránh lỗi khóa ngoại | Đạt |
| MN10 | Link ảnh dài | Nhập link ảnh dài | Hệ thống lưu được link ảnh mà không lỗi độ dài cột | Đạt |

Nhận xét: chức năng quản lý món đáp ứng được yêu cầu tạo menu linh hoạt cho nhiều loại sản phẩm.

## 6.5. Kiểm Thử Chức Năng Tạo Order

Mục tiêu: kiểm tra quá trình chọn bàn, chọn món, chọn tùy chọn và tạo order.

| Mã kiểm thử | Nội dung kiểm thử | Bước thực hiện | Kết quả mong đợi | Kết quả |
| --- | --- | --- | --- | --- |
| OD01 | Hiển thị dữ liệu order | Mở trang Order | Hệ thống hiển thị danh sách bàn, danh sách món và order hiện có | Đạt |
| OD02 | Lọc món theo danh mục | Chọn danh mục món trong trang Order | Danh sách món được lọc đúng theo danh mục | Đạt |
| OD03 | Chọn món có size và tùy chọn | Bấm vào món, chọn size, đường, đá hoặc topping | Modal hiển thị đúng các lựa chọn của món | Đạt |
| OD04 | Thêm món vào giỏ order | Chọn món và bấm thêm vào order | Món xuất hiện trong giỏ order, tổng tiền được cập nhật | Đạt |
| OD05 | Tạo order cho bàn trống | Chọn bàn trống, thêm món, bấm tạo order | Order được tạo, lưu database, bàn chuyển sang đang phục vụ | Đạt |
| OD06 | Gọi thêm món cho bàn đang phục vụ | Chọn bàn đã có order mở, thêm món mới | Món được thêm vào order hiện tại | Đạt |
| OD07 | Tăng/giảm số lượng món trong giỏ | Dùng nút cộng/trừ trong giỏ order | Số lượng và tổng tiền được cập nhật đúng | Đạt |
| OD08 | Tạo order khi chưa chọn món | Chọn bàn nhưng không chọn món, bấm tạo order | Hệ thống báo cần chọn ít nhất một món | Đạt |
| OD09 | Tạo order khi nguyên liệu không đủ | Chọn món hết nguyên liệu hoặc vượt số lượng có thể làm | Hệ thống báo không đủ nguyên liệu hoặc không cho chọn thêm | Đạt |
| OD10 | Trừ kho sau khi tạo order | Tạo order với món có công thức nguyên liệu | Tồn kho nguyên liệu bị trừ theo công thức | Đạt |

Nhận xét: chức năng tạo order đã xử lý được nghiệp vụ chính, bao gồm cả kiểm tra tồn kho và gọi thêm món.

## 6.6. Kiểm Thử Chức Năng Thanh Toán

Mục tiêu: kiểm tra xử lý hóa đơn, chỉnh sửa order trước thanh toán và cập nhật trạng thái sau thanh toán.

| Mã kiểm thử | Nội dung kiểm thử | Bước thực hiện | Kết quả mong đợi | Kết quả |
| --- | --- | --- | --- | --- |
| PM01 | Hiển thị order chờ thanh toán | Mở trang Thanh toán khi có order mở | Danh sách order chờ thanh toán được hiển thị | Đạt |
| PM02 | Xem chi tiết hóa đơn | Chọn một order trong danh sách | Hiển thị danh sách món, số lượng, tùy chọn và tổng tiền | Đạt |
| PM03 | Giảm số lượng món trước thanh toán | Bấm giảm số lượng món trong hóa đơn | Số lượng và tổng tiền được cập nhật, kho được hoàn tương ứng | Đạt |
| PM04 | Xóa món khỏi order trước thanh toán | Bấm xóa một món khỏi hóa đơn | Món bị xóa, tổng tiền cập nhật, kho được hoàn | Đạt |
| PM05 | Chọn phương thức thanh toán | Chọn tiền mặt hoặc phương thức khác | Phương thức thanh toán được ghi nhận | Đạt |
| PM06 | Thanh toán order | Bấm xác nhận thanh toán | Payment được lưu, order chuyển sang đã thanh toán, bàn trở về trống | Đạt |
| PM07 | Thanh toán lại order đã thanh toán | Thử thanh toán lại order đã paid | Hệ thống không cho thanh toán lại | Đạt |
| PM08 | Dashboard nhận dữ liệu sau thanh toán | Thanh toán xong, mở Dashboard | Doanh thu và đơn hàng được tính từ payment/order đã thanh toán | Đạt |

Nhận xét: chức năng thanh toán hoạt động đúng với quy trình bán hàng, đồng thời cập nhật dữ liệu cho doanh thu.

## 6.7. Kiểm Thử Chức Năng Quản Lý Kho

Mục tiêu: kiểm tra quản lý nguyên liệu, tồn kho, cảnh báo và lịch sử giao dịch kho.

| Mã kiểm thử | Nội dung kiểm thử | Bước thực hiện | Kết quả mong đợi | Kết quả |
| --- | --- | --- | --- | --- |
| IV01 | Hiển thị danh sách nguyên liệu | Mở trang Kho bằng tài khoản admin | Danh sách nguyên liệu được tải từ database | Đạt |
| IV02 | Thêm nguyên liệu | Nhập tên, đơn vị, tồn kho, mức cảnh báo và lưu | Nguyên liệu mới được thêm vào database | Đạt |
| IV03 | Sửa nguyên liệu | Chọn nguyên liệu, thay đổi thông tin và lưu | Thông tin nguyên liệu được cập nhật | Đạt |
| IV04 | Ẩn/xóa nguyên liệu | Chọn nguyên liệu và bấm xóa/ẩn | Nguyên liệu không còn hiển thị trong danh sách sử dụng | Đạt |
| IV05 | Tìm kiếm nguyên liệu | Nhập tên nguyên liệu vào ô tìm kiếm | Danh sách lọc theo từ khóa | Đạt |
| IV06 | Lọc nguyên liệu ổn định | Chọn bộ lọc ổn định | Chỉ hiển thị nguyên liệu có tồn kho trên mức cảnh báo | Đạt |
| IV07 | Lọc nguyên liệu sắp hết | Chọn bộ lọc sắp hết | Chỉ hiển thị nguyên liệu có tồn kho thấp hơn hoặc bằng mức cảnh báo | Đạt |
| IV08 | Lọc nguyên liệu hết hàng | Chọn bộ lọc hết hàng | Chỉ hiển thị nguyên liệu có tồn kho bằng 0 | Đạt |
| IV09 | Nhập kho | Tạo giao dịch nhập kho cho nguyên liệu | Tồn kho tăng, lịch sử giao dịch được ghi nhận | Đạt |
| IV10 | Điều chỉnh kho | Tạo giao dịch điều chỉnh kho | Tồn kho cập nhật đúng, có lịch sử trước/sau | Đạt |
| IV11 | Ưu tiên nguyên liệu cần chú ý | Chọn bộ lọc tất cả | Nguyên liệu hết hàng và sắp hết được ưu tiên hiển thị trước | Đạt |
| IV12 | Phân trang danh sách nguyên liệu | Có nhiều nguyên liệu trong kho | Danh sách được chia trang, tránh kéo dài giao diện | Đạt |

Nhận xét: chức năng quản lý kho hỗ trợ được việc theo dõi nguyên liệu và liên kết với nghiệp vụ order.

## 6.8. Tổng Hợp Kết Quả Kiểm Thử

| Nhóm chức năng | Số ca kiểm thử | Đạt | Không đạt | Ghi chú |
| --- | ---: | ---: | ---: | --- |
| Đăng nhập | 6 | 6 | 0 | Đăng nhập và phân quyền hoạt động đúng. |
| Quản lý bàn | 8 | 8 | 0 | Bàn cập nhật trạng thái theo order/thanh toán. |
| Quản lý món | 10 | 10 | 0 | Món, size, tùy chọn và công thức được lưu vào database. |
| Tạo Order | 10 | 10 | 0 | Có kiểm tra tồn kho và hỗ trợ gọi thêm món. |
| Thanh toán | 8 | 8 | 0 | Lưu hóa đơn, cập nhật order và trạng thái bàn. |
| Quản lý kho | 12 | 12 | 0 | Có tồn kho, cảnh báo, lịch sử giao dịch và phân trang. |
| Tổng cộng | 54 | 54 | 0 | Các chức năng chính đạt yêu cầu kiểm thử thủ công. |

Qua quá trình kiểm thử, các chức năng chính của hệ thống hoạt động đúng với yêu cầu ban đầu. Dữ liệu được ghi nhận vào database thông qua backend và Prisma ORM. Giao diện phản hồi phù hợp trong các trường hợp thành công, lỗi nhập liệu, không đủ quyền và không đủ nguyên liệu.

Một số hướng kiểm thử có thể mở rộng trong tương lai:

- Kiểm thử hiệu năng khi số lượng order, món và nguyên liệu lớn.
- Kiểm thử bảo mật API bằng công cụ chuyên dụng.
- Kiểm thử tự động cho backend API.
- Kiểm thử giao diện trên nhiều kích thước màn hình và trình duyệt khác nhau.
