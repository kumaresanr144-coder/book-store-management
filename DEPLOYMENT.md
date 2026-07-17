# BookHaven — Deployment Guide: Vercel + Render

## Architecture

```
┌─────────────────┐     HTTPS      ┌─────────────────┐     Internal      ┌──────────────────┐
│   Vercel        │───────────────►│   Render         │─────────────────►│  Render PostgreSQL│
│   (React SPA)   │                │   (FastAPI)      │                  │  (Managed DB)     │
│                 │◄───────────────│                  │◄─────────────────│                   │
│  bookhaven.     │     JSON       │  api.bookhaven.  │                  │  port 5432        │
│  vercel.app     │                │  onrender.com    │                  │                   │
└─────────────────┘                └─────────────────┘                  └──────────────────┘
```

---

## Part 1: Render — Backend + PostgreSQL

### Step 1.1: Create PostgreSQL on Render

1. Go to https://dashboard.render.com
2. Click **New +** → **PostgreSQL**
3. Configure:
   - **Name:** `bookhaven-db`
   - **Database:** `bookhaven`
   - **User:** `bookhaven_user` (auto-generated)
   - **Region:** Singapore (closest to India) or Oregon
   - **Plan:** Free
4. Click **Create Database**
5. **Copy the "Internal Database URL"** — looks like:
   `postgresql://bookhaven_user:xxxx@dpg-xxxx/bookhaven`

### Step 1.2: Deploy Backend as a Web Service

1. On Render dashboard, click **New +** → **Web Service**
2. Connect your GitHub repo: `kumaresanr144-coder/book-store-management`
3. Configure:
   - **Name:** `bookhaven-api`
   - **Root Directory:** `backend`
   - **Runtime:** Python 3
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
4. **Environment Variables:**

| Key | Value |
|-----|-------|
| `DATABASE_URL` | Paste the **Internal Database URL** from Step 1.3 (append `?sslmode=require`) |
| `SECRET_KEY` | Generate: `python -c "import secrets; print(secrets.token_hex(32))"` |
| `CORS_ORIGINS` | `https://bookhaven.vercel.app` (update after Vercel deploy) |

5. Click **Deploy Web Service**
6. Wait ~5 minutes for the build and deploy
7. **Copy your backend URL:** `https://bookhaven-api.onrender.com`

### Step 1.3: Seed the Database

After the first deploy, seed from your local machine:
```bash
cd backend
# Temporarily use the Render DB URL
set DATABASE_URL=postgresql://bookhaven_user:xxxx@dpg-xxxx/bookhaven?sslmode=require
python seed.py
```

Or manually via Render's shell:
1. Go to your Render web service → **Shell** tab
2. Run: `cd /opt/render/project/src && python seed.py`

---

## Part 2: Vercel — Frontend

### Step 2.1: Prepare Vercel Configuration

Create a file `bookstore/frontend/vercel.json` (already done below).

### Step 2.2: Deploy to Vercel

1. Go to https://vercel.com → **New Project**
2. Import: `kumaresanr144-coder/book-store-management`
3. Configure:
   - **Framework:** Vite
   - **Root Directory:** `frontend`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. **Environment Variables:**

| Key | Value |
|-----|-------|
| `VITE_API_URL` | `https://bookhaven-api.onrender.com/api/v1` |

5. Click **Deploy**
6. **Copy your frontend URL:** `https://bookhaven.vercel.app`

### Step 2.3: Update CORS

After Vercel gives you a URL, go back to Render → Environment Variables and update:
- `CORS_ORIGINS` = `https://bookhaven.vercel.app`

Then redeploy the backend.

---

## Part 3: Required Config Files

These files need to be created in your repo before deploying:

### `bookstore/frontend/vercel.json`
```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

### `bookstore/frontend/.env.production`
```
VITE_API_URL=https://bookhaven-api.onrender.com/api/v1
```

### `bookstore/backend/render.yaml` (optional, for blueprint deploy)
```yaml
services:
  - type: web
    name: bookhaven-api
    env: python
    rootDir: backend
    buildCommand: pip install -r requirements.txt
    startCommand: uvicorn app.main:app --host 0.0.0.0 --port $PORT
    envVars:
      - key: DATABASE_URL
        fromDatabase:
          name: bookhaven-db
          property: connectionString
      - key: SECRET_KEY
        generateValue: true
      - key: CORS_ORIGINS
        value: https://bookhaven.vercel.app

  - type: web
    name: bookhaven-frontend
    env: static
    rootDir: frontend
    buildCommand: npm install && npm run build
    staticPublishPath: dist
    envVars:
      - key: VITE_API_URL
        value: https://bookhaven-api.onrender.com/api/v1

databases:
  - name: bookhaven-db
    databaseName: bookhaven
    plan: free
```

---

## Part 4: Post-Deployment Checklist

- [ ] Visit `https://bookhaven.vercel.app` — homepage loads
- [ ] Login as `admin@bookhaven.com` / `admin123` works
- [ ] Browse books, add to cart, place order flows work
- [ ] Admin panel at `/admin` loads dashboard stats
- [ ] API docs at `https://bookhaven-api.onrender.com/docs` accessible
- [ ] CORS headers correct — no console CORS errors

---

## Part 5: Troubleshooting

| Issue | Fix |
|-------|-----|
| Render backend sleeps after inactivity | Free tier spins down after 15 min idle. First request takes ~30s. Use https://cron-job.org to ping every 14 min. |
| CORS errors in browser | Verify `CORS_ORIGINS` on Render matches exact Vercel URL |
| 500 errors on login | Check DATABASE_URL has `?sslmode=require` at the end |
| Blank page on Vercel | Verify `vercel.json` rewrites rule exists |
| Build fails on Render | Check `requirements.txt` — remove `asyncpg`, keep only `psycopg[binary]` |
