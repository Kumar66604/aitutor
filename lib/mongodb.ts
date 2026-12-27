import mongoose from "mongoose";

const uri = process.env.MONGODB_URI;

type CachedConnection = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

const globalWithMongo = globalThis as typeof globalThis & {
  __astegonMongo?: CachedConnection;
};

const cached = globalWithMongo.__astegonMongo ?? { conn: null, promise: null };
globalWithMongo.__astegonMongo = cached;

export async function connectToDatabase() {
  if (!uri) throw new Error("MONGODB_URI is not configured. Add it to .env.local.");
  if (cached.conn) return cached.conn;
  if (!cached.promise) cached.promise = mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  cached.conn = await cached.promise;
  return cached.conn;
}
