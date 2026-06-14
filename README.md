# Cafe Management

Web quan ly quan cafe dung React + Vite, Node.js + Express, MySQL va Prisma.

## Cau truc

- `backend`: REST API, Prisma ORM, module theo domain.
- `frontend`: React admin UI responsive.

## Ket noi MySQL

Du an dung Prisma de quan ly schema MySQL. VS Code MySQL extension chi can dung de xem database, query thu cong, hoac kiem tra du lieu.

File ket noi local la `backend/.env`:

```env
DATABASE_URL="mysql://root:772200@localhost:3306/nmcnpm"
JWT_SECRET="local-dev-secret-please-change"
PORT=4000
FRONTEND_ORIGIN="http://localhost:5173"
```

## Chay local

```bash
npm install
npm run prisma:migrate --workspace backend
npm run prisma:seed --workspace backend
npm run dev
```

Tai khoan demo:

- Admin: `admin1` / `123456`
- Nhan vien: `staff1` / `123456`
- Nhan vien: `staff2` / `123456`
