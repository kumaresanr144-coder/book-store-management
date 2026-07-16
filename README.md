# BookHaven — Book Store Management Website

A full-stack book store management platform with a public storefront and admin panel.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite + TypeScript + Tailwind CSS |
| Backend | Python FastAPI |
| Database | PostgreSQL (async via SQLAlchemy + psycopg) |
| Auth | JWT (access + refresh tokens) |

## Quick Start

### Prerequisites
- Node.js 18+
- Python 3.11+
- PostgreSQL 16+

### Backend Setup

```bash
cd backend
python -m venv venv
venv\Scripts\activate  # Windows
pip install -r requirements.txt
cp .env.example .env   # Edit DATABASE_URL with your PostgreSQL credentials
python seed.py         # Creates tables + seeds admin/customer/books
python -m uvicorn app.main:app --reload
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

### Demo Credentials
- **Admin**: `admin@bookhaven.com` / `admin123`
- **Customer**: `customer@bookhaven.com` / `customer123`

## URLs
- Frontend: http://localhost:5173
- Backend API: http://localhost:8000
- API Docs (Swagger): http://localhost:8000/docs

## Features
- 📚 Book catalog with search, filters, pagination
- 🛒 Shopping cart with quantity controls
- 📦 Order placement, history, cancellation
- ⭐ Book reviews & ratings
- 🔐 JWT authentication with token refresh
- 🛡️ Admin panel: dashboard, book CRUD, order & user management
- 🎨 Fully responsive Tailwind CSS design
