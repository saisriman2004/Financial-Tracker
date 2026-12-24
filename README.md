# FinTrack Pro

A production-style full-stack personal finance and investment tracking platform built with React, TypeScript, Node.js, Express, Prisma, and PostgreSQL.

FinTrack Pro helps users manage transactions, budgets, savings goals, portfolio holdings, watchlists, and financial insights from a clean, responsive financial dashboard.

## Live Demo

Frontend: https://financial-tracker-two-fawn.vercel.app
Backend Health Check: https://financial-backend-f085.onrender.com/health

## Overview

FinTrack Pro is designed as a modern SaaS-style finance platform with a separated frontend, backend, and database architecture. The project focuses on secure authentication, structured financial data management, portfolio tracking, cached market quote integration, and deployment-ready engineering practices.

The application includes a React/Vite frontend, a Node.js/Express API, Prisma ORM for type-safe database access, PostgreSQL for persistence, and a hosted deployment using Vercel, Render, and Neon PostgreSQL.

## Preview

### Dashboard

The dashboard gives users a high-level view of income, expenses, balance, recent activity, portfolio value, and financial signals.

![Dashboard](docs/screenshots/dashboard.png)

### Transactions

The transactions page allows users to manage income and expense records with categorized financial activity.

![Transactions](docs/screenshots/transactions.png)

### Investment Portfolio

The portfolio page tracks asset quantities, average buy price, current value, cost basis, and unrealized profit or loss.

![Portfolio](docs/screenshots/portfolio.png)

### Reports & Analytics

The analytics section provides visual summaries of financial activity and helps users understand spending and performance trends.

![Analytics](docs/screenshots/analytics.png)

### Money Lab

Money Lab provides experimental financial intelligence features such as future projections, recurring leak detection, anomaly signals, budget risk indicators, and savings insights.

![Money Lab](docs/screenshots/money%20lab.png)

## Core Features

* JWT-based authentication and protected API routes
* Transaction tracking for income and expenses
* Budget management by spending category
* Savings goal tracking
* Investment portfolio tracking
* Asset watchlist support
* Cached external market quote integration
* Reports and visual analytics
* Money Lab financial insight dashboard
* Statement import from CSV, Excel (.xlsx) and PDF bank/card statements
* Personalized AI categorization that learns from your corrections
* Interactive monthly Spending Insights dashboard with AI-generated insights
* Money Copilot: an AI agent that answers questions from your real data
* Responsive dark-themed user interface
* Hosted frontend, backend, and database deployment

## Engineering Highlights

* Full-stack TypeScript architecture
* Modular Express API structure
* Prisma ORM for schema-driven database access
* PostgreSQL relational data modeling
* JWT authentication with password hashing
* Environment-based configuration for local and production environments
* Health check endpoint for backend availability monitoring
* Cached stock quote strategy to reduce external API calls
* Frontend/backend separation for scalable deployment
* Production deployment using managed cloud services

## Tech Stack

### Frontend

* React
* TypeScript
* Vite
* Tailwind CSS
* React Router
* Axios
* Recharts
* React Hook Form
* Zod

### Backend

* Node.js
* Express.js
* TypeScript
* Prisma ORM
* PostgreSQL
* JWT authentication
* Bcrypt password hashing
* Alpha Vantage quote integration

### Deployment

* Frontend: Vercel
* Backend: Render
* Database: Neon PostgreSQL

## Project Structure

```txt
Financial-Tracker/
├── client/              # React + Vite frontend
├── server/              # Express + Prisma backend
├── docs/screenshots/    # README screenshots
├── docker-compose.yml
└── README.md
```

## Local Development

### Prerequisites

* Node.js 18+
* npm
* Docker Desktop
* PostgreSQL database

### Clone the repository

```bash
git clone https://github.com/saisriman2004/Financial-Tracker.git
cd Financial-Tracker
```

### Start the database

```bash
docker compose up -d
```

### Set up the backend

```bash
cd server
npm install
cp .env.example .env
npx prisma db push
npx prisma generate
npm run seed
npm run dev
```

The backend runs locally on:

```txt
http://localhost:5001
```

### Set up the frontend

```bash
cd ../client
npm install
npm run dev
```

