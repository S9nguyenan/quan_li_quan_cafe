# 4. Xây Dựng Biểu Đồ Thực Thể Liên Kết (ERD)

Biểu đồ thực thể liên kết (ERD) mô tả cấu trúc dữ liệu và mối quan hệ giữa các bảng chính trong cơ sở dữ liệu `nmcnpm` của hệ thống quản lý quán cafe.

## 4.1. Biểu Đồ ERD

```mermaid
erDiagram
  USERS {
    int id PK
    string full_name
    string username UK
    string email UK
    string password_hash
    enum role
    boolean is_active
    boolean is_system_owner
    datetime created_at
    datetime updated_at
  }

  TABLES {
    int id PK
    string name UK
    int seats
    string room
    enum status
    boolean is_active
    datetime created_at
    datetime updated_at
  }

  CATEGORIES {
    int id PK
    string name UK
    datetime created_at
    datetime updated_at
  }

  PRODUCTS {
    int id PK
    string name UK
    string description
    decimal price
    text image_url
    boolean is_active
    int category_id FK
    datetime created_at
    datetime updated_at
  }

  PRODUCT_SIZES {
    int id PK
    int product_id FK
    string label
    decimal price_add
    int sort_order
    datetime created_at
    datetime updated_at
  }

  PRODUCT_OPTION_GROUPS {
    int id PK
    int product_id FK
    string name
    int sort_order
    datetime created_at
    datetime updated_at
  }

  PRODUCT_OPTION_CHOICES {
    int id PK
    int group_id FK
    string name
    decimal price_add
    int sort_order
    datetime created_at
    datetime updated_at
  }

  PRODUCT_RECIPES {
    int id PK
    int product_id FK
    int ingredient_id FK
    decimal quantity
    datetime created_at
    datetime updated_at
  }

  INGREDIENTS {
    int id PK
    string name UK
    string unit
    decimal stock
    decimal min_stock
    boolean is_active
    datetime created_at
    datetime updated_at
  }

  STOCK_TRANSACTIONS {
    int id PK
    int ingredient_id FK
    int user_id FK
    enum type
    decimal quantity
    decimal before_stock
    decimal after_stock
    string note
    datetime created_at
  }

  ORDERS {
    int id PK
    int table_id FK
    int user_id FK
    enum status
    decimal total_price
    string note
    datetime created_at
    datetime updated_at
  }

  ORDER_ITEMS {
    int id PK
    int order_id FK
    int product_id FK
    int quantity
    string size_label
    json selected_options
    decimal unit_price
    decimal line_total
    datetime created_at
    datetime updated_at
  }

  PAYMENTS {
    int id PK
    int order_id FK
    int cashier_id FK
    decimal amount
    enum method
    datetime paid_at
    datetime created_at
    datetime updated_at
  }

  USERS ||--o{ ORDERS : creates
  USERS ||--o{ PAYMENTS : handles
  USERS ||--o{ STOCK_TRANSACTIONS : performs

  TABLES ||--o{ ORDERS : has

  CATEGORIES ||--o{ PRODUCTS : contains

  PRODUCTS ||--o{ PRODUCT_SIZES : has
  PRODUCTS ||--o{ PRODUCT_OPTION_GROUPS : has
  PRODUCT_OPTION_GROUPS ||--|{ PRODUCT_OPTION_CHOICES : contains

  PRODUCTS ||--o{ PRODUCT_RECIPES : has
  INGREDIENTS ||--o{ PRODUCT_RECIPES : used_in

  INGREDIENTS ||--o{ STOCK_TRANSACTIONS : records

  ORDERS ||--|{ ORDER_ITEMS : includes
  PRODUCTS ||--o{ ORDER_ITEMS : ordered_as

  ORDERS ||--o| PAYMENTS : paid_by
```

## 4.2. Mô Tả Các Bảng Chính

## 4.2. ERD Theo Nhóm Chức Năng

Ngoài ERD tổng quan, hệ thống có thể được tách thành các ERD nhỏ theo từng nhóm chức năng để dễ phân tích và trình bày trong báo cáo.

### 4.2.1. ERD Nhóm Tài Khoản Và Phân Quyền

