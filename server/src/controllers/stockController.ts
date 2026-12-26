import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import { assetKindOf, getStockProviderStatus, getStockQuote } from '../services/stockMarketService';

export const getProviderStatus = async (req: AuthRequest, res: Response) => {
  res.status(200).json(getStockProviderStatus());
};

export const getQuote = async (req: AuthRequest, res: Response) => {
  try {
    const quote = await getStockQuote(String(req.params.symbol || ''), assetKindOf(String(req.query.type || '')));
    if (!quote.enabled) {
      return res.status(503).json(quote);
    }
    res.status(200).json(quote);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};
