import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import authRoutes from './routes/authRoutes';
import transactionRoutes from './routes/transactionRoutes';
import budgetRoutes from './routes/budgetRoutes';
import goalRoutes from './routes/goalRoutes';
import portfolioRoutes from './routes/portfolioRoutes';
import watchlistRoutes from './routes/watchlistRoutes';
import reportRoutes from './routes/reportRoutes';
import stockRoutes from './routes/stockRoutes';
import insightRoutes from './routes/insightRoutes';
import importRoutes from './routes/importRoutes';
import categoryRoutes from './routes/categoryRoutes';
import analyticsRoutes from './routes/analyticsRoutes';
import aiRoutes from './routes/aiRoutes';
import notificationRoutes from './routes/notificationRoutes';
import { errorHandler } from './middleware/errorMiddleware';
import { getAllowedOrigins, isAIEnabled, isProduction } from './utils/env';
import { prisma } from './prisma/client';



const app = express();
const allowedOrigins = getAllowedOrigins();

app.set('trust proxy', 1);
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || !isProduction || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
}));
// Mounted before the global JSON parser: it accepts file uploads and larger review payloads.
app.use('/api/imports', importRoutes);
app.use(express.json({ limit: '1mb' }));

app.use('/api/auth', authRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/budgets', budgetRoutes);
app.use('/api/goals', goalRoutes);
app.use('/api/portfolio', portfolioRoutes);
app.use('/api/watchlist', watchlistRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/stocks', stockRoutes);
app.use('/api/insights', insightRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/notifications', notificationRoutes);

app.get('/', (req, res) => {
  res.send('FinTrack Pro API is running...');
});

app.get('/health', async (req, res) => {
  let database: 'ok' | 'unreachable' = 'ok';
  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch {
    database = 'unreachable';
  }
  res.status(200).json({
    status: database === 'ok' ? 'ok' : 'degraded',
    service: 'fintrack-api',
    database,
    ai: isAIEnabled() ? 'enabled' : 'disabled',
    timestamp: new Date().toISOString(),
  });
});

app.use(errorHandler);

export default app;
