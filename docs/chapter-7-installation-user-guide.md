# CHƯƠNG 7. HƯỚNG DẪN CÀI ĐẶT VÀ SỬ DỤNG

Chương này trình bày hướng dẫn cài đặt, cấu hình và sử dụng phần mềm quản lý quán cafe. Do đây là một dự án web gồm frontend, backend và database, mã nguồn có thể được chia sẻ thông qua GitHub. Người dùng nhận link GitHub, tải mã nguồn về máy, cài đặt thư viện, cấu hình database MySQL và chạy chương trình ở môi trường local.

## 7.1. Hướng Dẫn Cài Đặt

Hệ thống quản lý quán cafe được xây dựng theo mô hình frontend - backend - database. GitHub được sử dụng để lưu trữ và chia sẻ mã nguồn của dự án. Người dùng không chạy trực tiếp chương trình trên GitHub, mà cần clone mã nguồn về máy cá nhân, sau đó cài đặt môi trường và chạy project local.

Quy trình cài đặt tổng quát:

```mermaid
flowchart LR
    Github[Nhận link GitHub]
    Clone[Clone project về máy]
    Install[Cài dependencies]
    Env[Cấu hình .env]
    Database[Tạo database MySQL]
    Prisma[Chạy Prisma migration]
    Seed[Seed dữ liệu mẫu]
    Run[Chạy chương trình]

    Github --> Clone --> Install --> Env --> Database --> Prisma --> Seed --> Run
```

Các bước chính:

1. Nhận link GitHub chứa mã nguồn project.
2. Clone project về máy cá nhân.
3. Cài đặt dependencies bằng `npm install`.
4. Cấu hình kết nối MySQL trong file `.env`.
5. Tạo database trong MySQL.
6. Chạy Prisma migration để tạo bảng.
7. Chạy seed để tạo dữ liệu mẫu.
8. Chạy backend và frontend.

Lưu ý: Link GitHub chỉ dùng để tải mã nguồn. Nếu muốn người dùng chỉ cần mở một đường link là sử dụng được ngay, cần triển khai frontend, backend và database lên các dịch vụ hosting riêng. Trong phạm vi chương trình minh họa, hệ thống được hướng dẫn chạy local sau khi clone mã nguồn từ GitHub.

## 7.2. Đối Tượng, Phạm Vi Sử Dụng

### 7.2.1. Đối Tượng Sử Dụng

Hệ thống có hai nhóm người dùng chính:

| Đối tượng | Mô tả |
| --- | --- |
| Quản trị viên | Người quản lý hệ thống, có quyền sử dụng toàn bộ chức năng. |
| Nhân viên | Người vận hành bán hàng hằng ngày, có quyền quản lý bàn, tạo order và thanh toán. |

### 7.2.2. Phạm Vi Sử Dụng

Phần mềm phục vụ cho hoạt động quản lý cơ bản của một quán cafe, bao gồm:

- Quản lý tài khoản đăng nhập.
- Quản lý bàn.
- Quản lý món và menu.
- Tạo order cho khách.
- Thanh toán và lưu hóa đơn.
- Quản lý nhân viên.
- Quản lý kho nguyên liệu.
- Thống kê doanh thu.

### 7.2.3. Phân Quyền Sử Dụng

| Chức năng | Admin | Nhân viên |
| --- | --- | --- |
| Đăng nhập | Có | Có |
| Dashboard doanh thu | Có | Không |
| Quản lý bàn | Có | Có |
| Quản lý món | Có | Không |
| Tạo order | Có | Có |
| Thanh toán | Có | Có |
| Quản lý nhân viên | Có | Không |
| Quản lý kho | Có | Không |

## 7.3. Xác Định Các Yêu Cầu Cài Đặt

### 7.3.1. Yêu Cầu Phần Cứng

| Thành phần | Yêu cầu đề xuất |
| --- | --- |
| CPU | Tối thiểu 2 nhân xử lý |
| RAM | Tối thiểu 4 GB, khuyến nghị 8 GB |
| Ổ cứng | Tối thiểu 1 GB dung lượng trống cho mã nguồn, thư viện và database |
| Mạng | Cần kết nối nội bộ nếu frontend và backend chạy trên các máy khác nhau |

### 7.3.2. Yêu Cầu Phần Mềm

