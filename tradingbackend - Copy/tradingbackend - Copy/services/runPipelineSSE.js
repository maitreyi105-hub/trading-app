// services/runPipelineSSE.js

import { fundamentalAgent } from "../agents/analyst/fundamentalAgent.js";
import { newsAgent } from "../agents/analyst/newsAgent.js";
import { sentimentAgent } from "../agents/analyst/sentimentAgent.js";
import { technicalAgent } from "../agents/analyst/technicalAgent.js";

import { researcherAgent } from "../agents/researcher/researcherAgent.js";
import { traderAgent } from "../agents/trader/traderAgent.js";
import { riskAgent } from "../agents/risk/riskAgent.js";
import { fundManagerAgent } from "../agents/fundManager/fundManagerAgent.js";

import { db } from "../config/db.js";

export async function runPipelineSSE(params, send) {
  const { ticker, date, riskPreference, email } = params;

  // ======================================================
  // 1️⃣ ANALYST AGENTS
  // ======================================================
  const fundamental = await fundamentalAgent.analyze(ticker, date);
  const news = await newsAgent.analyze(ticker, date);
  const sentiment = await sentimentAgent.analyze(ticker, date);
  const technical = await technicalAgent.analyze(ticker, date);

  send("analyst", { status: "completed" });

  // PACK ANALYST OUTPUTS
  const analystReports = {
    fundamentalReport: fundamental.report,
    newsReport: news.report,
    sentimentReport: sentiment.report,
    technicalReport: technical.report,
  };

  // ======================================================
  // 2️⃣ RESEARCHER AGENT
  // ======================================================
  const researcherOutput = await researcherAgent(analystReports);

  send("researcher", { status: "completed" });

  // ======================================================
  // 3️⃣ TRADER AGENT
  // ======================================================
  const traderDecision = await traderAgent(researcherOutput, riskPreference);

  send("trader", { status: "completed" });

  // ======================================================
  // 4️⃣ RISK TEAM
  // ======================================================
  const riskOutput = await riskAgent(traderDecision);

  send("risk", { status: "completed" });

  // ======================================================
  // 5️⃣ FUND MANAGER (Final)
  // ======================================================
  const fundManagerResult = await fundManagerAgent(
    riskOutput.allPersonas,
    traderDecision,
    researcherOutput,
    riskPreference
  );

  send("fundManager", {
    status: "completed",
    finalDecision: fundManagerResult.finalDecision,
    finalReport: fundManagerResult.finalReport,
  });

  // ======================================================
  // 6️⃣ SAVE TO DATABASE (WITH USER EMAIL)
  // ======================================================
  const record = {
    email,                // <-- Stored user email
    ticker,
    date,
    createdAt: new Date(),

    // Save full pipeline
    analysts: analystReports,
    researcher: researcherOutput,
    trader: traderDecision,
    risk: riskOutput.allPersonas,
    fundManager: fundManagerResult,
  };

  const saved = await db.collection("trade_history").insertOne(record);

  send("historySaved", { id: saved.insertedId });

  return saved.insertedId;
}
