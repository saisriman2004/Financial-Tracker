import 'dotenv/config';
import app from './app';
import { getStockProviderStatus } from './services/stockMarketService';
import { runMigrations, shouldAutoMigrate } from './utils/migrate';
import { prisma } from './prisma/client';
import { ensureDemoAccount, shouldEnsureDemoAccount } from './services/demo/demoAccount';

const PORT = process.env.PORT || 5001;

const start = async () => {
  const schemaReady = shouldAutoMigrate() ? await runMigrations() : true;
  if (schemaReady && shouldEnsureDemoAccount()) await ensureDemoAccount(prisma);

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