The frontend runs locally on:

```txt
http://localhost:5173
```

## AI Statement Import & Insights

### Import Statements (`/import`)

Upload a CSV, Excel or PDF statement (up to 10 MB). The server parses it in memory, never stores the file, and returns a preview to review before anything is saved:

* **Parsing**: header detection past any preamble, signed-amount or debit/credit columns, day-first vs month-first dates, and credit-card style exports where purchases are positive. PDF statements are read by AI when a key is set, otherwise by pattern matching.
* **Duplicate detection**: rows already imported (same day, type, amount and merchant) are flagged and unchecked.
* **Undo**: every import is a batch that can be removed in one click.

### Personalized categorization

Each row is categorized in priority order:

1. **Your rules**: merchants you have corrected before always use your category.
2. **Your history**: merchants you have categorized consistently are reused.
3. **AI (OpenAI)**: only for unknown merchants, with one request per merchant rather than per row. The prompt includes your custom categories and your own past decisions as examples.
4. **Keyword rules**: fallback when AI is off or fails.

Every correction (during import review, or by editing a transaction) becomes a rule for next time. When you edit a transaction you can also re-categorize all past transactions from that merchant.

### Spending Insights (`/insights`)

A month picker; KPI tiles; AI insight cards and suggestions; spending by category compared with last month and the 3-month average, with click-through to the transactions; cumulative spending pace against last month; a 6-month income vs spending trend; top merchants; and recurring charges. Transfers such as credit card payments are excluded from totals so spending is not counted twice.

### Money Copilot (`/money-copilot`)

A tool-using chat agent. It answers by calling read-only, user-scoped tools (monthly summary, transaction search, category trends, budgets and goals) and shows which queries and transactions it used.

### AI configuration and privacy

* Set `OPENAI_API_KEY` (and optionally `OPENAI_MODEL`, default `gpt-5.4-mini`) on the server. Without a key, import, categorization and insights keep working on rules and keywords, and Copilot shows how to enable it.
* Categorization sends transaction descriptions and amounts to OpenAI. Monthly insights send only aggregated numbers. Copilot sends your question and the results of the tools it calls.
* AI endpoints are rate limited per user, and monthly insights are cached for 30 minutes.

### API

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/imports/preview` | Upload (`multipart/form-data`, field `file`); parse and categorize without saving |
| POST | `/api/imports/commit` | Save reviewed rows and learn from category corrections |
| GET / DELETE | `/api/imports`, `/api/imports/:id` | List imports / undo an import |
| GET | `/api/categories` | Default and custom categories plus learned rules |
| PUT / DELETE | `/api/categories/rules/:id` | Edit or forget a learned rule |
| GET | `/api/analytics/months`, `/api/analytics/monthly?month=YYYY-MM` | Dashboard data |
| GET | `/api/analytics/transactions?month=&category=` | Category drill-down |
| GET | `/api/ai/status`, `/api/ai/insights?month=` | AI availability and monthly insights |
| POST | `/api/ai/chat` | Money Copilot |

## Environment Variables

### Backend

Create a `.env` file inside the `server` folder.

```env
PORT=5001
DATABASE_URL="postgresql://username:password@host:5432/database"
JWT_SECRET="your-long-secret-key"
NODE_ENV="development"

STOCK_API_PROVIDER="alphavantage"
STOCK_API_KEY="your-alpha-vantage-api-key"
STOCK_QUOTE_CACHE_MINUTES=5

