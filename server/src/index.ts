import 'dotenv/config';
import app from './app';
import { getStockProviderStatus } from './services/stockMarketService';

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log('Stock provider status:', getStockProviderStatus());
});