import { riskAgent } from "../agents/risk/riskAgent.js";

export async function runRisk(req, res) {
  try {
    const { traderDecision } = req.body;

    if (!traderDecision) {
      return res.status(400).json({
        success: false,
        error: "Missing traderDecision in request body"
      });
    }

    const result = await riskAgent(traderDecision);

    return res.status(200).json({
      success: true,
      riskAnalysis: result.allPersonas
    });

  } catch (err) {
    console.error("Risk Controller Error:", err);
    return res.status(500).json({
      success: false,
      error: "Risk Agent failed",
      details: err.message
    });
  }
}
