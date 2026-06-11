# FinTrack Pro

> A modern, production-ready full-stack personal finance and investment tracking platform.

![FinTrack Pro Demo](./client/public/vite.svg)

FinTrack Pro is a comprehensive SaaS application designed to help users take control of their financial future. It provides tools to track daily transactions, manage monthly budgets, set savings goals, and monitor investment portfolios.

## Features

*   **Robust Authentication**: Secure JWT-based user authentication and authorization.
*   **Transaction Management**: Add, edit, and categorize daily income and expenses.
*   **Budgeting**: Set and monitor monthly spending limits by category with progress tracking.
*   **Savings Goals**: Create personalized savings goals and track your progress over time.
*   **Investment Portfolio**: Track stocks, ETFs, crypto, current value, cost basis, and unrealized gain/loss.
*   **Live Stock Quotes**: Optional Alpha Vantage integration with PostgreSQL quote caching.
*   **Watchlist**: Monitor potential assets, target buy prices, and live/stored quote status.
*   **Reports & Analytics**: Visualize your financial health with interactive charts.
*   **Money Lab**: Turn raw transaction history into financial weather, future-self forecasts, recurring leak detection, anomaly radar, budget pacing, and goal autopilot suggestions.
*   **Money Copilot Foundation**: Placeholder architecture for future RAG over transactions, budgets, goals, receipts, and user questions.
*   **Responsive UI**: A beautiful, modern interface built with Tailwind CSS that works seamlessly across all devices.

## Tech Stack

**Frontend:**
*   React
*   TypeScript
*   Vite
*   Tailwind CSS v4
*   React Router
*   React Hook Form + Zod (Validation)
*   Recharts (Data Visualization)
*   Axios

**Backend:**
*   Node.js
*   Express.js
*   TypeScript
*   Prisma ORM
*   PostgreSQL
*   JWT & Bcrypt (Security)
*   Alpha Vantage stock quote provider

## Getting Started

### Prerequisites
*   Node.js (v18+)
*   npm or yarn
*   Docker Desktop for local PostgreSQL

### 1. Clone the repository
```bash
git clone https://github.com/saisriman2004/Financial-Tracker.git
cd Financial-Tracker
```

### 2. Setup the Backend
```bash
docker compose up -d db

cd server
npm install

# Setup environment variables
cp .env.example .env
# Set JWT_SECRET in your .env file

# Setup the database
npx prisma db push
npx prisma generate

# (Optional) Seed the database with demo data
npm run seed

# Or do both setup steps at once
npm run setup:dev

# Start the development server
npm run dev
```

The API runs on `http://localhost:5001` by default. Set `PORT` to override it.
The seeded demo account is `demo@fintrack.com` with password `password123`.

### 3. Setup the Frontend
```bash
cd client
npm install

# Start the Vite development server
npm run dev
```

Set `VITE_API_URL` if your API is deployed somewhere other than `http://localhost:5001/api`.

## Stock Quotes

Live quote support is optional and disabled by default so the app never pretends to have live data without credentials.

For Alpha Vantage:

```env
STOCK_API_PROVIDER="alphavantage"
STOCK_API_KEY="your_alpha_vantage_key"
STOCK_QUOTE_CACHE_MINUTES=5
```

The backend exposes:

* `GET /api/stocks/status`
* `GET /api/stocks/quote/:symbol`

Portfolio and watchlist pages automatically use live/cached quotes when configured. When no key exists, they fall back to stored prices and label them honestly.

## Deployment

Use a hosted PostgreSQL database and deploy the frontend/backend separately.

### Backend Environment

Set these on Render, Railway, Fly.io, or your backend host:

```env
NODE_ENV="production"
PORT=5001
DATABASE_URL="postgresql://..."
JWT_SECRET="generate-a-long-random-secret"
CLIENT_URL="https://your-frontend-domain.com"
STOCK_API_PROVIDER="alphavantage"
STOCK_API_KEY="your_alpha_vantage_key"
STOCK_QUOTE_CACHE_MINUTES=5
```

Backend commands:

```bash
npm install
npm run migrate:deploy
npm run build
npm start
```

Health check:

```text
GET /health
```

### Frontend Environment

Set this on Vercel/Netlify:

```env
VITE_API_URL="https://your-backend-domain.com/api"
```

Frontend commands:

```bash
npm install
npm run build
```

Publish directory:

```text
client/dist
```

### Final Pre-Deployment Check

Run this before pushing/deploying:

```bash
cd server
npm run build
npm test

cd ../client
npm run build
npm test
```

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
