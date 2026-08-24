# RedTape — Full Stack React + Vite E-commerce

## Stack
- Frontend: React + Vite + React Router + Lucide
- Backend: Node.js + Express
- Database: MongoDB + Mongoose
- Auth: JWT + bcrypt

## Run backend
```bash
cd "Back-end"
npm install
# create .env if needed (see .env.example)
npm run start
```

## Seed sample data + admin
```bash
node seed.js
```

This creates/updates sample categories, sample products and the admin account:
- Email: `admin@redtape.local`
- Password: `Admin@123`

## Run frontend
```bash
cd "Front-end"
npm install
npm run dev
```

Open `http://localhost:5173`.
Admin: `http://localhost:5173/admin/login`

## Admin features
- Dashboard metrics
- Product add/edit/soft-delete
- Inventory/stock monitoring
- Category add/hide/activate
- Order listing + status updates
- User listing + promote/demote admin role
- Protected JWT admin routes

## Payment
Checkout supports COD, UPI and Card as order payment-method selections. Real payment collection requires a provider such as Razorpay/Stripe and merchant credentials.
