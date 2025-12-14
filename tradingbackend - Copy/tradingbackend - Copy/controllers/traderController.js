import { traderAgent } from "../agents/trader/traderAgent.js";

export async function runTrader(req, res) {
  try {
    const { researcherOutput, riskPreference } = req.body;

    if (!researcherOutput) {
      return res.status(400).json({
        success: false,
        error: "Missing researcherOutput in request body"
      });
    }

    // FIXED LINE
    const traderDecision = await traderAgent(researcherOutput, riskPreference);

    return res.status(200).json({
      success: true,
      traderDecision
    });

  } catch (err) {
    console.error("Trader Controller Error:", err);
    return res.status(500).json({
      success: false,
      error: "Trader failed",
      details: err.message
    });
  }
}
