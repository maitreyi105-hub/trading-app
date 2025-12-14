import express from "express";
import { runResearcher } from "../controllers/researcherController.js";

const router = express.Router();

// POST /api/researcher
router.post("/", runResearcher);

export default router;
