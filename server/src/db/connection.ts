import mongoose from 'mongoose';

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var __proofMongooseCache: MongooseCache | undefined;
}

const cache: MongooseCache = globalThis.__proofMongooseCache ?? {
  conn: null,
  promise: null,
};
globalThis.__proofMongooseCache = cache;

export async function connectDb(uri: string): Promise<typeof mongoose> {
  if (cache.conn && mongoose.connection.readyState === 1) {
    return cache.conn;
  }

  if (!cache.promise) {
    cache.promise = mongoose.connect(uri, {
      bufferCommands: false,
    });
  }

  try {
    cache.conn = await cache.promise;
    return cache.conn;
  } catch (err) {
    cache.promise = null;
    throw err;
  }
}

export async function disconnectDb(): Promise<void> {
  cache.conn = null;
  cache.promise = null;
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
