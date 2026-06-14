# CHƯƠNG 5. XÂY DỰNG CHƯƠNG TRÌNH MINH HỌA

Chương này trình bày các công cụ, thư viện sử dụng trong quá trình xây dựng chương trình minh họa và kết quả giao diện của hệ thống quản lý quán cafe. Chương trình được xây dựng theo mô hình frontend - backend - database, trong đó frontend phục vụ giao diện người dùng, backend xử lý nghiệp vụ và database lưu trữ dữ liệu.

## 5.1. Thư Viện Và Công Cụ Sử Dụng

### 5.1.1. Công Nghệ Tổng Quan

| Thành phần | Công nghệ sử dụng | Vai trò |
| --- | --- | --- |
| Frontend | ReactJS, Vite | Xây dựng giao diện người dùng và chạy ứng dụng web phía client. |
| Backend | Node.js, ExpressJS | Xây dựng REST API và xử lý nghiệp vụ hệ thống. |
| Database | MySQL | Lưu trữ dữ liệu người dùng, bàn, món, order, thanh toán, kho. |
| ORM | Prisma ORM | Kết nối backend với MySQL, thao tác dữ liệu thông qua model. |
| Kiến trúc API | REST API | Giao tiếp giữa frontend và backend. |

### 5.1.2. Thư Viện Frontend

| Thư viện | Vai trò |
| --- | --- |
| `react` | Xây dựng giao diện theo component. |
| `react-dom` | Render ứng dụng React lên trình duyệt. |
| `vite` | Công cụ chạy dev server và build frontend. |
| `react-router-dom` | Quản lý định tuyến giữa các trang như đăng nhập, dashboard, bàn, món, order, thanh toán. |
| `lucide-react` | Cung cấp icon cho sidebar, button và các thao tác trong giao diện. |
| `recharts` | Vẽ biểu đồ doanh thu và biểu đồ sản phẩm bán chạy trong dashboard. |

### 5.1.3. Thư Viện Backend

| Thư viện | Vai trò |
| --- | --- |
| `express` | Tạo server backend và khai báo REST API. |
| `@prisma/client` | Prisma Client dùng để truy vấn dữ liệu từ MySQL. |
| `prisma` | Quản lý schema, migration và generate Prisma Client. |
| `dotenv` | Đọc biến môi trường từ file `.env`. |
| `cors` | Cho phép frontend gọi API từ backend. |
| `morgan` | Ghi log request khi backend hoạt động. |
| `nodemon` | Tự động restart server khi code backend thay đổi trong môi trường phát triển. |
| `bcryptjs` | Mã hóa và kiểm tra mật khẩu người dùng. |
| `jsonwebtoken` | Tạo và kiểm tra token đăng nhập. |
| `zod` | Kiểm tra dữ liệu đầu vào trong một số nghiệp vụ. |

### 5.1.4. Công Cụ Phát Triển

| Công cụ | Vai trò |
| --- | --- |
| Visual Studio Code | Môi trường viết code chính. |
| MySQL | Hệ quản trị cơ sở dữ liệu. |
| Prisma CLI | Tạo migration, seed dữ liệu và generate Prisma Client. |
| npm workspaces | Quản lý frontend và backend trong cùng một project. |
| ESLint | Kiểm tra lỗi cú pháp và quy tắc code ở frontend. |

### 5.1.5. Cấu Trúc Chương Trình

Project được chia thành hai phần chính:

```mermaid
flowchart LR
    Project[Project quản lý quán cafe]
    Frontend[frontend<br/>React + Vite]
    Backend[backend<br/>Node.js + Express]
    Database[(MySQL<br/>nmcnpm)]

    Project --> Frontend
    Project --> Backend
    Backend --> Database
```

Cấu trúc này giúp tách biệt phần giao diện, phần xử lý nghiệp vụ và phần lưu trữ dữ liệu. Khi cần mở rộng chức năng, có thể bổ sung module tương ứng ở frontend và backend mà không làm ảnh hưởng lớn đến các phần khác.

## 5.2. Kết Quả Chương Trình Minh Họa

