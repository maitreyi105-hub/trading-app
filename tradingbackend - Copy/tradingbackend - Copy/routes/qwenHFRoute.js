import express from "express";
import { askQwen } from "../services/qwenHF.js";

const router = express.Router();

router.post("/ask", async (req, res) => {
  try {
    const { prompt } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required" });
    }

    const answer = await askQwen(prompt);
    res.json({ answer });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
