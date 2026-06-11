import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import { getStockQuote } from '../services/stockMarketService';

export const getQuote = async (req: AuthRequest, res: Response) => {
  try {
    const quote = await getStockQuote(String(req.params.symbol || ''));
    if (!quote.enabled) {
      return res.status(503).json(quote);
    }
    res.status(200).json(quote);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};
