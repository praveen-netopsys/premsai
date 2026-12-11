# SEAESTA — Travel, Stays & Holiday Booking Platform

Complete full-stack travel, accommodation, and holiday booking platform for **SEAESTA STAYS AND HOLIDAYS LLP**, featuring:
- **Public Customer Website** (`/`, `/destinations`, `/stays`, `/packages`, `/transport`, `/experiences`, `/checkout`, `/my-trips`, `/account`)
- **Unified Admin & Partner Panel** (`/admin/login`, `/admin/dashboard`, `/admin/bookings`, `/admin/properties`, `/admin/inventory`, `/admin/partners`, `/admin/finance`, `/admin/operations`, `/admin/cms`, `/admin/reports`, `/admin/settings`)
- **Modular Monolith Backend** (Node.js ES Modules, Express, Prisma ORM, PostgreSQL, JWT + RBAC, Zod validation, Multer uploads)

## Tech Stack
- **Frontend**: React 18, TypeScript, Tailwind CSS, Vite, React Router DOM, Axios, TanStack Query, Zustand, Lucide React, Recharts, Framer Motion, Sonner
- **Backend**: Node.js, Express.js (ES Modules), Prisma ORM, PostgreSQL, JWT, bcrypt, Zod, Multer, Nodemailer

## Setup & Installation

### 1. Configure Environment Variables
Copy `backend/.env.example` to `backend/.env` and set your PostgreSQL `DATABASE_URL` and secrets:
```bash
cp backend/.env.example backend/.env
```

### 2. Install Dependencies
```bash
npm install
npm --prefix backend install
npm --prefix frontend install
```

### 3. Database Migration & Seed
```bash
cd backend
npx prisma generate
npx prisma db push
npm run prisma:seed
```

### 4. Development
Run both backend (`http://localhost:5000`) and frontend (`http://localhost:5173`) concurrently from `seaesta-platform/`:
```bash
npm run dev
```

### 5. Production Build
```bash
npm run build
npm start
```


## Plesk Deployment Guide

### 1. Plesk Node.js Settings
- **Node.js Version**: 20.x or 22.x
- **Application Mode**: `production`
- **Application Root**: `/httpdocs` (or the folder containing `seaesta-platform/`)
- **Document Root**: `/httpdocs/frontend/dist`
- **Application Startup File**: `server.js`

### 2. Build in Plesk
On **Windows Plesk** (`C:\Inetpub\vhosts\...`), IIS restricts read permissions on parent folders above your site root, which blocks `esbuild` / `vite build` from traversing `../../../../..`.
- **Recommended for Windows Plesk**: Run `npm --prefix frontend run build` locally and upload the generated `frontend/dist/` folder along with your code, then run `plesk:backend` (or `plesk:build`, which automatically skips rebuilding `frontend/dist` if it already exists) in Plesk.
- **Linux Plesk**: From Plesk **Node.js → Run script**, run `plesk:build` (or `bash deploy-plesk.sh`).

### 3. Environment Variables
Set your production values in `backend/.env` (or in Plesk **Custom environment variables**):
- `NODE_ENV=production`
- `DATABASE_URL` (PostgreSQL URL; append `?pgbouncer=true` if using port `6432`)
- `FRONTEND_URL` (your live HTTPS domain, e.g. `https://seaestastays.com`)
- `JWT_SECRET` and `JWT_REFRESH_SECRET`

Then click **Restart App** in Plesk. `server.js` serves both `/api/v1/*` and the built React SPA from `frontend/dist`.
