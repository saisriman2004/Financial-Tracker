import { beforeEach, describe, expect, it, vi } from 'vitest';

const findUnique = vi.fn();
const upsert = vi.fn();

vi.mock('../prisma/client', () => ({
  prisma: {
    stockQuoteCache: {
      findUnique,
      upsert,
    },
  },
}));

describe('stockMarketService', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
    delete process.env.STOCK_API_PROVIDER;
    delete process.env.STOCK_API_KEY;
    delete process.env.STOCK_QUOTE_CACHE_MINUTES;
    vi.unstubAllGlobals();
  });

  it('returns a disabled state when no provider key is configured', async () => {
    const { getStockQuote } = await import('../services/stockMarketService');

    const quote = await getStockQuote('aapl');

    expect(quote).toMatchObject({
      enabled: false,
      symbol: 'AAPL',
      price: null,
    });
  });

  it('returns cached quotes before calling the provider', async () => {
    process.env.STOCK_API_PROVIDER = 'alphavantage';
    process.env.STOCK_API_KEY = 'test-key';
    findUnique.mockResolvedValue({
      provider: 'alphavantage',
      symbol: 'AAPL',
      price: 188.5,
      currency: 'USD',
      fetchedAt: new Date(),
    });
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    const { getStockQuote } = await import('../services/stockMarketService');
    const quote = await getStockQuote('AAPL');

    expect(quote).toMatchObject({
      enabled: true,
      symbol: 'AAPL',
      price: 188.5,
      cached: true,
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('fetches and stores Alpha Vantage quotes when cache is stale', async () => {
    process.env.STOCK_API_PROVIDER = 'alphavantage';
    process.env.STOCK_API_KEY = 'test-key';
    findUnique.mockResolvedValue(null);
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        'Global Quote': {
          '05. price': '192.34',
        },
      }),
    }));

    const { getStockQuote } = await import('../services/stockMarketService');
    const quote = await getStockQuote('msft');

    expect(quote).toMatchObject({
      enabled: true,
      symbol: 'MSFT',
      price: 192.34,
      cached: false,
    });
    expect(upsert).toHaveBeenCalledWith(expect.objectContaining({
      create: expect.objectContaining({ symbol: 'MSFT', price: 192.34 }),
    }));
  });
});