```mermaid
erDiagram
  users {
    int id PK
    string full_name
    string username UK
    string email UK
    string password_hash
    enum role
    boolean is_active
    boolean is_system_owner
  }

  orders {
    int id PK
    int user_id FK
    int table_id FK
    enum status
    decimal total_price
    datetime created_at
  }

  payments {
    int id PK
    int order_id FK
    int cashier_id FK
    decimal amount
    enum method
    datetime paid_at
  }

  stock_transactions {
    int id PK
    int ingredient_id FK
    int user_id FK
    enum type
    decimal quantity
    datetime created_at
  }

  users ||--o{ orders : creates
  users ||--o{ payments : handles
  users ||--o{ stock_transactions : performs
```

Nhóm này thể hiện vai trò của người dùng trong hệ thống. Một người dùng có thể tạo nhiều order, xử lý nhiều payment và thực hiện nhiều giao dịch kho.

### 4.2.2. ERD Nhóm Quản Lý Menu/Món

```mermaid
erDiagram
  categories {
    int id PK
    string name UK
  }

  products {
    int id PK
    string name UK
    string description
    decimal price
    text image_url
    boolean is_active
    int category_id FK
  }

  product_sizes {
    int id PK
    int product_id FK
    string label
    decimal price_add
    int sort_order
  }

  product_option_groups {
    int id PK
    int product_id FK
    string name
    int sort_order
  }

  product_option_choices {
    int id PK
    int group_id FK
    string name
    decimal price_add
    int sort_order
  }

  categories ||--o{ products : contains
  products ||--o{ product_sizes : has
  products ||--o{ product_option_groups : has
  product_option_groups ||--|{ product_option_choices : contains
```

Nhóm này mô tả cấu trúc menu. Một món thuộc một danh mục, có thể có nhiều kích cỡ và nhiều nhóm tùy chọn. Mỗi nhóm tùy chọn gồm nhiều lựa chọn cụ thể.

### 4.2.3. ERD Nhóm Order Và Thanh Toán

```mermaid
erDiagram
  users {
    int id PK
    string full_name
    string username UK
    enum role
  }

  tables {
    int id PK
    string name UK
    int seats
    string room
    enum status
  }

  products {
    int id PK
    string name UK
    decimal price
    boolean is_active
  }

  orders {
    int id PK
    int table_id FK
    int user_id FK
    enum status
    decimal total_price
    datetime created_at
  }

  order_items {
    int id PK
    int order_id FK
    int product_id FK
    int quantity
    string size_label
    json selected_options
    decimal unit_price
    decimal line_total
  }

  payments {
    int id PK
    int order_id FK
    int cashier_id FK
    decimal amount
    enum method
    datetime paid_at
  }

  users ||--o{ orders : creates
  users ||--o{ payments : handles
  tables ||--o{ orders : has
  orders ||--|{ order_items : includes
  products ||--o{ order_items : ordered_as
  orders ||--o| payments : paid_by
```

Nhóm này mô tả nghiệp vụ bán hàng. Nhân viên tạo order cho bàn, order gồm nhiều món và sau khi khách thanh toán sẽ phát sinh bản ghi payment.

### 4.2.4. ERD Nhóm Kho Và Công Thức Món

```mermaid
erDiagram
  users {
    int id PK
    string full_name
    string username UK
    enum role
  }

  products {
    int id PK
    string name UK
    decimal price
    boolean is_active
  }

  ingredients {
    int id PK
    string name UK
    string unit
    decimal stock
    decimal min_stock
    boolean is_active
  }

  product_recipes {
    int id PK
    int product_id FK
    int ingredient_id FK
    decimal quantity
  }

  stock_transactions {
    int id PK
    int ingredient_id FK
    int user_id FK
    enum type
    decimal quantity
    decimal before_stock
    decimal after_stock
    string note
    datetime created_at
  }

  products ||--o{ product_recipes : has
  ingredients ||--o{ product_recipes : used_in
  ingredients ||--o{ stock_transactions : records
  users ||--o{ stock_transactions : performs
```

