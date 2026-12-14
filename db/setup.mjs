// Creates the MongoDB indexes that keep the lists fast. Run with: npm run db:setup
// Safe to run again: an index that already exists is left as it is.
// The collections themselves are created by MongoDB on the first insert.
import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.MONGODB_URI);
const db = client.db("discuz");

await db.collection("topics").createIndex({ createdAt: -1 }); // newest questions first
await db.collection("comments").createIndex({ topicId: 1, createdAt: 1 }); // one topic's comments, oldest first

await client.close();
console.log("Database is ready.");
