// pipeline/pipelineAgent.js

// NOTE: update import paths to match your project structure and agent file names
import { fundamentalAgent } from "../agents/analyst/fundamentalAgent.js";
import { sentimentAgent } from "../agents/analyst/sentimentAgent.js";
import { newsAgent } from "../agents/analyst/newsAgent.js";
import { technicalAgent } from "../agents/analyst/technicalAgent.js";



import { researcherAgent } from "../agents/researcher/researcherAgent.js";
import { traderAgent } from "../agents/trader/traderAgent.js";
import { riskAgent } from "../agents/risk/riskAgent.js";
import { fundManagerAgent } from "../agents/fundManager/fundManagerAgent.js";


/**
 * PIPELINE AGENT
 * Runs entire agent workflow:
 * Analysts → Researcher → Trader → Risk → Fund Manager
 */
export async function pipelineAgent(ticker, date, userRiskPreference = "neutral") {

  // Normalize "default" to neutral
  if (userRiskPreference === "default") {
    userRiskPreference = "neutral";
  }

  // 1️⃣ Analysts
  // NOTE: these agents expose an .analyze(...) method (as in your fundamentalAgent)
  const fundamental = await fundamentalAgent.analyze(ticker, date);
  const sentiment = await sentimentAgent.analyze(ticker, date);
  const news = await newsAgent.analyze(ticker, date);
  const technical = await technicalAgent.analyze(ticker, date);

  const analystReports = {
    fundamentalReport: fundamental.report,
    sentimentReport: sentiment.report,
    newsReport: news.report,
    technicalReport: technical.report
  };

  // 2️⃣ Researcher
  const researcherOutput = await researcherAgent(analystReports);

  // 3️⃣ Trader (baseline decision)
  const traderDecision = await traderAgent(researcherOutput);

  // 4️⃣ Risk Team (3 persona outputs)
  const riskAnalysis = await riskAgent(traderDecision);

  // 5️⃣ Fund Manager (final decision)
  const fundManagerDecision = await fundManagerAgent(
    riskAnalysis.allPersonas,
    traderDecision,
    researcherOutput,
    userRiskPreference
  );

  // FULL pipeline output
  return {
    success: true,
    pipeline: {
      analysts: analystReports,
      researcher: researcherOutput,
      trader: traderDecision,
      risk: riskAnalysis.allPersonas,
      fundManager: fundManagerDecision
    }
  };
}
