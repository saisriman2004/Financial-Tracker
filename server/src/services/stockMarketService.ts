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
      message?: string;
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

const DEFAULT_CACHE_TTL_MS = 5 * 60 * 1000;

const normalizeSymbol = (symbol: string) => symbol.trim().toUpperCase();

const getProvider = () => (process.env.STOCK_API_PROVIDER || 'disabled').toLowerCase();
const getApiKey = () => process.env.STOCK_API_KEY?.trim();
const getCacheTtlMs = () => {
  const ttlMinutes = Number(process.env.STOCK_QUOTE_CACHE_MINUTES ?? 5);
  return Number.isFinite(ttlMinutes) && ttlMinutes > 0 ? ttlMinutes * 60 * 1000 : DEFAULT_CACHE_TTL_MS;
};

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
    Note?: string;
    Information?: string;
    'Error Message'?: string;
  };

  if (data.Note || data.Information) {
    throw new Error(data.Note || data.Information);
  }

  if (data['Error Message']) {
    throw new Error(data['Error Message']);
  }

  const price = Number(data['Global Quote']?.['05. price']);

  if (!Number.isFinite(price) || price <= 0) {
    throw new Error('Stock quote provider returned no price for this symbol');
  }

  return price;
};

export const getStockProviderStatus = () => {
  const provider = getProvider();
  const apiKey = getApiKey();
  return {
    provider,
    enabled: provider !== 'disabled' && Boolean(apiKey),
    cacheMinutes: Math.round(getCacheTtlMs() / 60000),
    supportedProviders: ['alphavantage'],
  };
};

// Crypto is priced with the exchange-rate endpoint (BTC → USD), never as a stock ticker.
const fetchAlphaVantageCryptoQuote = async (symbol: string, apiKey: string) => {
  const url = new URL('https://www.alphavantage.co/query');
  url.searchParams.set('function', 'CURRENCY_EXCHANGE_RATE');
  url.searchParams.set('from_currency', symbol);
  url.searchParams.set('to_currency', 'USD');
  url.searchParams.set('apikey', apiKey);

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Crypto quote provider request failed');
  }

  const data = (await response.json()) as {
    'Realtime Currency Exchange Rate'?: { '5. Exchange Rate'?: string };
    Note?: string;
    Information?: string;
    'Error Message'?: string;
  };
  if (data.Note || data.Information || data['Error Message']) {
    throw new Error(data.Note || data.Information || data['Error Message']);
  }
  const price = Number(data['Realtime Currency Exchange Rate']?.['5. Exchange Rate']);
  if (!Number.isFinite(price) || price <= 0) {
    throw new Error('Crypto quote provider returned no price for this symbol');
  }
  return price;
};

export type AssetKind = 'STOCK' | 'CRYPTO';

/** Crypto assets are priced differently; everything else (stocks, ETFs) uses stock quotes. */
export const assetKindOf = (assetType?: string | null): AssetKind =>
  String(assetType || '').toUpperCase() === 'CRYPTO' ? 'CRYPTO' : 'STOCK';

export const getStockQuote = async (symbol: string, kind: AssetKind = 'STOCK'): Promise<QuoteResult> => {
  const normalized = normalizeSymbol(symbol);
  const provider = getProvider();
  const apiKey = getApiKey();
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
      message: 'Stock quotes are disabled. Set STOCK_API_PROVIDER=alphavantage and STOCK_API_KEY to enable live quotes.',
    };
  }

  if (provider !== 'alphavantage') {
    throw new Error(`Unsupported stock API provider: ${provider}`);
  }

  // Separate cache entries so a stock and a coin with the same ticker never collide.
  const cacheSymbol = kind === 'CRYPTO' ? `CRYPTO:${normalized}` : normalized;
  const cached = await prisma.stockQuoteCache.findUnique({
    where: {
      provider_symbol: {
        provider,
        symbol: cacheSymbol,
      },
    },
  });

  if (cached && now.getTime() - cached.fetchedAt.getTime() < getCacheTtlMs()) {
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

  const price =
    kind === 'CRYPTO'
      ? await fetchAlphaVantageCryptoQuote(normalized, apiKey)
      : await fetchAlphaVantageQuote(normalized, apiKey);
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
        symbol: cacheSymbol,
      },
    },
    update: {
      price,
      currency: quote.currency,
      fetchedAt: now,
    },
    create: {
      provider,
      symbol: cacheSymbol,
      price,
      currency: quote.currency,
      fetchedAt: now,
    },
  });

  return quote;
};

export const getOptionalStockPrice = async (symbol: string, kind: AssetKind = 'STOCK') => {
  const quote = await getStockQuote(symbol, kind);
  return quote.enabled ? quote.price : null;
};

export const getOptionalStockQuote = async (symbol: string, kind: AssetKind = 'STOCK') => {
  const quote = await getStockQuote(symbol, kind);
  return quote.enabled ? quote : null;
};
