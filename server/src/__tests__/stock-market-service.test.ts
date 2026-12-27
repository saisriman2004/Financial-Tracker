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

  it('prices crypto with the exchange-rate endpoint, cached apart from stocks', async () => {
    process.env.STOCK_API_PROVIDER = 'alphavantage';
    process.env.STOCK_API_KEY = 'test-key';
    findUnique.mockResolvedValue(null);
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ 'Realtime Currency Exchange Rate': { '5. Exchange Rate': '68500.25' } }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const { getStockQuote } = await import('../services/stockMarketService');
    const quote = await getStockQuote('btc', 'CRYPTO');

    expect(quote).toMatchObject({ enabled: true, symbol: 'BTC', price: 68500.25 });
    const url = fetchMock.mock.calls[0][0] as URL;
    expect(url.searchParams.get('function')).toBe('CURRENCY_EXCHANGE_RATE');
    expect(url.searchParams.get('from_currency')).toBe('BTC');
    expect(findUnique).toHaveBeenCalledWith({ where: { provider_symbol: { provider: 'alphavantage', symbol: 'CRYPTO:BTC' } } });
    expect(upsert).toHaveBeenCalledWith(expect.objectContaining({
      create: expect.objectContaining({ symbol: 'CRYPTO:BTC', price: 68500.25 }),
    }));
  });
});
