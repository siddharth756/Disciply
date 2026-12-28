import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../../server/src/app.js';
import { connectDb, disconnectDb } from '../../server/src/db/connection.js';
import { HabitModel } from '../../server/src/models/Habit.js';
import { LogModel } from '../../server/src/models/Log.js';
import { RateLimitModel } from '../../server/src/models/RateLimit.js';
import { UserModel } from '../../server/src/models/User.js';

async function main() {
  if (process.platform === 'win32' && !process.env.MONGOMS_VERSION) {
    process.env.MONGOMS_VERSION = '7.0.14';
  }
  const mongod = await MongoMemoryServer.create();
  await connectDb(mongod.getUri());
  await Promise.all([
    UserModel.syncIndexes(),
    HabitModel.syncIndexes(),
    LogModel.syncIndexes(),
    RateLimitModel.syncIndexes(),
  ]);

  const app = createApp();
  const port = Number(process.env.PORT ?? 4000);
  const server = app.listen(port, () => {
    console.log(`[e2e-server] listening on http://localhost:${port}`);
  });

  const shutdown = async () => {
    server.close();
    await disconnectDb();
    await mongod.stop();
    process.exit(0);
  };

  process.on('SIGINT', () => void shutdown());
  process.on('SIGTERM', () => void shutdown());
}

main().catch((err) => {
  console.error('[e2e-server] failed:', err);
  process.exit(1);
});