| Phần mềm | Mục đích |
| --- | --- |
| Node.js | Chạy frontend, backend và npm scripts |
| npm | Cài đặt thư viện và chạy lệnh project |
| MySQL | Lưu trữ dữ liệu hệ thống |
| Visual Studio Code | Môi trường chỉnh sửa mã nguồn |
| Trình duyệt web | Truy cập giao diện chương trình |

### 7.3.3. Yêu Cầu Database

Database sử dụng trong project:

| Thông tin | Giá trị minh họa |
| --- | --- |
| Hệ quản trị CSDL | MySQL |
| Tên database | `nmcnpm` |
| Host | `localhost` |
| Port | `3306` |
| User | `root` |

Ghi chú: Khi đưa báo cáo cho người khác xem hoặc nộp công khai, không nên ghi mật khẩu MySQL thật. Có thể thay bằng dạng minh họa như `your_password`.

### 7.3.4. Cấu Trúc Thư Mục Project

```text
NMCNPM/
├── backend/
│   ├── prisma/
│   └── src/
├── frontend/
│   └── src/
├── docs/
├── package.json
└── README.md
```

| Thư mục | Vai trò |
| --- | --- |
| `backend` | Chứa mã nguồn backend Express, Prisma schema, migration và seed. |
| `frontend` | Chứa mã nguồn giao diện React + Vite. |
| `docs` | Chứa tài liệu phân tích, thiết kế, kiểm thử và hướng dẫn. |
| `package.json` | Khai báo workspace và các lệnh chạy project. |

## 7.4. Hướng Dẫn Chi Tiết Các Bước Cài Đặt

### Bước 1. Tải Mã Nguồn Từ GitHub

Người dùng nhận link GitHub của dự án, sau đó clone mã nguồn về máy bằng lệnh:

```bash
git clone https://github.com/ten-tai-khoan/ten-du-an.git
```

Sau khi clone xong, di chuyển vào thư mục project:

```bash
cd ten-du-an
```

Ghi chú: Trong báo cáo có thể thay `https://github.com/ten-tai-khoan/ten-du-an.git` bằng link GitHub thật của dự án sau khi upload mã nguồn.

### Bước 2. Cài Đặt Dependencies

Tại thư mục gốc vừa clone từ GitHub, chạy lệnh:

```bash
npm install
```

Lệnh này sẽ cài thư viện cho cả frontend và backend thông qua npm workspaces.

### Bước 3. Tạo Database MySQL

Mở MySQL và tạo database:

