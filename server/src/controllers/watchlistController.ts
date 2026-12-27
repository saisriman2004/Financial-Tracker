import { Response } from 'express';
import { prisma } from '../prisma/client';
import { AuthRequest } from '../middleware/authMiddleware';
import { assetKindOf, getOptionalStockQuote } from '../services/stockMarketService';
import { sendServerError } from '../utils/httpError';

const safeStockQuote = async (symbol: string, assetType?: string | null) => {
  try {
    return await getOptionalStockQuote(symbol, assetKindOf(assetType));
  } catch {
    return null;
  }
};

export const getWatchlist = async (req: AuthRequest, res: Response) => {
  try {
    const watchlistItems = await prisma.watchlistItem.findMany({
      where: { userId: req.user!.id },
    });

    const updatedItems = await Promise.all(
      watchlistItems.map(async (item) => {
        const quote = await safeStockQuote(item.symbol, item.assetType);
        const currentPrice = quote?.price ?? item.currentPrice;
        if (quote && quote.price !== item.currentPrice) {
          await prisma.watchlistItem.update({
            where: { id: item.id },
            data: { currentPrice: quote.price },
          });
        }
        return {
          ...item,
          currentPrice,
          priceSource: quote ? (quote.cached ? 'cached' : 'live') : 'stored',
          differenceFromTarget: item.targetBuyPrice 
            ? ((currentPrice - item.targetBuyPrice) / item.targetBuyPrice) * 100 
            : null,
        };
      })
    );

    res.status(200).json(updatedItems);
  } catch (error: any) {
    sendServerError(res, error);
  }
};

export const addWatchlistItem = async (req: AuthRequest, res: Response) => {
  try {
    const { symbol, assetName, assetType, targetBuyPrice, notes } = req.body;

    if (!symbol || !assetName || !assetType) {
      return res.status(400).json({ message: 'Symbol, asset name, and type are required' });
    }

    const targetPrice = targetBuyPrice === undefined || targetBuyPrice === null || targetBuyPrice === ''
      ? null
      : Number(targetBuyPrice);

    if (targetPrice !== null && (!Number.isFinite(targetPrice) || targetPrice < 0)) {
      return res.status(400).json({ message: 'Target price must be zero or greater' });
    }

    const quote = await safeStockQuote(symbol, assetType);
    const currentPrice = quote?.price ?? targetPrice ?? 0;

    const item = await prisma.watchlistItem.create({
      data: {
        userId: req.user!.id,
        symbol: symbol.toUpperCase(),
        assetName,
        assetType,
        targetBuyPrice: targetPrice,
        currentPrice,
        notes: notes ?? null,
      },
    });

    res.status(201).json(item);
  } catch (error: any) {
    sendServerError(res, error);
  }
};

export const deleteWatchlistItem = async (req: AuthRequest, res: Response) => {
  try {
    const id = String(req.params.id);
    const item = await prisma.watchlistItem.findUnique({ where: { id } });

    if (!item || item.userId !== req.user!.id) {
      return res.status(404).json({ message: 'Item not found' });
    }

    await prisma.watchlistItem.delete({ where: { id } });
    res.status(200).json({ id });
  } catch (error: any) {
    sendServerError(res, error);
  }
};
