  # Nyucik Backend

REST API for **Nyucik** — a self-service laundry app: book washing/drying
machines, buy products, top up balance with QRIS.

## Tech Stack

- Node.js + Express.js + TypeScript
- MySQL (Aiven) — SSL required
- JWT (1 token, expires in 1d), Bcrypt, email OTP via Nodemailer
- Cloudinary (laundry photos, machines, products, announcements, profiles)
- QRIS gateway KiPay (`api.kipay.biz.id`) — dynamic QR, status check, sandbox simulation
- Zod (validation), Helmet, CORS

## Setup

```bash
npm install
# create a .env file and fill in the credentials (Aiven DB, Cloudinary, Email, KiPay)
npm run migrate        # create all tables
npm run seed           # insert initial data + test accounts
npm run dev
```

## Test Accounts

| Role  | Email             | Password  |
|-------|-------------------|-----------|
| ADMIN | admin@nyucik.com  | admin123  |
| USER  | user@nyucik.com   | user123   |

## Main Endpoints

Base URL: `http://localhost:3000/api/v1`

| Module | Endpoint |
|---|---|
| Auth | `POST /auth/register`, `POST /auth/verify-otp`, `POST /auth/resend-otp`, `POST /auth/login`, `POST /auth/logout` |
| Profile | `GET/PATCH /users/me`, `PATCH /users/me/password`, `GET /users/me/transactions` |
| Balance | `GET /wallet/balance`, `GET /wallet/transactions` |
| Top up | `POST /wallet/topup`, `GET /wallet/topups`, `POST /wallet/topups/:id/check`, `POST /wallet/topups/:id/simulate` |
| Machines | `GET/POST/PATCH/DELETE /machines/washing-machines`, `GET/POST/PATCH/DELETE /machines/drying-machines` |
| Laundry | `POST /bookings`, `GET /bookings/my`, `GET /bookings/:id`, `POST /bookings/:id/pay`, `POST /bookings/:id/start`, `POST /bookings/:id/cancel` |
| Products | `GET /products`, `POST /products/orders`, `GET /products/orders/my`, `POST /products/orders/:id/complete` |
| Announcements | `GET /announcements`, `GET /announcements/admin/all`, `POST/PATCH/DELETE /announcements` |
| Staff | `GET /employees`, `POST/PATCH/DELETE /employees` |
| Revenue | `GET /admin/revenue?start_date=&end_date=` (income recap per date + profit/loss) |
| Expenses | `GET/POST /admin/expenses`, `PATCH/DELETE /admin/expenses/:id` (filterable by date) |
| Admin | `GET /admin/dashboard`, `GET /admin/users`, `GET /admin/users/:id` |

## QRIS Top Up (KiPay)

Top up uses the **KiPay** gateway:

- `POST /wallet/topup` creates a QRIS transaction for the amount + unique code,
  then returns `qr_string` (QRIS payload to render in the app), `payment_url`,
  `expires_at`, `unique_code`, and `amount`. KiPay's `qr_url` is not sent to the
  client because it contains the API key.
- The QR is valid until `expires_at` from KiPay (usually 2 hours in sandbox and
  15 minutes in production).
- `POST /wallet/topups/:id/check` reads the transaction status directly from
  KiPay. The balance is credited with `amount` (amount + unique code) once the
  status is `paid`.
- `POST /wallet/topups/:id/simulate` marks a sandbox transaction as paid through
  KiPay's simulation endpoint, then credits the balance right away. Useful for
  testing without real payment.
- Laundry and product checkout use **balance**, not QRIS directly.
- Transaction mode follows the KiPay project/API key. For real payments, use a
  **production** project API key (transaction prefix `QRIS`), not a sandbox API
  key (prefix `SBX`).

Fill in `.env`:

```env
KIPAY_BASE_URL=https://api.kipay.biz.id
KIPAY_API_KEY=...
KIPAY_PAYMENT_URL=https://api.kipay.biz.id/pay/...
```

## Deploy

- API: Vercel (`api/index.ts` + `vercel.json`), `npx vercel --prod --yes`
- Database: Aiven MySQL, set the credentials in the Vercel environment
