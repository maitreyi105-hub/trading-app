import { llm } from "../../utils/llm.js";

/**
 * Risk Agent:
 * Produces 3 unified risk interpretations (conservative, neutral, risky).
 * DOES NOT depend on user preference.
 * Returns FULLY STANDARDIZED JSON FORMAT for all personas.
 */
export async function riskAgent(traderDecision) {
  const { action, confidence, positionSize, reasoning } = traderDecision;

  // Standard JSON template instructions
  const jsonTemplate = `
Return a STRICT JSON object with EXACTLY the following fields:

{
  "persona": "conservative | neutral | risky",
  "action": "BUY | SELL | HOLD",
  "positionSize": number,
  "confidence": number,
  "reasoning": "string",
  "riskNotes": "string"
}
`;

  // Persona prompts
  const personas = {
    conservative: `
You are a CONSERVATIVE RISK ANALYST.

Base Plan:
Action: ${action}
Confidence: ${confidence}
Position Size: ${positionSize}
Reasoning: ${reasoning}

TASK:
- Reduce risk.
- Minimize drawdowns.
- Prefer HOLD or SELL.
- Reduce position size.
- Avoid aggressive moves.

${jsonTemplate}
`,

    neutral: `
You are a NEUTRAL RISK ANALYST.

Base Plan:
Action: ${action}
Confidence: ${confidence}
Position Size: ${positionSize}
Reasoning: ${reasoning}

TASK:
- Keep balanced exposure.
- Keep position size similar.
- Maintain moderate confidence.

${jsonTemplate}
`,

    risky: `
You are a RISK-SEEKING ANALYST.

Base Plan:
Action: ${action}
Confidence: ${confidence}
Position Size: ${positionSize}
Reasoning: ${reasoning}

TASK:
- Increase risk exposure.
- Allow larger position sizes.
- Consider more aggressive actions such as BUY or UPSIZE.
- Accept volatility.

${jsonTemplate}
`
  };

  // Run LLM for all personas
  const conservative = await llm.invoke(personas.conservative);
  const neutral = await llm.invoke(personas.neutral);
  const risky = await llm.invoke(personas.risky);

  // Safe JSON extraction
  const parse = (txt) => {
    const match = txt.content.match(/\{[\s\S]*\}/);
    return match ? JSON.parse(match[0]) : {};
  };

  return {
    success: true,
    allPersonas: {
      conservative: parse(conservative),
      neutral: parse(neutral),
      risky: parse(risky)
    }
  };
}
