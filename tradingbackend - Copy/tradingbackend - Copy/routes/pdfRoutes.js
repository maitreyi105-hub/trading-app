import express from "express";
import { getUserHistory, getSingleHistory } from "../controllers/historyController.js";
import { generatePdf } from "../controllers/pdfController.js"; // ⭐ Add this

const router = express.Router();

router.get("/", getUserHistory);
router.get("/:id", getSingleHistory);

// ⭐ NEW PDF ROUTE
router.get("/:id/pdf", generatePdf);

export default router;
