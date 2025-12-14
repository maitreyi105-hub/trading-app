import express from "express";
import { runPipelineSSE } from "../services/runPipelineSSE.js";

const router = express.Router();

router.get("/stream", async (req, res) => {
  const { ticker, date, riskPreference, email } = req.query;

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  const sendEvent = (event, data) => {
    res.write(`event: ${event}\n`);
    res.write(`data: ${JSON.stringify(data)}\n\n`);
  };

  try {
    await runPipelineSSE(
      { ticker, date, riskPreference, email },
      (event, payload) => sendEvent(event, payload)
    );

    sendEvent("done", { ok: true });
    res.end();

  } catch (err) {
    console.error("SSE Pipeline Error:", err);
    sendEvent("error", { message: err.message });
    res.end();
  }
});

export default router;
