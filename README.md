# Adyapan Billing System (ABS)

Enterprise-grade SaaS billing platform built for Indian businesses with GST compliance, multi-company support, and school billing capabilities.

## Tech Stack

- **Frontend:** React + Vite, TypeScript, TailwindCSS, ShadCN-style UI, React Hook Form, Zod, React Query, Framer Motion, Recharts
- **Backend:** Node.js, Express.js, Prisma ORM (MVC Architecture)
- **Database:** PostgreSQL (Supabase)
- **Auth:** JWT + Refresh Tokens, Role-Based Access Control, Argon2 hashing
- **Payments:** Razorpay Integration

## Project Structure

```
BILLING ADYAPAN/
├── frontend/          # React + Vite frontend
├── backend/           # Express.js API (MVC)
│   ├── src/
│   │   ├── controllers/   # Request handlers
│   │   ├── services/      # Business logic
│   │   ├── middleware/    # Auth, validation, error handling
│   │   ├── routes/        # API routes
│   │   ├── validators/    # Zod schemas
│   │   └── seeds/         # Database seeders
│   └── prisma/            # Database schema
├── shared/            # Shared TypeScript types
├── docker/            # Docker configuration
└── docs/              # Documentation
```

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL (or Supabase account)
- npm or yarn

### Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Update DATABASE_URL and JWT secrets in .env
npx prisma generate
npx prisma db push
npm run db:seed
npm run dev
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

### Default Login

- Email: `admin@adyapan.com`
- Password: `Admin@123`

## Features

- Dashboard with real-time analytics
- Customer Management with ledger
- Product/Inventory Management
- Invoice Generation (Tax, Retail, Estimate, Proforma, Credit/Debit Notes)
- GST Calculation (CGST, SGST, IGST)
- Payment Tracking (Cash, UPI, Card, Bank, Cheque)
- Expense Management
- School Billing Module
- Reports & Analytics
- Multi-Company Support
- Role-Based Access (8 roles)
- Dark/Light Theme
- Mobile Responsive

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register new company |
| POST | /api/auth/login | Login |
| POST | /api/auth/refresh | Refresh token |
| GET | /api/auth/me | Get profile |
| GET | /api/customers | List customers |
| POST | /api/customers | Create customer |
| GET | /api/products | List products |
| POST | /api/products | Create product |
| GET | /api/invoices | List invoices |
| POST | /api/invoices | Create invoice |
| GET | /api/payments | List payments |
| POST | /api/payments | Record payment |
| GET | /api/expenses | List expenses |
| GET | /api/reports/dashboard | Dashboard stats |
| GET | /api/reports/sales | Sales report |
| GET | /api/reports/gst | GST report |
| GET | /api/reports/profit-loss | P&L report |

## Security

- JWT access tokens (15min expiry)
- Refresh token rotation (7 days)
- Argon2 password hashing
- Helmet.js security headers
- Rate limiting (100 req/15min)
- Input validation (Zod)
- RBAC middleware
- Audit logging

## Deployment

- Frontend: Vercel
- Backend: Docker on AWS EC2
- Database: Supabase PostgreSQL

## License

Proprietary - Adyapan Edutech Pvt Ltd
