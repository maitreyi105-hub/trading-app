import { connectDB, db } from "./config/db.js";

await connectDB();

console.log("Connected. Listing collections...");

const collections = await db.db.listCollections().toArray();

console.log("COLLECTIONS:");
console.log(collections);
