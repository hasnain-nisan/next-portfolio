import { MongoServerError, type Db } from "mongodb";
import type { Portfolio } from "./schema";
import { HttpError } from "./http";

export type PortfolioDocument = {
  _id: string;
  content: Portfolio;
  revision: number;
  updatedAt: Date;
  updatedBy: string;
};
export async function saveContent(db: Db, content: Portfolio, revision: number, userId: string) {
  const collection = db.collection<PortfolioDocument>("portfolio");
  const updatedAt = new Date();
  try {
    const doc = await collection.findOneAndUpdate(
      { _id: "main", revision },
      { $set: { content, updatedAt, updatedBy: userId }, $inc: { revision: 1 } },
      { upsert: revision === 0, returnDocument: "after" },
    );
    if (!doc)
      throw new HttpError(409, "Content changed in another session. Reload before saving again.");
    return doc;
  } catch (error) {
    if (error instanceof MongoServerError && error.code === 11000)
      throw new HttpError(409, "Content changed in another session. Reload before saving again.");
    throw error;
  }
}
