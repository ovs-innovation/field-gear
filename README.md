# FIELD GEAR — Modular Monorepo Platform

**Field Gear** is a custom sportswear catalogue, interactive 2D Kit Designer, Team Kit Builder, and enquiry/quotation management platform built on an npm-workspaces monorepo architecture.

> **Business Model:** Field Gear is **not** a direct e-commerce checkout storefront. There is no Add to Cart, Shopping Cart, Buy Now, or online payment gateway. Customers browse the catalogue (with server-enforced price visibility controls), design kits in 2D, enter squad rosters, and submit enquiries (`FG-YYYY-NNNN`) reviewed by administrators who issue bespoke PDF quotations.

---

## Live Applications

- **Website (Customer Storefront):** https://field-gear-frontend.vercel.app
- **Admin Dashboard:** https://field-gear-admin.vercel.app

---

## Architecture Overview

| Workspace | Package Name | Port | Stack | Responsibility |
| :--- | :--- | :--- | :--- | :--- |
| `frontend/` | `@field-gear/frontend` | `3000` | Next.js (App Router), React, TypeScript, Tailwind CSS, Framer Motion, Fabric.js, Zustand, React Hook Form | Public storefront, 12-section homepage, 9 "We Deliver" divisions, product catalogue & details, Fabric.js 2D Kit Designer, Team Kit Builder, enquiry submission, customer portal, contact page |
| `admin/` | `@field-gear/admin` | `3001` | Next.js (App Router), React, TypeScript, Tailwind CSS, Framer Motion | Private administration dashboard with Edge JWT session guard, all 19 management modules, independent product visibility/price toggles, enquiry workflow, PDF quotation generator & dispatcher |
| `backend/` | `@field-gear/backend` | `5000` | Node.js, Express.js, TypeScript, MongoDB, Mongoose, Zod, Node `crypto` HS256 JWT, `bcryptjs`, `multer`, `pdf-lib`, `nodemailer` | Exclusive MongoDB database access, REST APIs, role-based authentication, server-side `showPrice` enforcement, media upload handling, PDF quotation rendering, seeding |
| `shared/` | `@field-gear/shared` | — | TypeScript, Zod | Shared TypeScript interfaces, constants (brand palette, currencies, kit designer patterns, garment silhouettes, enquiry/quotation statuses), and Zod validation schemas |
| `storage/` | — | — | Local / Cloud fallback directory | Local uploaded assets (`storage/uploads/`) served via `/api/media/...` in development (`MEDIA_STORAGE_PROVIDER=local`) |

### Key Architecture Rules
- **Strict Separation:** `frontend/` and `admin/` never import Mongoose or connect directly to MongoDB. All data mutations and queries flow over HTTP REST APIs to `backend/`.
- **Server-Side Security:** Hiding a product price (`showPrice: false`) strips `price` server-side in `backend/src/utils/product-serializer.ts` so hidden prices never appear in public API responses or Next.js serialized page payloads. Unpublished products (`isPublished: false`) return `404` on public endpoints.
- **Admin Protection:** All `/api/admin/*` endpoints require a valid admin JWT verified server-side (`backend/src/middleware/auth.ts`), and `admin/src/middleware.ts` protects UI routes at the Edge before page render.

---

## Project Structure

```text
Field Gear/
├── frontend/                  # Public customer Next.js app (port 3000)
│   ├── public/
│   ├── src/
│   │   ├── app/               # App Router routes (/, /products, /design-your-kit, /team-builder, /enquiry, ...)
│   │   ├── components/        # SiteHeader, SiteFooter, ProductCard, WhatsAppWidget, KitDesignerCanvas, ...
│   │   ├── sections/          # HomepageView (12 editorial sections)
│   │   ├── hooks/             # useKitDesignerStore (Zustand)
│   │   ├── services/          # apiFetch, serverApiGet, resolveMediaUrl
│   │   ├── lib/               # garment-pattern-svg
│   │   └── types/
│   ├── next.config.ts
│   ├── package.json
│   └── tsconfig.json
│
├── admin/                     # Private Admin Next.js app (port 3001)
│   ├── public/
│   ├── src/
│   │   ├── app/               # Admin App Router pages (/login, /, /products, /enquiries, /quotations, ...)
│   │   ├── components/        # BrandMark, CrudManager
│   │   ├── layouts/           # AdminShell (19-item sidebar + topbar)
│   │   ├── features/          # dashboard, products, categories, customers, enquiries, quotations, settings
│   │   ├── hooks/             # useAdminSession
│   │   ├── services/          # adminFetch, adminApiUrl, resolveMediaUrl
│   │   ├── lib/               # jwt-edge (Edge WebCrypto verifier)
│   │   └── middleware.ts
│   ├── next.config.ts
│   ├── package.json
│   └── tsconfig.json
│
├── backend/                   # Express.js + Mongoose REST API (port 5000)
│   ├── src/
│   │   ├── config/            # env.ts, db.ts
│   │   ├── controllers/       # adminAuth, adminOverview, adminProducts, adminEnquiries, adminQuotations, adminContent, public, customer
│   │   ├── models/            # 26 Mongoose schemas & indexes
│   │   ├── routes/            # admin.routes, public.routes, customer.routes, media.routes
│   │   ├── middleware/        # auth, rateLimit, errorHandler
│   │   ├── services/          # auth, storage, email, pdf, publicData, seed
│   │   ├── validators/        # Zod schemas re-exported & backend-specific
│   │   ├── utils/             # product-serializer, crud-factory
│   │   ├── uploads/           # multer upload middleware
│   │   └── server.ts          # Express entrypoint
│   ├── package.json
│   └── tsconfig.json
│
├── shared/                    # Shared types, constants & validators (@field-gear/shared)
│   ├── types/
│   ├── constants/
│   └── validators/
│
├── storage/                   # Shared upload directory (`storage/uploads/`)
├── package.json               # Root npm workspaces & orchestration scripts
├── .env.example
└── README.md
```

---

## Prerequisites & Setup

1. **Node.js 20+** and **npm 10+**
2. **MongoDB** running locally (`mongodb://127.0.0.1:27017/field-gear`) or a MongoDB Atlas connection string

### 1. Install Dependencies

From the root `Field Gear` directory:

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local` in the root directory and fill in your MongoDB URI, strong random JWT secrets, and optional Cloudinary / SMTP credentials:

```bash
copy .env.example .env.local
```

All four workspaces read from root `.env.local` automatically (and each Next.js app also supports workspace-local overrides if deployed independently).

### 3. Seed Development Data

Seeds the super-admin account (`SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`), 12 sports, 9 "We Deliver" divisions, demo products illustrating all 4 independent visibility/price rules, kit templates, technical partners, and the 12 homepage sections:

```bash
npm run seed
```

---

## Running the Applications

### Start All Three Services Together

```bash
npm run dev
```

- **Frontend (Public Website):** http://localhost:3000
- **Admin Dashboard:** http://localhost:3001
- **Backend REST API:** http://localhost:5000 (Health check: `GET http://localhost:5000/api/health`)

### Run Each Application Independently

```bash
# Terminal 1 — Backend API (port 5000)
npm run dev:backend

# Terminal 2 — Customer Website (port 3000)
npm run dev:frontend

# Terminal 3 — Admin Dashboard (port 3001)
npm run dev:admin
```

### Production Build & Start

```bash
npm run typecheck
npm run build
npm run start
```

Individual build and start commands:
- `npm run build:shared`
- `npm run build:backend` / `npm run start:backend`
- `npm run build:frontend` / `npm run start:frontend`
- `npm run build:admin` / `npm run start:admin`
