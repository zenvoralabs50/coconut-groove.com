# Coconut Grove – Premium Restaurant Website & Online Ordering Platform

A full-stack restaurant platform built with **React (Vite) + Tailwind CSS** on the frontend and **Node.js + Express + MongoDB** on the backend.

## Features
- Premium responsive UI with Framer Motion animations
- Full menu system with 28 categories, search, filters, and product details
- Persistent shopping cart, checkout, and order creation in MongoDB
- Order tracking by order number + phone
- Secure admin dashboard (JWT auth) for products, categories, orders, customers, and coupons
- Cloudinary-ready image upload integration structure
- WhatsApp contact/floating button (Business API notifications configurable via env)

## Project Structure
```
/client   # React + Vite frontend
/server   # Express + MongoDB backend
```

## Prerequisites
- Node.js 18+ (tested with Node 25)
- npm
- MongoDB (local instance or MongoDB Atlas)

## Setup

### 1. Backend
```bash
cd server
cp .env.example .env
# Edit .env with your MongoDB URI, JWT secret, and optional Cloudinary/WhatsApp keys
npm install
npm run seed   # Seed sample categories, products, and an admin user
npm run dev    # Starts API on http://localhost:5000
```

### 2. Frontend
```bash
cd client
cp .env.example .env   # optional: set VITE_API_URL if not using default proxy
npm install
npm run dev            # Starts app on http://localhost:5173
```

## Default Admin (after seeding)
- **Email:** `admin@coconutgrove.com`
- **Password:** Set via `ADMIN_PASSWORD` in `server/.env` before running `npm run seed`. (No hardcoded credentials in code.)

## Environment Variables

### `server/.env`
See `server/.env.example` for all variables:
- `MONGODB_URI` – MongoDB connection string
- `JWT_SECRET` – secret for signing tokens
- `PORT` – API port (default 5000)
- `CLIENT_URL` – frontend origin for CORS
- `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` – used by seed script
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` – optional, for image uploads
- `WHATSAPP_PHONE` – restaurant WhatsApp number (e.g. `923001234567`)
- `WHATSAPP_BUSINESS_API_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID` – optional; required for automated WhatsApp notifications

### `client/.env`
- `VITE_API_URL` – backend base URL (default uses Vite proxy to `http://localhost:5000`)
- `VITE_WHATSAPP_PHONE` – WhatsApp number for floating/contact buttons

## WhatsApp Integration Notes
- The **floating WhatsApp button** and **product/contact WhatsApp links** work out of the box using `wa.me` with `VITE_WHATSAPP_PHONE`.
- **Automated order notifications** via WhatsApp Business API are **not faked**. The backend includes an integration structure (`server/utils/whatsapp.js`) that sends messages only when `WHATSAPP_BUSINESS_API_TOKEN` and `WHATSAPP_PHONE_NUMBER_ID` are configured. Without them, notifications are logged/skipped safely.

## Deployment

### Backend
- Deploy to Render, Railway, Fly.io, or a VPS.
- Set all environment variables in the hosting dashboard.
- Use a production MongoDB Atlas cluster for `MONGODB_URI`.
- Run `npm run seed` once (with a secure `ADMIN_PASSWORD`) or create an admin via a protected setup flow.

### Frontend
- Build: `cd client && npm run build`
- Deploy `client/dist` to Vercel, Netlify, or Cloudflare Pages.
- Set `VITE_API_URL` to your deployed backend URL and configure CORS (`CLIENT_URL`) on the server.

## Verification Performed
- `client`: `npm run build` completes successfully (Vite production build).
- `server`: An end-to-end smoke test (`node src/smoke-test.js`) was executed against an in-memory MongoDB and passed, covering: health check, category listing, category-filtered products, admin login (JWT), order creation with coupon discount, order tracking by number+phone, admin order listing/status update, admin product creation reflected in the public menu, and dashboard stats.

## Testing the Customer Journey (with a running MongoDB)
1. Open homepage → navigate to Menu
2. Filter categories, search, open product details
3. Add items to cart, update quantities (persists on refresh)
4. Checkout → creates a real order in MongoDB
5. View order confirmation and track by order number + phone
6. Log in at `/admin/login` → view/update orders
7. Add/edit a product in admin → verify it appears on the customer menu

> Note: `server/src/smoke-test.js` uses `mongodb-memory-server` (dev dependency) for automated API verification. You can remove it and its dependency if not needed.# coconut-groove.com
# Coconut-groove-webiste
