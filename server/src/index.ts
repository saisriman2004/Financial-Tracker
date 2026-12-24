import 'dotenv/config';
import app from './app';
import { getStockProviderStatus } from './services/stockMarketService';
import { runMigrations, shouldAutoMigrate } from './utils/migrate';

const PORT = process.env.PORT || 5001;

const start = async () => {
  if (shouldAutoMigrate()) await runMigrations();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log('Stock provider status:', getStockProviderStatus());
  });
};

start();