```sql
CREATE DATABASE nmcnpm CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Nếu database `nmcnpm` đã tồn tại thì không cần tạo lại.

### Bước 4. Cấu Hình File `.env`

Trong thư mục `backend`, tạo file `.env` dựa theo file `.env.example`.

Ví dụ cấu hình:

```env
DATABASE_URL="mysql://root:your_password@localhost:3306/nmcnpm"
JWT_SECRET="local-dev-secret-please-change"
PORT=4000
FRONTEND_ORIGIN="http://localhost:5173"
```

Ý nghĩa:

| Biến môi trường | Ý nghĩa |
| --- | --- |
| `DATABASE_URL` | Chuỗi kết nối đến MySQL. |
| `JWT_SECRET` | Chuỗi bí mật dùng để tạo token đăng nhập. |
| `PORT` | Cổng chạy backend. |
| `FRONTEND_ORIGIN` | Địa chỉ frontend được phép gọi API. |

Ghi chú: Trên máy của anh, mật khẩu MySQL có thể thay vào vị trí `your_password`.

### Bước 5. Generate Prisma Client

Chạy lệnh:

```bash
npm run prisma:generate --workspace backend
```

Lệnh này tạo Prisma Client để backend có thể thao tác với database.

### Bước 6. Chạy Prisma Migration

Chạy lệnh:

```bash
npm run prisma:migrate --workspace backend
```

Lệnh này tạo các bảng trong MySQL theo schema Prisma.

### Bước 7. Seed Dữ Liệu Mẫu

Chạy lệnh:

```bash
npm run prisma:seed --workspace backend
```

Dữ liệu mẫu gồm:

- Tài khoản admin và nhân viên.
- Danh mục món.
- Một số món mẫu.
- Bàn mẫu.
- Nguyên liệu và dữ liệu liên quan nếu có trong seed.

Tài khoản mẫu:

| Tài khoản | Mật khẩu | Vai trò |
| --- | --- | --- |
| `admin1` | `123456` | Admin |
| `staff1` | `123456` | Nhân viên |
| `staff2` | `123456` | Nhân viên |

### Bước 8. Chạy Backend

Chạy backend bằng lệnh:

```bash
npm run dev --workspace backend
```

Nếu chạy thành công, backend hoạt động tại:

```text
http://localhost:4000
```

### Bước 9. Chạy Frontend

Mở terminal khác và chạy:

```bash
npm run dev --workspace frontend
```

Frontend thường chạy tại:

```text
http://localhost:5173
```

Sau đó mở trình duyệt và truy cập địa chỉ frontend để sử dụng chương trình.

### Bước 10. Chạy Đồng Thời Frontend Và Backend

Nếu muốn chạy cả frontend và backend bằng một lệnh từ thư mục gốc:

```bash
npm run dev
```

Lệnh này sử dụng `concurrently` để chạy cả hai phần cùng lúc.

### Một Số Lỗi Thường Gặp Khi Cài Đặt

| Lỗi | Nguyên nhân thường gặp | Cách xử lý |
| --- | --- | --- |
| `Backend chưa chạy hoặc không kết nối được cổng 4000` | Backend chưa được chạy hoặc sai port | Chạy `npm run dev --workspace backend`, kiểm tra `PORT=4000`. |
| `Access denied for user root` | Sai tài khoản hoặc mật khẩu MySQL | Kiểm tra lại `DATABASE_URL` trong `backend/.env`. |
| `Database does not exist` | Chưa tạo database | Tạo database `nmcnpm` trong MySQL. |
| `EPERM query_engine-windows.dll.node` | Prisma Client bị khóa bởi tiến trình Node/VS Code trên Windows | Tắt backend/frontend, đóng VS Code nếu cần, sau đó chạy lại Prisma generate. |
| Frontend mở được nhưng không có dữ liệu | Backend chưa chạy hoặc API lỗi | Kiểm tra terminal backend và kết nối database. |

## 7.5. Hướng Dẫn Sử Dụng Phần Mềm

### 7.5.1. Đăng Nhập

Các bước sử dụng:

1. Mở trình duyệt và truy cập `http://localhost:5173`.
2. Nhập tài khoản và mật khẩu.
3. Bấm nút đăng nhập.
4. Hệ thống chuyển đến trang phù hợp theo vai trò.

Kết quả:

- Admin được chuyển đến Dashboard doanh thu.
- Nhân viên được chuyển đến trang Bàn.

### 7.5.2. Sử Dụng Chức Năng Quản Lý Bàn

Admin có thể:

- Xem danh sách bàn.
- Thêm bàn mới.
- Sửa thông tin bàn.
- Xóa hoặc ẩn bàn không còn sử dụng.
- Lọc bàn theo trạng thái.

Nhân viên có thể:

- Xem trạng thái bàn.
- Nhận biết bàn trống hoặc bàn đang phục vụ để tạo order.

Trạng thái bàn:

| Trạng thái | Ý nghĩa |
| --- | --- |
| Trống | Bàn chưa có khách hoặc chưa có order mở. |
| Đang phục vụ | Bàn đang có order chưa thanh toán. |
| Đã đặt | Bàn đã được đặt trước. |

### 7.5.3. Sử Dụng Chức Năng Quản Lý Món

Chức năng này dành cho Admin.

Các thao tác chính:

1. Mở trang `Món`.
2. Xem danh sách món hiện có.
3. Tìm kiếm hoặc lọc món theo danh mục.
4. Bấm `Thêm món` để tạo món mới.
5. Nhập thông tin món gồm tên, danh mục, giá, ảnh, mô tả.
6. Cấu hình kích cỡ và giá cộng thêm.
7. Cấu hình tùy chọn như đường, đá, sữa, topping.
8. Cấu hình công thức nguyên liệu.
9. Bấm lưu để ghi dữ liệu vào hệ thống.

Khi cần sửa món, chọn món trong danh sách và bấm sửa. Khi cần ngừng bán hoặc xóa món, sử dụng thao tác xóa/ngừng bán trên giao diện.

### 7.5.4. Sử Dụng Chức Năng Tạo Order

Chức năng này dành cho Admin và Nhân viên.

Các bước tạo order:

