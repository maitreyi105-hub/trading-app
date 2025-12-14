import express from "express";
import { runFundManager } from "../controllers/fundManagerController.js";

const router = express.Router();

// POST /api/fundmanager
router.post("/", runFundManager);

export default router;
