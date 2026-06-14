# Business Process Flow / Activity Diagram

Tài liệu này mô tả luồng nghiệp vụ chính của website quản lý quán cafe.

## 1. Business Process Flow Tổng Quan

```mermaid
flowchart TD
  start([Bắt đầu])
  login[Người dùng đăng nhập]
  auth{Đăng nhập hợp lệ?}
  role{Vai trò người dùng}

  admin[Admin quản trị hệ thống]
  staff[Nhân viên vận hành]

  manageStaff[Quản lý nhân viên]
  manageTables[Quản lý bàn]
  manageMenu[Quản lý menu/món]
  manageInventory[Quản lý kho nguyên liệu]
  viewDashboard[Xem dashboard doanh thu]

  operateTables[Xem và chọn bàn]
  createOrder[Tạo order / gọi thêm món]
  checkStock[Kiểm tra tồn kho theo công thức món]
  payment[Thanh toán]

  end([Kết thúc])

  start --> login --> auth
  auth -->|Không| login
  auth -->|Có| role

  role -->|Admin| admin
  admin --> manageStaff
  admin --> manageTables
  admin --> manageMenu
  admin --> manageInventory
  admin --> viewDashboard
  manageStaff --> end
  manageTables --> end
  manageMenu --> end
  manageInventory --> end
  viewDashboard --> end

  role -->|Nhân viên| staff
  staff --> operateTables --> createOrder --> checkStock --> payment --> end
```

## 2. Activity Diagram: Tạo Order Và Gọi Thêm Món

```mermaid
flowchart TD
  start([Bắt đầu])
  staffLogin[Nhân viên đăng nhập]
  chooseTable[Chọn bàn]
  tableExists{Bàn có tồn tại và đang hoạt động?}
  openOrder{Bàn đã có order mở?}

  chooseProduct[Chọn món]
  chooseSize[Chọn kích cỡ]
  chooseOptions[Chọn thuộc tính/topping]
  addCart[Thêm món vào giỏ]
  moreItems{Thêm món khác?}

  submit[Nhân viên gửi order]
  checkStock{Nguyên liệu có đủ?}
  saveOrder[Lưu order và order_items]
  addToOrder[Gọi thêm món vào order đang mở]
  consumeStock[Trừ kho nguyên liệu]
  updateTable[Chuyển bàn sang đang phục vụ]
  waitPayment[Order chờ thanh toán]

  errorTable[Thông báo bàn không hợp lệ]
  errorStock[Thông báo món hết hoặc không đủ nguyên liệu]
  end([Kết thúc])

  start --> staffLogin --> chooseTable --> tableExists
  tableExists -->|Không| errorTable --> chooseTable
  tableExists -->|Có| openOrder

  openOrder -->|Không| chooseProduct
  openOrder -->|Có| chooseProduct

  chooseProduct --> chooseSize --> chooseOptions --> addCart --> moreItems
  moreItems -->|Có| chooseProduct
  moreItems -->|Không| submit --> checkStock

  checkStock -->|Không đủ| errorStock --> chooseProduct
  checkStock -->|Đủ| openOrder
  openOrder -->|Không| saveOrder
  openOrder -->|Có| addToOrder
  saveOrder --> consumeStock --> updateTable --> waitPayment --> end
  addToOrder --> consumeStock --> updateTable --> waitPayment --> end
```

## 3. Activity Diagram: Thanh Toán Order

```mermaid
flowchart TD
  start([Bắt đầu])
  cashierLogin[Nhân viên/Admin đăng nhập]
  viewOpenOrders[Xem danh sách order chờ thanh toán]
  selectOrder[Chọn order cần thanh toán]
  reviewInvoice[Kiểm tra hóa đơn]
  chooseMethod[Chọn phương thức thanh toán]
  confirm{Xác nhận thanh toán?}

  savePayment[Lưu bản ghi payment]
  updateOrderPaid[Chuyển order sang đã thanh toán]
  updateTableEmpty[Chuyển bàn về trống]
  updateReport[Cập nhật dữ liệu doanh thu]
  end([Kết thúc])

  start --> cashierLogin --> viewOpenOrders --> selectOrder --> reviewInvoice --> chooseMethod --> confirm
  confirm -->|Không| viewOpenOrders
  confirm -->|Có| savePayment --> updateOrderPaid --> updateTableEmpty --> updateReport --> end
```

## 4. Activity Diagram: Sửa, Xóa Món Trong Order Hoặc Hủy Order

