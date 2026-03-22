# LearnPath — LMS Application

A full-stack Learning Management System with structured video courses (YouTube-based), strict lesson ordering, progress tracking, and resume support.

---

## Tech Stack

| Layer | Tech |
|---|---|
| Backend | Node.js + Express + TypeScript |
| ORM | Prisma |
| Database | Supabase (PostgreSQL) |
| Frontend | Next.js 14 (App Router) + Tailwind CSS |
| State | Zustand |
| Video | YouTube IFrame API (react-youtube) |

---

## Project Structure

```
lms app/
├── backend/      ← Express API
└── frontend/     ← Next.js App
```

---

## Quick Setup

### 1. Prerequisites
- Node.js 18+ and npm installed
- A Supabase project with PostgreSQL database

### 2. Backend

```bash
cd backend

# Install dependencies
npm install

# Copy and fill in environment variables
cp .env.example .env
# Open .env and fill in DATABASE_URL, DIRECT_URL, JWT secrets

# Generate Prisma client
npm run prisma:generate

# Run migrations (creates all tables)
npm run prisma:migrate

# (Optional) Seed sample data
npm run seed

# Start dev server (port 4000)
npm run dev
```

**Backend .env values needed:**
- `DATABASE_URL` — Supabase Transaction pooler connection string
- `DIRECT_URL` — Supabase Direct connection string (for migrations)
- `JWT_ACCESS_SECRET` — any long random string
- `JWT_REFRESH_SECRET` — another long random string

> Get both connection strings from: Supabase Dashboard → Project → Settings → Database → Connection string

### 3. Frontend

```bash
cd frontend

# Install dependencies
npm install

# Copy and fill in environment variables
cp .env.example .env.local
# Set NEXT_PUBLIC_API_BASE_URL=http://localhost:4000

# Start dev server (port 3000)
npm run dev
```

### 4. Open App

- Frontend: http://localhost:3000
- Backend API: http://localhost:4000/api/health

---

## Key Features

- 🔒 **Strict lesson ordering** — Videos unlock only after completing the previous one
- ▶️ **Resume playback** — Picks up where you left off
- ✅ **Auto-advance** — Navigates to next lesson on completion
- 📊 **Progress tracking** — Per-video and per-course percentage
- 🌙 **Dark / Light theme** — Toggle on every page, persisted to localStorage
- 🔐 **Secure auth** — JWT access tokens (15m) + HTTP-only cookie refresh tokens (30d)

---

## Deployment

### Backend → Render
1. Connect repo, set environment variables (same as `.env.example`)
2. Build command: `npm run build`
3. Start command: `npm start`
4. Health check: `/api/health`

### Frontend → Vercel
1. Connect repo, set `NEXT_PUBLIC_API_BASE_URL` to your Render backend URL
2. Framework preset: Next.js
3. Auto-deploys on push

### Database → Supabase
- Run `npm run prisma:migrate` (with `DIRECT_URL` pointed at your Supabase project)
- Optionally run `npm run seed` to populate sample courses

---

## API Reference

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | ✗ | Register new user |
| POST | `/api/auth/login` | ✗ | Login |
| POST | `/api/auth/refresh` | Cookie | Get new access token |
| POST | `/api/auth/logout` | Cookie | Revoke refresh token |
| GET | `/api/auth/me` | ✓ | Get current user |
| GET | `/api/subjects` | ✗ | List published subjects |
| GET | `/api/subjects/:id` | ✗ | Subject detail |
| GET | `/api/subjects/:id/tree` | ✓ | Full subject tree (with lock/complete) |
| GET | `/api/subjects/:id/first-video` | ✓ | First unlocked video ID |
| GET | `/api/videos/:id` | ✓ | Video with prev/next/locked |
| GET | `/api/progress/subjects/:id` | ✓ | Subject progress summary |
| GET | `/api/progress/videos/:id` | ✓ | Video progress (position + completion) |
| POST | `/api/progress/videos/:id` | ✓ | Update video progress |
| GET | `/api/health` | ✗ | Health check |
