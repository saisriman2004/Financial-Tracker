# FinTrack Pro 📊

> A modern, production-ready full-stack personal finance and investment tracking platform.

![FinTrack Pro Demo](./client/public/vite.svg)

FinTrack Pro is a comprehensive SaaS application designed to help users take control of their financial future. It provides tools to track daily transactions, manage monthly budgets, set savings goals, and monitor investment portfolios.

## Features ✨

*   **Robust Authentication**: Secure JWT-based user authentication and authorization.
*   **Transaction Management**: Add, edit, and categorize daily income and expenses.
*   **Budgeting**: Set and monitor monthly spending limits by category with progress tracking.
*   **Savings Goals**: Create personalized savings goals and track your progress over time.
*   **Investment Portfolio**: Track stocks, ETFs, and crypto with real-time market value calculations and unrealized gain/loss tracking.
*   **Watchlist**: Keep an eye on potential assets and set target buy prices.
*   **Reports & Analytics**: Visualize your financial health with interactive charts.
*   **Money Lab**: Turn raw transaction history into financial weather, future-self forecasts, recurring leak detection, anomaly radar, budget pacing, and goal autopilot suggestions.
*   **Responsive UI**: A beautiful, modern interface built with Tailwind CSS that works seamlessly across all devices.

## Tech Stack 🛠️

**Frontend:**
*   React 18
*   TypeScript
*   Vite
*   Tailwind CSS v4
*   React Router v6
*   React Hook Form + Zod (Validation)
*   Recharts (Data Visualization)
*   Axios

**Backend:**
*   Node.js
*   Express.js
*   TypeScript
*   Prisma ORM
*   SQLite (Local Development) / PostgreSQL (Production ready)
*   JWT & Bcrypt (Security)

## Getting Started 🚀

### Prerequisites
*   Node.js (v18+)
*   npm or yarn

### 1. Clone the repository
```bash
git clone https://github.com/saisriman2004/Financial-Tracker.git
cd Financial-Tracker
```

### 2. Setup the Backend
```bash
cd server
npm install

# Setup environment variables
cp .env.example .env
# Make sure to set a JWT_SECRET in your .env file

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

## Deployment 🌐

The application is architected to be easily deployed to modern cloud platforms:

1.  **Frontend (Vercel/Netlify)**: Connect your repository and set the root directory to `client`. Use `npm run build` as the build command.
2.  **Backend (Render/Heroku/Railway)**: Connect your repository and set the root directory to `server`. Make sure to set up a PostgreSQL database and provide the `DATABASE_URL` and `JWT_SECRET` environment variables. Run `npm run build` followed by `npm start`.

## License 📄

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