### 5.2.1. Kết Quả Đạt Được

Chương trình minh họa đã xây dựng được các chức năng chính của một hệ thống quản lý quán cafe:

| Nhóm chức năng | Kết quả |
| --- | --- |
| Đăng nhập | Người dùng đăng nhập bằng tài khoản admin hoặc nhân viên, hệ thống lưu token và phân quyền giao diện. |
| Phân quyền | Admin xem được toàn bộ chức năng; nhân viên chỉ truy cập được bàn, order và thanh toán. |
| Quản lý bàn | Thêm, sửa, xóa/ẩn bàn; theo dõi trạng thái trống, đang phục vụ, đã đặt. |
| Quản lý món | Thêm, sửa, xóa/ngừng bán món; quản lý danh mục, giá, ảnh, kích cỡ, tùy chọn và công thức nguyên liệu. |
| Tạo order | Chọn bàn, chọn món, chọn size/tùy chọn, tạo order mới hoặc gọi thêm món cho bàn đang phục vụ. |
| Thanh toán | Xem order chờ thanh toán, chỉnh sửa món trước thanh toán, lưu hóa đơn và trả bàn về trạng thái trống. |
| Quản lý nhân viên | Thêm, sửa, khóa/mở tài khoản, phân quyền admin/nhân viên và bảo vệ tài khoản admin chủ. |
| Quản lý kho | Thêm, sửa, ẩn nguyên liệu; nhập kho, điều chỉnh kho, xem tồn kho và cảnh báo sắp hết/hết hàng. |
| Dashboard | Thống kê doanh thu, số đơn, sản phẩm bán chạy, đơn gần đây và hiệu suất nhân viên. |

### 5.2.2. Kết Quả Kết Nối Dữ Liệu

Các chức năng chính đã được kết nối với backend và database MySQL thông qua Prisma ORM.

| Chức năng | Trạng thái lưu dữ liệu |
| --- | --- |
| Đăng nhập | Lấy tài khoản từ bảng người dùng trong database. |
| Quản lý bàn | Dữ liệu bàn được lưu vào database. |
| Quản lý món | Dữ liệu món, size, tùy chọn và công thức được lưu vào database. |
| Tạo order | Order và chi tiết order được lưu vào database. |
| Thanh toán | Payment được lưu vào database, order và bàn được cập nhật trạng thái. |
| Nhân viên | Tài khoản nhân viên/admin được lưu trong database. |
| Kho | Nguyên liệu và lịch sử giao dịch kho được lưu trong database. |
| Dashboard | Dữ liệu thống kê được tổng hợp từ order, order item, payment, sản phẩm và nhân viên. |

### 5.2.3. Tài Khoản Minh Họa

Hệ thống có thể sử dụng các tài khoản demo sau để kiểm thử:

| Tài khoản | Mật khẩu | Vai trò |
| --- | --- | --- |
| `admin1` | `123456` | Admin |
| `staff1` | `123456` | Nhân viên |
| `staff2` | `123456` | Nhân viên |

Ghi chú: Mật khẩu demo được đặt đơn giản để thuận tiện khi trình bày và kiểm thử. Trong môi trường thực tế, mật khẩu cần được đặt mạnh hơn và có chính sách bảo mật phù hợp.

### 5.2.4. Cách Chạy Chương Trình Minh Họa

Các bước chạy chương trình:

```bash
npm install
```

Tạo Prisma Client:

```bash
npm run prisma:generate --workspace backend
```

Tạo/cập nhật database theo Prisma migration:

```bash
npm run prisma:migrate --workspace backend
```

Seed dữ liệu mẫu:

```bash
npm run prisma:seed --workspace backend
```

Chạy backend:

```bash
npm run dev --workspace backend
```

Chạy frontend:

```bash
npm run dev --workspace frontend
```

Hoặc chạy đồng thời frontend và backend từ thư mục gốc:

```bash
npm run dev
```

Sau khi chạy, truy cập frontend theo địa chỉ Vite hiển thị trong terminal, thường là:

```text
http://localhost:5173
```

Backend chạy ở cổng:

