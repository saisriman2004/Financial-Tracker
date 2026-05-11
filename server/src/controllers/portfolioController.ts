import { Response } from 'express';
import { prisma } from '../prisma/client';
import { AuthRequest } from '../middleware/authMiddleware';
import { getMarketQuote } from '../services/marketDataService';

export const getPortfolio = async (req: AuthRequest, res: Response) => {
  try {
    const holdings = await prisma.portfolioHolding.findMany({
      where: { userId: req.user!.id },
    });

    // Update current prices dynamically
    const updatedHoldings = await Promise.all(
      holdings.map(async (holding) => {
        const currentPrice = await getMarketQuote(holding.symbol);
        return {
          ...holding,
          currentPrice,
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

    if (!symbol || !assetName || !assetType || !quantity || !averageBuyPrice) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const currentPrice = await getMarketQuote(symbol);

    const holding = await prisma.portfolioHolding.create({
      data: {
        userId: req.user!.id,
        symbol: symbol.toUpperCase(),
        assetName,
        assetType,
        quantity: parseFloat(quantity),
        averageBuyPrice: parseFloat(averageBuyPrice),
        currentPrice,
      },
    });

    // Automatically record a BUY transaction
    await prisma.portfolioTransaction.create({
      data: {
        userId: req.user!.id,
        type: 'BUY',
        symbol: symbol.toUpperCase(),
        quantity: parseFloat(quantity),
        price: parseFloat(averageBuyPrice),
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
        price: await getMarketQuote(holding.symbol),
        date: new Date(),
      }
    });

    await prisma.portfolioHolding.delete({ where: { id } });
    res.status(200).json({ id });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
