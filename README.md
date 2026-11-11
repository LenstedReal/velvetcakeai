# Velvet Cake AI

18+ AI companion & roleplay site by LenstedReal — Next.js frontend + FastAPI backend, deployed on Vercel. English / Türkçe.

## Deploy (Vercel)
1. Import this repo in Vercel (framework: Next.js).
2. Settings → Environment Variables (see `.env.example`):
   - `DATABASE_URL` — Neon **pooled** connection string (required, otherwise nothing is saved)
   - `OPENROUTER_API_KEY` — required for chat replies
   - `JWT_SECRET` — any long random string (recommended)
3. Deploy, then open `/api/health` — it should show `"database": "postgres"` and `"characters": 31`.

## Local
```
python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
npm install
npm run dev     # http://localhost:3000
```
