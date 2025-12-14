import express from "express";
import { runRisk } from "../controllers/riskController.js";

const router = express.Router();

// POST /api/risk
router.post("/", runRisk);

export default router;
