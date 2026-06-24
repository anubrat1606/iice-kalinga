import mongoose from "mongoose";

const MONGODB_URL = process.env.MONGODB_URL?.trim();

/**
 * Thrown when a DB-backed route runs without MONGODB_URL configured.
 * The app's seed-data UI works without a database; live persistence
 * activates the moment MONGODB_URL is set in the environment.
 */
export class DbNotConfiguredError extends Error {
  constructor() {
    super("MONGODB_URL is not set — database features are inactive.");
    this.name = "DbNotConfiguredError";
  }
}

export function isDbConfigured() {
  return Boolean(MONGODB_URL);
}

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

// Cache the connection across HMR reloads (dev) and warm lambdas (prod).
const globalForMongoose = globalThis as unknown as { _mongooseCache?: MongooseCache };
const cached: MongooseCache = globalForMongoose._mongooseCache ?? { conn: null, promise: null };
globalForMongoose._mongooseCache = cached;

export async function connectDB() {
  if (!MONGODB_URL) throw new DbNotConfiguredError();
  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URL, {
      bufferCommands: false,
      serverSelectionTimeoutMS: 8000,
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (err) {
    cached.promise = null;
    throw err;
  }
  return cached.conn;
}
