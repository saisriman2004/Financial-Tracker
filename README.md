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
```

### Frontend Production Variable

```env
VITE_API_URL="https://your-backend-domain.com/api"
```

## Security Notes

* Environment files are ignored and should not be committed.
* API keys and database URLs should only be stored as deployment environment variables.
* Passwords are hashed before storage.
* Protected backend routes require JWT authentication.
* Production secrets should be rotated if exposed during development.

## Roadmap

Planned improvements include:

* Email verification during account registration
* Password reset flow with secure one-time tokens
* Refresh token support for improved session management
* Role-based access control for future admin features
* CI/CD pipeline with automated build and test checks
* Backend unit and integration test coverage
* Frontend component and route testing
* Request logging and production monitoring
* Error tracking and alerting
* API rate limiting and stronger request validation
* Migration from Render/Vercel deployment to AWS infrastructure
* AWS deployment using services such as ECS, App Runner, RDS, S3, CloudFront, and Route 53
* Infrastructure-as-code setup for repeatable cloud deployments
* Additional market data provider support
* More advanced financial insight and forecasting features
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
