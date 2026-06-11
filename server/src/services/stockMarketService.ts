import { prisma } from '../prisma/client';

type QuoteResult =
  | {
      enabled: true;
      symbol: string;
      provider: string;
      price: number;
      currency: string;
      cached: boolean;
      fetchedAt: string;
    }
  | {
      enabled: false;
      symbol: string;
      provider: string;
      price: null;
      currency: string;
      cached: false;
      fetchedAt: string;
      message: string;
    };

const CACHE_TTL_MS = 5 * 60 * 1000;

const normalizeSymbol = (symbol: string) => symbol.trim().toUpperCase();

const fetchAlphaVantageQuote = async (symbol: string, apiKey: string) => {
  const url = new URL('https://www.alphavantage.co/query');
  url.searchParams.set('function', 'GLOBAL_QUOTE');
  url.searchParams.set('symbol', symbol);
  url.searchParams.set('apikey', apiKey);

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Stock quote provider request failed');
  }

  const data = (await response.json()) as {
    'Global Quote'?: {
      '05. price'?: string;
    };
  };
  const price = Number(data['Global Quote']?.['05. price']);

  if (!Number.isFinite(price) || price <= 0) {
    throw new Error('Stock quote provider returned no price for this symbol');
  }

  return price;
};

export const getStockQuote = async (symbol: string): Promise<QuoteResult> => {
  const normalized = normalizeSymbol(symbol);
  const provider = (process.env.STOCK_API_PROVIDER || 'disabled').toLowerCase();
  const apiKey = process.env.STOCK_API_KEY;
  const now = new Date();

  if (!normalized) {
    throw new Error('Symbol is required');
  }

  if (!apiKey || provider === 'disabled') {
    return {
      enabled: false,
      symbol: normalized,
      provider,
      price: null,
      currency: 'USD',
      cached: false,
      fetchedAt: now.toISOString(),
      message: 'Stock quotes are disabled. Set STOCK_API_PROVIDER and STOCK_API_KEY to enable live quotes.',
    };
  }

  const cached = await prisma.stockQuoteCache.findUnique({
    where: {
      provider_symbol: {
        provider,
        symbol: normalized,
      },
    },
  });

  if (cached && now.getTime() - cached.fetchedAt.getTime() < CACHE_TTL_MS) {
    return {
      enabled: true,
      symbol: normalized,
      provider,
      price: cached.price,
      currency: cached.currency,
      cached: true,
      fetchedAt: cached.fetchedAt.toISOString(),
    };
  }

  if (provider !== 'alphavantage') {
    throw new Error(`Unsupported stock API provider: ${provider}`);
  }

  const price = await fetchAlphaVantageQuote(normalized, apiKey);
  const quote: Extract<QuoteResult, { enabled: true }> = {
    enabled: true,
    symbol: normalized,
    provider,
    price,
    currency: 'USD',
    cached: false,
    fetchedAt: now.toISOString(),
  };

  await prisma.stockQuoteCache.upsert({
    where: {
      provider_symbol: {
        provider,
        symbol: normalized,
      },
    },
    update: {
      price,
      currency: quote.currency,
      fetchedAt: now,
    },
    create: {
      provider,
      symbol: normalized,
      price,
      currency: quote.currency,
      fetchedAt: now,
    },
  });

  return quote;
};

export const getOptionalStockPrice = async (symbol: string) => {
  const quote = await getStockQuote(symbol);
  return quote.enabled ? quote.price : null;
};
