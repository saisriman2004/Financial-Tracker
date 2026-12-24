import 'dotenv/config';
import app from './app';
import { getStockProviderStatus } from './services/stockMarketService';
import { runMigrations, shouldAutoMigrate } from './utils/migrate';

const PORT = process.env.PORT || 5001;

const start = async () => {
  if (shouldAutoMigrate()) await runMigrations();

  const server = app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log('Stock provider status:', getStockProviderStatus());
  });
  server.on('error', (error: NodeJS.ErrnoException) => {
    console.error(error.code === 'EADDRINUSE' ? `Port ${PORT} is already in use. Stop the other server or set PORT.` : error);
    process.exit(1);
  });
};

start();
