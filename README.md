# E-Commerce App

Ứng dụng thương mại điện tử full-stack với React, Express, Prisma và MySQL.

## Tóm tắt
- Backend: `Node.js`, `Express`, `Prisma`, `MySQL`
- Frontend: `React`, `TypeScript`, `Vite`, `Tailwind CSS`
- Auth: JWT
- API REST cho sản phẩm, danh mục, giỏ hàng, đơn hàng và người dùng

## Khởi chạy nhanh

### Backend
```bash
cd backend
npm install
copy .env.example .env
# chỉnh sửa .env
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Biến môi trường backend
- `DATABASE_URL` – chuỗi kết nối MySQL
- `JWT_SECRET` – khóa JWT
- `PORT` – cổng server

## API cơ bản
Base URL: `http://localhost:5000/api`

### Auth
- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/logout`

### Products
- `GET /products`
- `GET /products/:id`

### Categories
- `GET /categories`
- `GET /categories/:id`

### Cart
- `GET /cart`
- `POST /cart/add`
- `PUT /cart/item/:itemId`
- `DELETE /cart/item/:itemId`

### Orders
- `GET /orders`
- `POST /orders`
- `GET /orders/:orderId`

### Users
- `GET /users/profile`
- `PUT /users/profile`

## Ghi chú
- Các endpoint `cart`, `orders`, `users/profile` cần header `Authorization: Bearer <token>`
- Sử dụng `POST /auth/login` để lấy token
