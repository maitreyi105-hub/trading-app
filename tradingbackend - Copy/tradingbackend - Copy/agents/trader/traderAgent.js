import { llm } from "../../utils/llm.js";

/**
 * Trader Agent (Risk-Aware Base Plan)
 * Creates an initial trading plan that already includes user's risk preference.
 */
export async function traderAgent(researcherOutput, riskPreference = "neutral") {

  // ✅ Safe destructuring with fallback
  const {
    bullishView = "",
    bearishView = "",
    finalSummary = {}
  } = researcherOutput || {};

  // ✅ Safe access
  const tilt = (finalSummary.tilt || "neutral").toLowerCase();
  const confidence = parseInt(
    (finalSummary.confidence || "50%").replace("%", "")
  );

  // 1️⃣ Set BUY/SELL thresholds based on risk profile
  let buyThreshold, sellThreshold, basePositionSize;

  switch ((riskPreference || "neutral").toLowerCase()) {
    case "conservative":
      buyThreshold = 70;
      sellThreshold = 70;
      basePositionSize = 0.3;
      break;

    case "risky":
      buyThreshold = 45;
      sellThreshold = 45;
      basePositionSize = 1.2;
      break;

    case "neutral":
    default:
      buyThreshold = 60;
      sellThreshold = 60;
      basePositionSize = 0.7;
      break;
  }

  // 2️⃣ Determine action
  let action = "HOLD";

  if (tilt === "bullish" && confidence >= buyThreshold) {
    action = "BUY";
  } else if (tilt === "bearish" && confidence >= sellThreshold) {
    action = "SELL";
  }

  // 3️⃣ Ask LLM to refine reasoning
  const prompt = `
You are a trader generating a risk-aware base plan.

User Risk Preference: ${riskPreference}
Research Tilt: ${tilt}
Confidence: ${confidence}
Raw Action: ${action}

Explain the reasoning for this decision in 3-4 sentences.
Return ONLY the reasoning text.
  `;

  const result = await llm.invoke(prompt);

  return {
    action,
    confidence,
    positionSize: basePositionSize,
    riskPreference: (riskPreference || "neutral").toLowerCase(),
    reasoning: result.content
  };
}
