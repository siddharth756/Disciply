import { createApp } from './app.js';
import { env } from './config/env.js';
import { connectDb } from './db/connection.js';

const app = createApp();

async function start(): Promise<void> {
  await connectDb(env.MONGODB_URI);
  app.listen(env.PORT, () => {
    console.log(`[proof-api] listening on http://localhost:${env.PORT} (${env.NODE_ENV})`);
  });
}

if (!process.env.VERCEL) {
  start().catch((err) => {
    console.error('[proof-api] Failed to start:', err);
    process.exit(1);
  });
}

export default app;