Nhóm này mô tả phần kho. Một món có thể có nhiều nguyên liệu trong công thức. Mỗi nguyên liệu có thể được dùng trong nhiều món và có nhiều giao dịch kho như nhập kho, điều chỉnh, trừ kho hoặc hoàn kho.

## 4.3. Mô Tả Các Bảng Chính

| STT | Bảng | Mô tả |
| --- | --- | --- |
| 1 | `users` | Lưu thông tin tài khoản Admin và Nhân viên. |
| 2 | `tables` | Lưu thông tin bàn trong quán, gồm tên bàn, số ghế, khu vực và trạng thái. |
| 3 | `categories` | Lưu danh mục món như Cà phê, Trà, Bánh, Nước ép. |
| 4 | `products` | Lưu thông tin món trong menu. |
| 5 | `product_sizes` | Lưu các kích cỡ của món và giá cộng thêm. |
| 6 | `product_option_groups` | Lưu nhóm tùy chọn của món, ví dụ Đường, Đá, Sữa, Topping. |
| 7 | `product_option_choices` | Lưu các lựa chọn cụ thể trong từng nhóm tùy chọn. |
| 8 | `product_recipes` | Lưu công thức nguyên liệu cần dùng để tạo ra một món. |
| 9 | `ingredients` | Lưu thông tin nguyên liệu kho. |
| 10 | `stock_transactions` | Lưu lịch sử nhập kho, điều chỉnh kho, trừ kho và hoàn kho. |
| 11 | `orders` | Lưu order của từng bàn. |
| 12 | `order_items` | Lưu chi tiết các món trong order. |
| 13 | `payments` | Lưu thông tin thanh toán của order. |

## 4.4. Mô Tả Quan Hệ Chính

| Quan hệ | Kiểu quan hệ | Mô tả |
| --- | --- | --- |
| `users` - `orders` | 1-n | Một người dùng có thể tạo nhiều order. |
| `users` - `payments` | 1-n | Một người dùng có thể xử lý nhiều lần thanh toán. |
| `users` - `stock_transactions` | 1-n | Một người dùng có thể thực hiện nhiều giao dịch kho. |
| `tables` - `orders` | 1-n | Một bàn có thể phát sinh nhiều order theo thời gian. |
| `categories` - `products` | 1-n | Một danh mục có thể chứa nhiều món. |
| `products` - `product_sizes` | 1-n | Một món có thể có nhiều kích cỡ. |
| `products` - `product_option_groups` | 1-n | Một món có thể có nhiều nhóm tùy chọn. |
| `product_option_groups` - `product_option_choices` | 1-n | Một nhóm tùy chọn có nhiều lựa chọn cụ thể. |
| `products` - `product_recipes` | 1-n | Một món có thể có nhiều dòng công thức nguyên liệu. |
| `ingredients` - `product_recipes` | 1-n | Một nguyên liệu có thể được dùng trong nhiều công thức món. |
| `ingredients` - `stock_transactions` | 1-n | Một nguyên liệu có thể có nhiều giao dịch kho. |
| `orders` - `order_items` | 1-n | Một order gồm nhiều món được gọi. |
| `products` - `order_items` | 1-n | Một món có thể xuất hiện trong nhiều chi tiết order. |
| `orders` - `payments` | 1-1 | Một order sau khi thanh toán sẽ có một bản ghi payment. |

## 4.5. Ghi Chú

- `users.role` gồm `admin` và `staff`.
- `tables.status` gồm `empty`, `occupied`, `reserved`.
- `orders.status` gồm `open`, `paid`, `cancelled`.
- `payments.method` gồm `cash`, `card`, `bank_transfer`.
- `stock_transactions.type` gồm `import`, `adjust`, `consume`.
- `products.is_active = false` nghĩa là món đã ngừng bán hoặc bị ẩn khỏi menu.
- `tables.is_active = false` nghĩa là bàn đã bị ẩn khỏi danh sách sử dụng.
- `ingredients.is_active = false` nghĩa là nguyên liệu đã ngừng sử dụng.
- Các bảng như `products`, `tables`, `ingredients` nên được ẩn/ngừng hoạt động thay vì xóa cứng nếu đã phát sinh dữ liệu vận hành.
