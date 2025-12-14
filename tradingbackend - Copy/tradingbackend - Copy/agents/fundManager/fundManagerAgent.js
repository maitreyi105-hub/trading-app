import { llm } from "../../utils/llm.js";

export async function fundManagerAgent(
  riskAnalysis,
  traderDecision,
  researcherOutput,
  userRiskPreference = "neutral"
) {
  const personas = riskAnalysis;
  const selectedPersona = personas[userRiskPreference] || personas.neutral;

  let { action, positionSize, confidence, reasoning, riskNotes } = selectedPersona;

  // ------------------------------
  // FUND MANAGER OVERRIDES
  // ------------------------------
  if (positionSize > 1.5) {
    positionSize = 1.5;
    riskNotes += " | FM override: Position capped at 1.5.";
  }

  if (userRiskPreference === "conservative" && action === "BUY") {
    action = "HOLD";
    riskNotes += " | FM override: Conservative user cannot take aggressive BUY.";
  }

  if (confidence < 45 && action !== "HOLD") {
    action = "HOLD";
    riskNotes += " | FM override: Low confidence forces HOLD.";
  }

  // ------------------------------
  // LLM — Final Markdown Report
  // ------------------------------
  const reportPrompt = `
You are a Fund Manager generating the FINAL TRADING REPORT.

Write in clean Markdown format with this structure:

### Final Fund Manager Report

#### 1. Analyst Insights Summary
(Summarize key fundamental, sentiment, news, and technical insights)

#### 2. Researcher Final Summary
${researcherOutput}

#### 3. Trader's Base Plan
Action: **${traderDecision.action}**  
Position Size: **${traderDecision.positionSize}**  
Confidence: **${traderDecision.confidence}%**

#### 4. Risk Team Debate Summary
(Compare conservative, neutral, and risky personas)

#### 5. Impact of User Risk Preference
Explain how the selected persona (${userRiskPreference}) influenced the decision.

#### 6. Fund Manager Final Logic
(Clear reasoning behind the final action)

#### 7. Final Decision Summary
Action: **${action}**  
Position Size: **${positionSize}**  
Confidence: **${confidence}%**  
Notes: ${riskNotes}

Do NOT output JSON.
Write ONLY Markdown text.
`;

  const fmReport = await llm.invoke(reportPrompt);
  const fullReport = fmReport.content; // markdown text


  return {
    success: true,
    personaUsed: userRiskPreference,

    finalDecision: {
      action,
      positionSize,
      confidence,
      reason: reasoning,
      riskNotes
    },

    finalReport: fullReport
  };
}
