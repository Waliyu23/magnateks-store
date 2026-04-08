# Magnateks Store

Monorepo scaffold for the Magnateks Store project.

## Structure

- `frontend/`: Next.js + Tailwind storefront
- `backend/`: Express + TypeScript API
- `shared/`: Shared types/utilities between apps
- `docs/`: Project documentation

## Quick start

1. Install dependencies:

```bash
cd backend && npm install
cd ../frontend && npm install
```

2. Configure environment files:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.local.example frontend/.env.local
```

3. Start services in separate terminals:

```bash
cd backend && npm run dev
cd frontend && npm run dev
```

- Frontend: `http://localhost:3000`
- Backend health check: `http://localhost:5000/health`
# magnateks-store
