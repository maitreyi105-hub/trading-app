import { connectDB, db } from "./config/db.js";

await connectDB();

const admin = db.db.admin();
const result = await admin.listDatabases();

console.log("DATABASES:");
console.log(result);
