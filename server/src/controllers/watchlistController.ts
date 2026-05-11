import { Response } from 'express';
import { prisma } from '../prisma/client';
import { AuthRequest } from '../middleware/authMiddleware';
import { getMarketQuote } from '../services/marketDataService';

export const getWatchlist = async (req: AuthRequest, res: Response) => {
  try {
    const watchlistItems = await prisma.watchlistItem.findMany({
      where: { userId: req.user!.id },
    });

    const updatedItems = await Promise.all(
      watchlistItems.map(async (item) => {
        const currentPrice = await getMarketQuote(item.symbol);
        return {
          ...item,
          currentPrice,
          differenceFromTarget: item.targetBuyPrice 
            ? ((currentPrice - item.targetBuyPrice) / item.targetBuyPrice) * 100 
            : null,
        };
      })
    );

    res.status(200).json(updatedItems);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const addWatchlistItem = async (req: AuthRequest, res: Response) => {
  try {
    const { symbol, assetName, assetType, targetBuyPrice, notes } = req.body;

    if (!symbol || !assetName || !assetType) {
      return res.status(400).json({ message: 'Symbol, asset name, and type are required' });
    }

    const currentPrice = await getMarketQuote(symbol);

    const item = await prisma.watchlistItem.create({
      data: {
        userId: req.user!.id,
        symbol: symbol.toUpperCase(),
        assetName,
        assetType,
        targetBuyPrice: targetBuyPrice ? parseFloat(targetBuyPrice) : null,
        currentPrice,
        notes: notes || null,
      },
    });

    res.status(201).json(item);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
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
    res.status(500).json({ message: error.message });
  }
};
