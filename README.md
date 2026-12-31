# Oxro — Food Delivery Support & Admin Management Portal

A complete, responsive React.js + Tailwind CSS management application featuring two completely separate role-enforced portals:

1. **Support Portal (Green Theme `#15965A`)** — 10 dedicated modules for Customer & Operational Support.
2. **Admin Portal (Navy Blue Theme `#0B2B50` / `#1769AA`)** — 15 dedicated modules for complete business & platform governance.

## Demo Credentials

| Portal | Login URL | Email | Password |
| :--- | :--- | :--- | :--- |
| **Support** | `/support/login` | `support@oxro.com` | `Support@123` |
| **Admin** | `/admin/login` | `admin@oxro.com` | `Admin@123` |

> **Strict Role Isolation:** Support users cannot log in to `/admin/login` or visit any `/admin/*` route (returns a 403 Access Denied screen). Support users can track and forward refunds/KYC requests but **cannot approve or reject** them.

## Tech Stack

- **React 18** + **Vite**
- **Tailwind CSS** (custom design tokens matching the SaaS palette)
- **React Router DOM v6** with protected routes & RBAC
- **Axios** centralized API client with auth interceptor & 401 expiry broadcast
- **Recharts** interactive charts & analytics
- **React Hook Form** validated forms
- **Sonner** toast notifications
- **Lucide React** icons
- **SheetJS (`xlsx`)** & **jsPDF (`jspdf-autotable`)** for real `.xlsx` and `.pdf` exports

## Getting Started

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Backend Integration (Node.js + Express.js + MongoDB)

Configure your `.env` file (copied from `.env.example`):

```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_USE_MOCK_FALLBACK=true
VITE_APP_NAME=Oxro
```

- All REST calls go through `src/services/api.js` using `VITE_API_BASE_URL`.
- Set `VITE_USE_MOCK_FALLBACK=false` once your Express/MongoDB API is live.
- In fallback mode, all mutations (refund approvals, ticket creation, offer CRUD, delivery settings, staff edits, audit logs) persist locally in browser storage and can be reset anytime from **Admin → Security & Settings → Reset Demo Data**.

## Route Map

### Public Routes
- `/` — Portal selector
- `/support/login` — Support Portal login
- `/admin/login` — Admin Portal login
- `/forgot-password` — Password recovery flow

### Support Panel (10 Modules)
- `/support/dashboard`
- `/support/refunds`
- `/support/queries`
- `/support/verification`
- `/support/offers` *(read-only)*
- `/support/orders`
- `/support/communication`
- `/support/tickets`
- `/support/escalations`
- `/support/feedback`

### Admin Panel (15 Modules)
- `/admin/dashboard`
- `/admin/customers`
- `/admin/restaurants`
- `/admin/delivery-partners`
- `/admin/orders`
- `/admin/finance`
- `/admin/payments`
- `/admin/refunds`
- `/admin/offers`
- `/admin/delivery-settings`
- `/admin/commissions`
- `/admin/staff`
- `/admin/reports`
- `/admin/notifications`
- `/admin/settings`
