import { researcherAgent } from "../agents/researcher/researcherAgent.js";

export async function runResearcher(req, res) {
  try {
    const {
      fundamentalReport,
      sentimentReport,
      newsReport,
      technicalReport,
      ticker,
      analysisDate
    } = req.body;

    if (!fundamentalReport || !sentimentReport || !newsReport || !technicalReport || !ticker || !analysisDate) {
      return res.status(400).json({
        error: "Missing fields. Required: ticker, analysisDate, and all four analyst reports."
      });
    }

    const result = await researcherAgent(
      { fundamentalReport, sentimentReport, newsReport, technicalReport },
      ticker,
      analysisDate
    );

    res.status(200).json({
      success: true,
      researcherOutput: result
    });

  } catch (err) {
    console.error("Researcher Controller Error:", err);
    return res.status(500).json({
      error: "Researcher failed",
      details: err.message
    });
  }
}