1. Mở trang `Order`.
2. Chọn bàn.
3. Chọn danh mục món nếu cần lọc.
4. Bấm chọn món.
5. Chọn kích cỡ và tùy chọn của món.
6. Thêm món vào giỏ order.
7. Kiểm tra giỏ order và tổng tiền.
8. Bấm `Tạo order`.

Nếu bàn đã có order đang mở, hệ thống sẽ cho phép gọi thêm món vào order hiện tại thay vì tạo order mới.

Lưu ý:

- Nếu nguyên liệu không đủ, hệ thống sẽ báo lỗi hoặc không cho tăng số lượng.
- Sau khi tạo order, bàn chuyển sang trạng thái đang phục vụ.

### 7.5.5. Sử Dụng Chức Năng Thanh Toán

Chức năng này dành cho Admin và Nhân viên.

Các bước thanh toán:

1. Mở trang `Thanh toán`.
2. Chọn order đang chờ thanh toán.
3. Kiểm tra danh sách món và tổng tiền.
4. Nếu cần, giảm số lượng hoặc xóa món khỏi order.
5. Chọn phương thức thanh toán.
6. Bấm xác nhận thanh toán.

Kết quả:

- Hóa đơn được lưu vào database.
- Order chuyển sang trạng thái đã thanh toán.
- Bàn được trả về trạng thái trống.
- Doanh thu được ghi nhận cho Dashboard.

### 7.5.6. Sử Dụng Chức Năng Quản Lý Nhân Viên

Chức năng này dành cho Admin.

Các thao tác chính:

- Xem danh sách tài khoản.
- Thêm nhân viên mới.
- Sửa thông tin nhân viên.
- Khóa hoặc mở khóa tài khoản.
- Thay đổi vai trò nếu hợp lệ.

Quy tắc:

- Admin chủ không thể bị xóa hoặc hạ quyền.
- Admin không được tự xóa, tự khóa hoặc tự hạ quyền chính mình.
- Admin phụ có thể bị hạ quyền xuống nhân viên nếu cần.

### 7.5.7. Sử Dụng Chức Năng Quản Lý Kho

Chức năng này dành cho Admin.

Các thao tác chính:

1. Mở trang `Kho`.
2. Xem danh sách nguyên liệu.
3. Tìm kiếm nguyên liệu theo tên.
4. Lọc nguyên liệu theo trạng thái: tất cả, ổn định, sắp hết, hết hàng.
5. Thêm nguyên liệu mới.
6. Sửa thông tin nguyên liệu.
7. Nhập kho hoặc điều chỉnh tồn kho.
8. Xem lịch sử giao dịch kho.

Ý nghĩa trạng thái kho:

| Trạng thái | Ý nghĩa |
| --- | --- |
| Ổn định | Tồn kho lớn hơn mức cảnh báo. |
| Sắp hết | Tồn kho thấp hơn hoặc bằng mức cảnh báo. |
| Hết hàng | Tồn kho bằng 0. |

### 7.5.8. Sử Dụng Dashboard Doanh Thu

Chức năng này dành cho Admin.

Các thao tác chính:

1. Mở trang `Dashboard doanh thu`.
2. Chọn bộ lọc thời gian: hôm nay, 7 ngày gần nhất, tháng này hoặc từ ngày đến ngày.
3. Xem các thẻ thống kê tổng quan.
4. Xem biểu đồ doanh thu theo ngày.
5. Xem top sản phẩm bán chạy.
6. Xem danh sách đơn hàng gần đây và hiệu suất nhân viên.

Dashboard chỉ tính doanh thu từ các order đã thanh toán.

### 7.5.9. Đăng Xuất

Để đăng xuất:

1. Bấm biểu tượng đăng xuất ở góc trên bên phải.
2. Hệ thống xóa token đăng nhập.
3. Người dùng được đưa về trang đăng nhập.

## 7.6. Kết Luận

Quy trình cài đặt và sử dụng hệ thống tương đối đơn giản, phù hợp với môi trường học tập và minh họa môn học. Người dùng chỉ cần chuẩn bị Node.js, MySQL, cấu hình file `.env`, chạy Prisma migration, seed dữ liệu và khởi động frontend/backend là có thể sử dụng chương trình.

Phần mềm đã cung cấp đầy đủ các chức năng quản lý cơ bản cho quán cafe và có thể tiếp tục mở rộng trong tương lai như quản lý ca làm, in hóa đơn, báo cáo nâng cao hoặc phân quyền chi tiết hơn.
