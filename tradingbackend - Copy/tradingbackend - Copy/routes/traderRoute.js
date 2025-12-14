import express from "express";
import { runTrader } from "../controllers/traderController.js";

const router = express.Router();

// POST /api/trader
router.post("/", runTrader);

export default router;
