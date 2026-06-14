# Prisma Schema

Schema dung cho backend quan ly quan cafe. Database chinh la MySQL, Prisma la ORM dung de tao migration va truy van du lieu.

## Bang chinh

### users

Luu tai khoan dang nhap cua admin va nhan vien.

- `role`: gom `admin`, `staff`
- Mot user co the tao nhieu order

### tables

Luu danh sach ban trong quan.

- `status`: gom `empty`, `occupied`, `reserved`
- Mot ban co the co nhieu order theo thoi gian

### categories

Luu danh muc san pham, vi du ca phe, tra, banh.

- Mot category co nhieu product

### products

Luu mon do uong/do an ban trong quan.

- Moi product co the thuoc mot category
- Product duoc tham chieu trong `order_items`

### orders

Luu hoa don/order theo ban va nhan vien tao order.

- Co foreign key den `tables`
- Co foreign key den `users`
- `total_price`: tong tien cua order
- `status`: trang thai order, gom `open`, `paid`, `cancelled`

### order_items

Luu chi tiet tung mon trong order.

- Co foreign key den `orders`
- Co foreign key den `products`
- Luu `quantity`, `unit_price`, `line_total`

## Bang bo sung

### payments

Luu thong tin thanh toan cho order. Bang nay phuc vu chuc nang thanh toan cua project.

- Co foreign key den `orders`
- `method`: gom `cash`, `card`, `bank_transfer`
