# Magnateks Store Quick Start

## 1. Install dependencies

```bash
cd backend && npm install
cd ../frontend && npm install
```

## 2. Configure environment files

```bash
cp backend/.env.example backend/.env
cp frontend/.env.local.example frontend/.env.local
```

## 3. Run development servers

```bash
# Terminal 1
cd backend && npm run dev

# Terminal 2
cd frontend && npm run dev
```

## 4. Verify

```bash
curl http://localhost:5000/health
```

Open `http://localhost:3000` in your browser.
