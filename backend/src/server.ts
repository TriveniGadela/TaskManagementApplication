
import dns from 'node:dns';
import http from 'http';
import { createApp } from './app';
import { connectDatabase, disconnectDatabase } from './config/database';
import { env } from './config/env';

// Fix DNS resolution for MongoDB Atlas
dns.setServers(['8.8.8.8', '1.1.1.1']);

async function bootstrap() {
  await connectDatabase();

  const app = createApp();
  const server = http.createServer(app);

  server.listen(env.PORT, () => {
    console.info(
      `[SERVER] TaskFlow API running on http://localhost:${env.PORT} (${env.NODE_ENV})`
    );
  });

  const shutdown = async (signal: string) => {
    console.info(`[SERVER] ${signal} received. Closing server...`);
    server.close(async () => {
      await disconnectDatabase();
      console.info('[SERVER] Shutdown complete.');
      process.exit(0);
    });
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}

bootstrap().catch((err) => {
  console.error('[BOOTSTRAP ERROR]', err instanceof Error ? err.message : err);
  process.exit(1);
});
