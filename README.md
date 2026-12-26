# 30 days Techno-Intellect Challenge To Empower/Innovate/Create For Frontier Andhra Pradesh

A first initiative of **RGUKT-AP “University Centre for Innovation and Frontier Technologies” (UCIFT)**, Amaravati Quantum Valley, Medha Towers, Vijayawada.

## Tech Stack
- **Frontend:** Next.js 15 (App Router, TypeScript), Tailwind CSS, Framer Motion (`frontend/`)
- **Backend:** Node.js, Express, Zod, Helmet, CORS, Rate Limiting (`backend/`)
- **Database:** MongoDB Atlas (Mongoose ODM)

## Project Structure
```text
├── frontend/        # Next.js app (deploy to Vercel)
├── backend/         # Express API (deploy to Render)
├── render.yaml      # Render Blueprint for backend
└── .gitignore       # Keeps .env secrets, node_modules, and .next out of Git
```

---

## Deployment Guide (GitHub → Render → Vercel)

### 1. Push to GitHub
Verify `.env` and `.env.local` are ignored (protected by root `.gitignore`):
```bash
git init
git add .
git status   # Confirm backend/.env and frontend/.env.local are NOT listed
git commit -m "Initial production release: Techno-Intellect Challenge Frontier AP"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

### 2. Deploy Backend to Render
Either import via **Blueprint** (reads [`render.yaml`](render.yaml)) or create a **Web Service** manually:
- **Root Directory:** `backend`
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Health Check Path:** `/api/health`
- **Environment Variables:**
  - `NODE_ENV` = `production`
  - `MONGODB_URI` = your MongoDB Atlas connection string (ending in `/build_for_amaravati?retryWrites=true&w=majority`)
  - `CLIENT_ORIGIN` = your Vercel frontend URL (e.g. `https://your-app.vercel.app`)
  - `ADMIN_ACCESS_KEY` = strong random secret (for protected `/api/admin/*` endpoints)

> **Important MongoDB Atlas setting:** In Atlas → **Network Access**, allow `0.0.0.0/0` (so Render's dynamic IPs can connect).

Verify once live: `https://<your-render-service>.onrender.com/api/health` should return `"database": "connected"`.

### 3. Deploy Frontend to Vercel
1. Import the same GitHub repository in **Vercel**.
2. Set **Root Directory** to `frontend`.
3. Add **Environment Variable:**
   - `NEXT_PUBLIC_API_URL` = `https://<your-render-service>.onrender.com/api`
4. Click **Deploy**.
5. Once Vercel gives you the live URL, set `CLIENT_ORIGIN` in Render to that exact URL (and redeploy backend if needed).

---

## Local Development
```bash
# Backend (http://localhost:5001)
cd backend
cp .env.example .env   # Fill in MONGODB_URI
npm install
npm run seed           # Upserts official EventConfig (no dummy teams)
npm run dev

# Frontend (http://localhost:3000)
cd frontend
cp .env.example .env.local   # Set NEXT_PUBLIC_API_URL=http://localhost:5001/api
npm install
npm run dev
```

## Notes
- Only **RGUKT-AP** students can register (**3 to 5 students** per team; solo and 2-member teams are not accepted).
- Pass IDs follow the format `BFAP-E1-XXXXA`.
- Check [`backend/src/routes/admin.js`](backend/src/routes/admin.js) if you ever want to export registrations as CSV using your `x-admin-key` header.
