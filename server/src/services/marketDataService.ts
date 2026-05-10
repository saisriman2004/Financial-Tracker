// Mock market data service for Phase 3
// In a real application, you would connect this to Alpha Vantage, Finnhub, or similar

const MOCK_PRICES: Record<string, number> = {
  'AAPL': 175.50,
  'MSFT': 420.20,
  'TSLA': 180.40,
  'NVDA': 880.10,
  'AMZN': 175.00,
  'GOOGL': 155.20,
  'SPY': 510.30,
  'VOO': 470.50,
  'BTC': 68500.00,
  'ETH': 3500.00,
};

export const getMarketQuote = async (symbol: string): Promise<number> => {
  const upperSymbol = symbol.toUpperCase();
  
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 300));
  
  if (MOCK_PRICES[upperSymbol]) {
    // Add some random fluctuation for realism (+/- 1%)
    const fluctuation = 1 + (Math.random() * 0.02 - 0.01);
    return parseFloat((MOCK_PRICES[upperSymbol] * fluctuation).toFixed(2));
  }
  
  // Fallback for unknown symbols
  return 100.00;
};