```text
http://localhost:4000
```

## 5.3. Giao Diện Minh Họa Các Chức Năng Của Chương Trình

Phần này dùng để trình bày ảnh chụp giao diện thực tế của chương trình. Một số nội dung em có thể mô tả sẵn trong file, nhưng ảnh giao diện thực tế thì anh nên tự chụp từ web để đưa vào Word, vì ảnh chụp sẽ phản ánh đúng dữ liệu và trạng thái hiện tại trên máy của anh.

### 5.3.1. Giao Diện Đăng Nhập

Giao diện đăng nhập gồm form nhập tài khoản, mật khẩu, nút đăng nhập và danh sách tài khoản demo.

**Gợi ý ảnh cần chụp:**

- Mở: `http://localhost:5173/login`
- Chụp toàn bộ màn hình đăng nhập.
- Có thể chụp thêm trường hợp nhập sai tài khoản để minh họa thông báo lỗi.

Vị trí chèn ảnh:

```text
[Hình 5.1. Giao diện đăng nhập hệ thống]
```

### 5.3.2. Giao Diện Dashboard Doanh Thu

Giao diện dashboard hiển thị các thẻ thống kê, bộ lọc thời gian, biểu đồ doanh thu, biểu đồ sản phẩm bán chạy và các bảng dữ liệu liên quan.

**Gợi ý ảnh cần chụp:**

- Đăng nhập bằng tài khoản `admin1`.
- Mở trang: `Dashboard doanh thu`.
- Chụp phần đầu trang gồm các thẻ thống kê và bộ lọc thời gian.
- Chụp phần biểu đồ doanh thu và top sản phẩm.

Vị trí chèn ảnh:

```text
[Hình 5.2. Giao diện dashboard doanh thu]
[Hình 5.3. Biểu đồ doanh thu và sản phẩm bán chạy]
```

### 5.3.3. Giao Diện Quản Lý Bàn

Giao diện quản lý bàn cho phép xem danh sách bàn, trạng thái bàn, số ghế và khu vực/phòng.

**Gợi ý ảnh cần chụp:**

- Đăng nhập bằng `admin1` hoặc `staff1`.
- Mở trang: `Bàn`.
- Chụp danh sách bàn với nhiều trạng thái khác nhau nếu có.
- Với admin, chụp thêm form thêm/sửa bàn.

Vị trí chèn ảnh:

```text
[Hình 5.4. Giao diện quản lý bàn]
[Hình 5.5. Form thêm hoặc sửa bàn]
```

### 5.3.4. Giao Diện Quản Lý Món

Giao diện quản lý món cho phép admin xem, tìm kiếm, lọc danh mục, thêm, sửa và xóa/ngừng bán món.

**Gợi ý ảnh cần chụp:**

- Đăng nhập bằng `admin1`.
- Mở trang: `Món`.
- Chụp danh sách món có hình ảnh, tên, danh mục và giá.
- Chụp bộ lọc danh mục và ô tìm kiếm.

Vị trí chèn ảnh:

```text
[Hình 5.6. Giao diện danh sách món]
```

### 5.3.5. Giao Diện Thêm/Sửa Món

Giao diện thêm/sửa món cho phép admin nhập thông tin món, cấu hình kích cỡ, tùy chọn và công thức nguyên liệu.

**Gợi ý ảnh cần chụp:**

- Từ trang `Món`, bấm `Thêm món` hoặc `Sửa`.
- Chụp phần thông tin món.
- Chụp phần kích cỡ và tùy chọn món.
- Chụp phần công thức nguyên liệu nếu có.

Vị trí chèn ảnh:

```text
[Hình 5.7. Giao diện thêm/sửa thông tin món]
[Hình 5.8. Cấu hình kích cỡ, tùy chọn và công thức nguyên liệu]
```

### 5.3.6. Giao Diện Tạo Order

Giao diện tạo order cho phép nhân viên chọn bàn, chọn món, chọn size/tùy chọn và tạo order.

**Gợi ý ảnh cần chụp:**

