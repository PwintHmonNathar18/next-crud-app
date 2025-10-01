import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error("❌ MONGODB_URI is not set in environment variables");
}

/**
 * Reuse the cached connection in dev/prod to avoid
 * opening multiple connections with hot reloads.
 */
let cached = global._mongoose;
if (!cached) cached = global._mongoose = { conn: null, promise: null };

export async function connectDB() {
  if (cached.conn) return cached.conn;
  if (!cached.promise) {
    cached.promise = mongoose
      .connect(MONGODB_URI, { dbName: undefined })
      .then((m) => m.connection);
  }
  cached.conn = await cached.promise;
  return cached.conn;
}
