import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/authRoutes';
import transactionRoutes from './routes/transactionRoutes';
import budgetRoutes from './routes/budgetRoutes';
import goalRoutes from './routes/goalRoutes';
import portfolioRoutes from './routes/portfolioRoutes';
import watchlistRoutes from './routes/watchlistRoutes';
import reportRoutes from './routes/reportRoutes';
import stockRoutes from './routes/stockRoutes';
import insightRoutes from './routes/insightRoutes';
import { errorHandler } from './middleware/errorMiddleware';

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/budgets', budgetRoutes);
app.use('/api/goals', goalRoutes);
app.use('/api/portfolio', portfolioRoutes);
app.use('/api/watchlist', watchlistRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/stocks', stockRoutes);
app.use('/api/insights', insightRoutes);

app.get('/', (req, res) => {
  res.send('FinTrack Pro API is running...');
});

app.use(errorHandler);

export default app;