```mermaid
flowchart TD
  start([Bắt đầu])
  openOrder[Order đang mở]
  action{Thao tác cần xử lý}

  decreaseItem[Giảm số lượng món]
  removeItem[Xóa món khỏi order]
  cancelOrder[Hủy toàn bộ order]

  restorePartial[Hoàn kho phần nguyên liệu tương ứng]
  restoreAll[Hoàn toàn bộ nguyên liệu đã trừ]
  updateTotal[Cập nhật tổng tiền order]
  emptyOrder{Order còn món không?}
  markCancel[Chuyển order sang đã hủy]
  tableEmpty[Chuyển bàn về trống]
  continueOrder[Tiếp tục phục vụ order]
  end([Kết thúc])

  start --> openOrder --> action
  action -->|Giảm món| decreaseItem --> restorePartial --> updateTotal --> continueOrder --> end
  action -->|Xóa món| removeItem --> restorePartial --> updateTotal --> emptyOrder
  action -->|Hủy order| cancelOrder --> restoreAll --> markCancel --> tableEmpty --> end

  emptyOrder -->|Còn món| continueOrder --> end
  emptyOrder -->|Không còn món| markCancel --> tableEmpty --> end
```

## 5. Activity Diagram: Admin Quản Lý Menu Và Kho

```mermaid
flowchart TD
  start([Bắt đầu])
  adminLogin[Admin đăng nhập]
  chooseModule{Chọn module}

  menu[Quản lý menu]
  inventory[Quản lý kho]

  addProduct[Thêm món]
  editProduct[Sửa món]
  deleteProduct[Xóa hoặc ngừng bán món]
  configSize[Cấu hình kích cỡ]
  configOptions[Cấu hình thuộc tính/topping]
  configRecipe[Cấu hình công thức nguyên liệu]

  addIngredient[Thêm nguyên liệu]
  editIngredient[Sửa nguyên liệu]
  importStock[Nhập kho]
  adjustStock[Điều chỉnh tồn kho]
  viewStockHistory[Xem lịch sử kho]

  end([Kết thúc])

  start --> adminLogin --> chooseModule

  chooseModule -->|Menu| menu
  menu --> addProduct --> configSize --> configOptions --> configRecipe --> end
  menu --> editProduct --> configSize --> configOptions --> configRecipe --> end
  menu --> deleteProduct --> end

  chooseModule -->|Kho| inventory
  inventory --> addIngredient --> end
  inventory --> editIngredient --> end
  inventory --> importStock --> viewStockHistory --> end
  inventory --> adjustStock --> viewStockHistory --> end
```

## 6. Activity Diagram: Quản Lý Nhân Viên Và Phân Quyền

```mermaid
flowchart TD
  start([Bắt đầu])
  adminLogin[Admin đăng nhập]
  staffPage[Mở trang quản lý nhân viên]
  action{Chọn thao tác}

  createStaff[Thêm tài khoản nhân viên]
  editStaff[Sửa thông tin tài khoản]
  lockStaff[Khóa hoặc mở tài khoản]
  changeRole[Thay đổi vai trò]
  deleteStaff[Xóa tài khoản]

  validate{Có vi phạm quy tắc bảo vệ admin?}
  reject[Không cho phép thao tác]
  save[ Lưu thay đổi ]
  end([Kết thúc])

  start --> adminLogin --> staffPage --> action
  action --> createStaff --> save --> end
  action --> editStaff --> validate
  action --> lockStaff --> validate
  action --> changeRole --> validate
  action --> deleteStaff --> validate

  validate -->|Có| reject --> staffPage
  validate -->|Không| save --> end
```

## 7. Quy Tắc Nghiệp Vụ Chính

- Admin quản lý nhân viên, bàn, menu, kho và dashboard.
- Nhân viên chủ yếu tạo order, gọi thêm món và thanh toán.
- Món phải có công thức nguyên liệu nếu muốn kiểm soát tồn kho chính xác.
- Khi tạo order hoặc gọi thêm món, hệ thống kiểm tra tồn kho trước khi lưu.
- Nếu đủ nguyên liệu, hệ thống lưu order và trừ kho.
- Nếu không đủ nguyên liệu, hệ thống báo lỗi và không cho order món đó.
- Khi thanh toán, order chuyển sang đã thanh toán và bàn trở về trống.
- Khi hủy order hoặc xóa/giảm món, hệ thống hoàn lại nguyên liệu tương ứng.
- Bàn hoặc món đã phát sinh dữ liệu vận hành nên được ẩn/ngừng bán thay vì xóa cứng.
- Tài khoản admin chủ hệ thống không được xóa, khóa hoặc hạ quyền.

## 8. Dữ Liệu Được Ghi Nhận

- `users`: tài khoản admin/nhân viên.
- `tables`: bàn và trạng thái bàn.
- `categories`: danh mục món.
- `products`: món trong menu.
- `product_sizes`: kích cỡ món.
- `product_option_groups`: nhóm tùy chọn món.
- `product_option_choices`: lựa chọn trong từng nhóm tùy chọn.
- `product_recipes`: công thức nguyên liệu của món.
- `ingredients`: nguyên liệu kho.
- `stock_transactions`: lịch sử nhập, điều chỉnh, trừ và hoàn kho.
- `orders`: order của bàn.
- `order_items`: chi tiết món trong order.
- `payments`: thông tin thanh toán.
