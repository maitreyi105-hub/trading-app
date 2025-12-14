import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import Memory from "./models/Memory.js";
import { getMemory } from "./utils/getMemory.js";

async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("DB connected");
  } catch (err) {
    console.error("DB error:", err);
  }
}

async function test() {
  await connectDB();

  const result = await getMemory("TEST", "2025-12-11");
  console.log("Memory results:", result);

  process.exit();
}

test();
