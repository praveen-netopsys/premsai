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