# Optional: enables AI categorization, insights and Money Copilot
OPENAI_API_KEY="your-openai-api-key"
OPENAI_MODEL="gpt-5.4-mini"
```

### Frontend

For deployed frontend environments, set:

```env
VITE_API_URL="https://your-backend-domain.com/api"
```

## API Health Check

The backend exposes a health check endpoint:

```txt
GET /health
```

Example response:

```json
{
  "status": "ok",
  "service": "fintrack-api"
}
```

## Market Quote Behavior

FinTrack Pro supports optional external market quote data through Alpha Vantage. Quotes are cached in PostgreSQL to reduce unnecessary API calls and improve response speed.

If the quote provider is not configured, the application falls back to stored asset prices and labels the price source clearly in the UI.

This project does not provide real-time trading-grade market data.

## Deployment Architecture

The current deployment uses separated managed services:

```txt
Frontend  → Vercel
Backend   → Render
Database  → Neon PostgreSQL
```

This separation makes the application easier to deploy, debug, and scale independently.

### Backend Production Variables

```env
NODE_ENV="production"
DATABASE_URL="your-hosted-postgres-url"
JWT_SECRET="your-production-secret"
STOCK_API_PROVIDER="alphavantage"
STOCK_API_KEY="your-alpha-vantage-api-key"
STOCK_QUOTE_CACHE_MINUTES=5
OPENAI_API_KEY="your-openai-api-key"
OPENAI_MODEL="gpt-5.4-mini"
# Optional
AUTO_MIGRATE="false"   # opt out of migrations at startup
DEMO_ACCOUNT="false"   # opt out of the demo login
```

Pending database migrations are applied automatically when the API starts in production, so a deploy never runs new code against an old schema. Databases created earlier with `prisma db push` are detected and baselined first; existing data is kept. Set `AUTO_MIGRATE=false` to manage migrations yourself (`npm run migrate:deploy` in `server/`).

On startup the API also makes sure the demo login (`demo@fintrack.com` / `password123`) exists with a few months of sample data. Set `DEMO_ACCOUNT=false` to disable it.

`GET /health` reports whether the database is reachable and whether AI features are enabled.

### Frontend Production Variable

```env
VITE_API_URL="https://your-backend-domain.com/api"
VITE_CLERK_PUBLISHABLE_KEY="pk_live_..."   # optional, enables Clerk sign-in
```

## Authentication (Clerk)

Sign-in and sign-up use [Clerk](https://clerk.com) when it is configured. Clerk provides password rules and breached-password checks, brute-force protection, email verification, password reset, social logins and short-lived sessions.

* Set `CLERK_SECRET_KEY` on the server **and** `VITE_CLERK_PUBLISHABLE_KEY` on the client. Without both, the app falls back to its built-in email/password login (8+ character passwords, rate-limited).
* Each Clerk account is linked to one row in the `User` table (`clerkId`), so all data and relations stay in your own database. On first sign-in, an existing account with the same **verified** email is linked automatically and keeps its data.
* The demo account (`demo@fintrack.com`) keeps using the built-in login. When Clerk is on, it is the only account that can use password login on the API.
* The server verifies Clerk session tokens on every request (`authorizedParties` is taken from `CLIENT_URL`).

## Security Notes

* Environment files are ignored and should not be committed.
* API keys and database URLs should only be stored as deployment environment variables.
* Sign-in is handled by Clerk when configured; built-in passwords are hashed with bcrypt.
* Protected backend routes require a valid Clerk session or app JWT.
* Login and sign-up endpoints are rate-limited.
* Production secrets should be rotated if exposed during development.

## Roadmap

Planned improvements include:

* Email verification during account registration
* Password reset flow with secure one-time tokens
* Refresh token support for improved session management
* Role-based access control for future admin features
* CI/CD pipeline with automated build and test checks
* Request logging and production monitoring
* Error tracking and alerting
* Stronger request validation across older endpoints
* Migration from Render/Vercel deployment to AWS infrastructure
* AWS deployment using services such as ECS, App Runner, RDS, S3, CloudFront, and Route 53
* Infrastructure-as-code setup for repeatable cloud deployments
* Additional market data provider support
* Streaming Copilot responses and spending forecasts
* OCR for scanned (image-only) PDF statements
* Improved mobile responsiveness and accessibility

## AWS Migration Plan

A future production upgrade would move the current managed deployment to an AWS-based architecture:

```txt
Frontend CDN       → AWS S3 + CloudFront
Backend API        → AWS App Runner or ECS Fargate
Database           → Amazon RDS PostgreSQL
Secrets            → AWS Secrets Manager
Domain & DNS       → Route 53
Monitoring         → CloudWatch
CI/CD              → GitHub Actions + AWS deployment pipeline
```

This migration would improve production scalability, observability, and cloud engineering depth while keeping the current full-stack application architecture intact.

## License

This project is for educational and portfolio purposes. All rights reserved.
