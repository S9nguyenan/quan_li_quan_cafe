# Backend Cafe Management

Backend Express.js cho project quan ly quan cafe.

## Cong nghe

- Express.js
- Prisma ORM
- MySQL
- dotenv
- cors
- morgan
- nodemon

## Cau truc thu muc

```txt
backend/
  prisma/
    schema.prisma
    seed.js
  src/
    config/
      env.js
      prisma.js
    middlewares/
      auth.js
      error-handler.js
      not-found.js
    modules/
      auth/
      tables/
      menu/
      orders/
      payments/
      dashboard/
    routes.js
    app.js
    server.js
  .env.example
  package.json
```

## Router mau

`src/routes.js` gom cac router theo module:

```js
apiRouter.use("/auth", authRouter);
apiRouter.use("/tables", tablesRouter);
apiRouter.use("/menu-items", menuRouter);
apiRouter.use("/orders", ordersRouter);
apiRouter.use("/payments", paymentsRouter);
apiRouter.use("/dashboard", dashboardRouter);
```

Endpoint kiem tra server:

```txt
GET /health
```

## Cach chay

Tao file `.env` tu `.env.example`, sau do sua `DATABASE_URL` theo MySQL local:

```env
DATABASE_URL="mysql://root:772200@localhost:3306/nmcnpm"
JWT_SECRET="local-dev-secret-please-change"
PORT=4000
FRONTEND_ORIGIN="http://localhost:5173"
```

Chay migration va seed:

```bash
npm run prisma:migrate --workspace backend
npm run prisma:seed --workspace backend
```

Chay backend:

```bash
npm run dev --workspace backend
```

Backend mac dinh chay tai:

```txt
http://localhost:4000
```
