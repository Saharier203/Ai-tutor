import { createApp } from './app';
import { connectDatabase, disconnectDatabase } from './config/database';
import { loadEnv } from './config/env';
import { registerGracefulShutdown } from './shutdown';

const SHUTDOWN_TIMEOUT_MS = 10000;

async function main(): Promise<void> {
  const config = loadEnv();

  await connectDatabase(config.mongodbUri);
  console.log('Connected to MongoDB');

  const app = createApp(config);
  const server = app.listen(config.port, () => {
    console.log(`Server listening on port ${config.port} (${config.nodeEnv})`);
  });

  registerGracefulShutdown(server, {
    cleanup: disconnectDatabase,
    timeoutMs: SHUTDOWN_TIMEOUT_MS,
  });
}

main().catch((err: unknown) => {
  const message = err instanceof Error ? err.message : String(err);
  console.error(`Failed to start server: ${message}`);
  process.exit(1);
});
