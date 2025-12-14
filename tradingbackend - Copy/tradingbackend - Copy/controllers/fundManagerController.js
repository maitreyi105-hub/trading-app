import { fundManagerAgent } from "../agents/fundManager/fundManagerAgent.js";

export async function runFundManager(req, res) {
  try {
    const { riskAnalysis, traderDecision, researcherOutput, userRiskPreference } = req.body;

    if (!riskAnalysis || !traderDecision || !researcherOutput) {
      return res.status(400).json({
        success: false,
        error: "Missing riskAnalysis, traderDecision, or researcherOutput"
      });
    }

    // FIXED: await works now
    const fm = await fundManagerAgent(
      riskAnalysis,
      traderDecision,
      researcherOutput,
      userRiskPreference
    );

    return res.status(200).json({
      success: true,
      fundManagerDecision: fm
    });

  } catch (err) {
    console.error("Fund Manager Error:", err);
    res.status(500).json({
      success: false,
      error: "Fund Manager failed",
      details: err.message
    });
  }
}
