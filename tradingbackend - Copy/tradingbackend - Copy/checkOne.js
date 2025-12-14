import { connectDB, db } from "./config/db.js";

console.log("Starting DB test...");

await connectDB();

console.log("Connected. Fetching document...");

const doc = await db
  .collection("fundamental_indicators")
  .findOne({ ticker: "AAPL" });

console.log("RESULT:");
console.log(doc);
