console.log("server.js loaded");

import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectDB } from "./config/db.js";

import qwenHFRoute from "./routes/qwenHFRoute.js";
import analysisRoutes from "./routes/analysisRoutes.js";
import researcherRoute from "./routes/researcherRoute.js";
import traderRoute from "./routes/traderRoute.js";
import riskRoute from "./routes/riskRoute.js";
import fundManagerRoute from "./routes/fundManagerRoute.js";
import pipelineStreamRoute from "./routes/pipelineStreamRoute.js";
import historyRoutes from "./routes/historyRoutes.js";
import pdfRoutes from "./routes/pdfRoutes.js";  // ⭐ ADD THIS

dotenv.config();
console.log("HF_TOKEN present?", !!process.env.HF_TOKEN);

const app = express();
app.use(cors());
app.use(express.json());

// Connect DB
connectDB();

// Test root
app.get("/", (req, res) => {
  res.send("Backend server is running!");
});

// Qwen route
app.use("/api/qwenhf", qwenHFRoute);

// Analysis routes
app.use("/api", analysisRoutes);

// Researcher route
app.use("/api/researcher", researcherRoute);

// Trader route
app.use("/api/trader", traderRoute);

// Risk route
app.use("/api/risk", riskRoute);

// Fund manager route
app.use("/api/fundmanager", fundManagerRoute);

// ⭐ Only ONE pipeline route (SSE)
app.use("/api/pipeline", pipelineStreamRoute);

// History routes
app.use("/api/history", historyRoutes);
app.use("/api/history", pdfRoutes); 

const PORT = 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
