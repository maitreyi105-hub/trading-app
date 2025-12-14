// routes/historyRoutes.js

import express from "express";
import { getSingleHistory, getUserHistory } from "../controllers/historyController.js";

const router = express.Router();

// Get all reports for a specific email
router.get("/", getUserHistory);

// Get single report by ID
router.get("/:id", getSingleHistory);

export default router;
