import { MongoClient } from "mongodb";

const globalDb = globalThis as unknown as { portfolioMongo?: Promise<MongoClient> };

export async function getClient() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MongoDB is not configured.");
  if (!globalDb.portfolioMongo) {
    const client = new MongoClient(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 5000,
      timeoutMS: 10000,
    });
    globalDb.portfolioMongo = client.connect().catch((error) => {
      globalDb.portfolioMongo = undefined;
      throw error;
    });
  }
  return globalDb.portfolioMongo;
}
export async function getDb() {
  return (await getClient()).db(process.env.MONGODB_DB || "nisan_portfolio");
}
export async function ensureIndexes() {
  const db = await getDb();
  await Promise.all([
    db.collection("user").createIndex({ email: 1 }, { unique: true }),
    db.collection("session").createIndex({ token: 1 }, { unique: true }),
    db.collection("session").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    db.collection("session").createIndex({ userId: 1 }),
    db.collection("account").createIndex({ providerId: 1, accountId: 1 }, { unique: true }),
    db.collection("limits").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    db.collection("messages").createIndex({ createdAt: -1 }),
    db.collection("messages").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
  ]);
}
