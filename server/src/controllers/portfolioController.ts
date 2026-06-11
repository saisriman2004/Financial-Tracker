import { Response } from 'express';
import { prisma } from '../prisma/client';
import { AuthRequest } from '../middleware/authMiddleware';
import { getOptionalStockQuote } from '../services/stockMarketService';

const safeStockQuote = async (symbol: string) => {
  try {
    return await getOptionalStockQuote(symbol);
  } catch {
    return null;
  }
};

export const getPortfolio = async (req: AuthRequest, res: Response) => {
  try {
    const holdings = await prisma.portfolioHolding.findMany({
      where: { userId: req.user!.id },
    });

    const updatedHoldings = await Promise.all(
      holdings.map(async (holding) => {
        const quote = await safeStockQuote(holding.symbol);
        const currentPrice = quote?.price ?? holding.currentPrice ?? holding.averageBuyPrice;
        if (quote && quote.price !== holding.currentPrice) {
          await prisma.portfolioHolding.update({
            where: { id: holding.id },
            data: { currentPrice: quote.price },
          });
        }
        return {
          ...holding,
          currentPrice,
          priceSource: quote ? (quote.cached ? 'cached' : 'live') : 'stored',
          marketValue: currentPrice * holding.quantity,
          costBasis: holding.averageBuyPrice * holding.quantity,
          unrealizedGainLoss: (currentPrice - holding.averageBuyPrice) * holding.quantity,
          unrealizedGainLossPercentage: ((currentPrice - holding.averageBuyPrice) / holding.averageBuyPrice) * 100,
        };
      })
    );

    res.status(200).json(updatedHoldings);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const addHolding = async (req: AuthRequest, res: Response) => {
  try {
    const { symbol, assetName, assetType, quantity, averageBuyPrice } = req.body;
    const parsedQuantity = Number(quantity);
    const parsedAverageBuyPrice = Number(averageBuyPrice);

    if (!symbol || !assetName || !assetType || quantity === undefined || averageBuyPrice === undefined) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    if (!Number.isFinite(parsedQuantity) || parsedQuantity <= 0) {
      return res.status(400).json({ message: 'Quantity must be a positive number' });
    }

    if (!Number.isFinite(parsedAverageBuyPrice) || parsedAverageBuyPrice < 0) {
      return res.status(400).json({ message: 'Average buy price must be zero or greater' });
    }

    const quote = await safeStockQuote(symbol);
    const currentPrice = quote?.price ?? parsedAverageBuyPrice;

    const holding = await prisma.portfolioHolding.create({
      data: {
        userId: req.user!.id,
        symbol: symbol.toUpperCase(),
        assetName,
        assetType,
        quantity: parsedQuantity,
        averageBuyPrice: parsedAverageBuyPrice,
        currentPrice,
      },
    });

    // Automatically record a BUY transaction
    await prisma.portfolioTransaction.create({
      data: {
        userId: req.user!.id,
        type: 'BUY',
        symbol: symbol.toUpperCase(),
        quantity: parsedQuantity,
        price: parsedAverageBuyPrice,
        date: new Date(),
      }
    });

    res.status(201).json(holding);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteHolding = async (req: AuthRequest, res: Response) => {
  try {
    const id = String(req.params.id);
    const holding = await prisma.portfolioHolding.findUnique({ where: { id } });

    if (!holding || holding.userId !== req.user!.id) {
      return res.status(404).json({ message: 'Holding not found' });
    }

    // Record SELL transaction before deleting
    await prisma.portfolioTransaction.create({
      data: {
        userId: req.user!.id,
        type: 'SELL',
        symbol: holding.symbol,
        quantity: holding.quantity,
        price: (await safeStockQuote(holding.symbol))?.price ?? holding.currentPrice,
        date: new Date(),
      }
    });

    await prisma.portfolioHolding.delete({ where: { id } });
    res.status(200).json({ id });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