- Đăng nhập bằng `staff1` hoặc `admin1`.
- Mở trang: `Order`.
- Chụp bố cục gồm khu vực chọn bàn, chọn món và giỏ order.
- Bấm vào một món để mở modal chọn size/tùy chọn, sau đó chụp modal.

Vị trí chèn ảnh:

```text
[Hình 5.9. Giao diện tạo order]
[Hình 5.10. Giao diện chọn size và tùy chọn món]
```

### 5.3.7. Giao Diện Thanh Toán

Giao diện thanh toán hiển thị các order đang mở, chi tiết hóa đơn, phương thức thanh toán và nút xác nhận thanh toán.

**Gợi ý ảnh cần chụp:**

- Tạo trước ít nhất một order.
- Mở trang: `Thanh toán`.
- Chụp danh sách order chờ thanh toán và chi tiết hóa đơn.
- Chụp phần chọn phương thức thanh toán.

Vị trí chèn ảnh:

```text
[Hình 5.11. Giao diện thanh toán order]
```

### 5.3.8. Giao Diện Quản Lý Nhân Viên

Giao diện quản lý nhân viên cho phép admin quản lý tài khoản, vai trò và trạng thái hoạt động.

**Gợi ý ảnh cần chụp:**

- Đăng nhập bằng `admin1`.
- Mở trang: `Nhân viên`.
- Chụp bảng danh sách nhân viên/admin.
- Chụp form thêm hoặc sửa nhân viên nếu cần.

Vị trí chèn ảnh:

```text
[Hình 5.12. Giao diện quản lý nhân viên]
```

### 5.3.9. Giao Diện Quản Lý Kho

Giao diện quản lý kho cho phép admin theo dõi nguyên liệu, tồn kho, cảnh báo hết hàng/sắp hết và lịch sử giao dịch kho.

**Gợi ý ảnh cần chụp:**

- Đăng nhập bằng `admin1`.
- Mở trang: `Kho`.
- Chụp các thẻ thống kê và danh sách nguyên liệu.
- Lọc `Sắp hết` hoặc `Hết hàng` rồi chụp để minh họa cảnh báo.
- Chụp form nhập kho hoặc điều chỉnh kho.

Vị trí chèn ảnh:

```text
[Hình 5.13. Giao diện quản lý kho nguyên liệu]
[Hình 5.14. Giao diện nhập kho hoặc điều chỉnh kho]
```

### 5.3.10. Giao Diện Phân Quyền

Hệ thống có phân quyền giữa admin và nhân viên. Admin xem được đầy đủ menu chức năng, còn nhân viên chỉ thấy các chức năng phục vụ vận hành.

**Gợi ý ảnh cần chụp:**

- Đăng nhập bằng `admin1`, chụp sidebar đầy đủ chức năng.
- Đăng xuất, đăng nhập bằng `staff1`, chụp sidebar chỉ còn `Bàn`, `Order`, `Thanh toán`.
- Thử truy cập một trang không có quyền, ví dụ `/dashboard` bằng tài khoản nhân viên, chụp trang thông báo không có quyền.

Vị trí chèn ảnh:

```text
[Hình 5.15. Menu chức năng của tài khoản admin]
[Hình 5.16. Menu chức năng của tài khoản nhân viên]
[Hình 5.17. Giao diện thông báo không có quyền truy cập]
```

## 5.4. Nhận Xét Kết Quả Minh Họa

Chương trình minh họa đã đáp ứng được các chức năng chính của hệ thống quản lý quán cafe, bao gồm đăng nhập, phân quyền, quản lý bàn, quản lý món, tạo order, thanh toán, quản lý nhân viên, quản lý kho và dashboard doanh thu. Dữ liệu của các chức năng chính được lưu trong MySQL thông qua Prisma ORM, giúp hệ thống có khả năng lưu trữ và truy xuất dữ liệu ổn định.

Giao diện được thiết kế theo hướng rõ ràng, dễ thao tác, phù hợp với quy trình vận hành thực tế của quán cafe. Việc chia chức năng theo từng trang và phân quyền theo vai trò giúp người dùng dễ sử dụng và hạn chế truy cập sai chức năng.
