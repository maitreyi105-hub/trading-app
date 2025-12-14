import express from "express";
import {
  getFundamentalAnalysis,
  getTechnicalAnalysis,
  getNewsAnalysis,
  getSentimentAnalysis
} from "../controllers/analysisController.js";

const router = express.Router();

router.post("/fundamental", getFundamentalAnalysis);
router.post("/technical", getTechnicalAnalysis);
router.post("/news", getNewsAnalysis);
router.post("/sentiment", getSentimentAnalysis);


export default router;
