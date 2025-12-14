// import { pipelineAgent } from "../pipeline/pipelineAgent.js";
// import { db } from "../config/db.js";

// export async function runPipeline(req, res) {
//   try {
//     const { ticker, date, riskPreference } = req.body;

//     if (!ticker || !date) {
//       return res.status(400).json({
//         success: false,
//         error: "ticker and date are required"
//       });
//     }

//     // Run full pipeline
//     const pipelineResult = await pipelineAgent(ticker, date, riskPreference);

//     // Save to MongoDB trade_history
//     const record = {
//       ticker,
//       date,
//       ...pipelineResult.pipeline,
//       createdAt: new Date()
//     };

//     const saved = await db.collection("trade_history").insertOne(record);

//     return res.status(200).json({
//       success: true,
//       id: saved.insertedId,
//       message: "Pipeline executed & saved successfully!",
//       pipeline: pipelineResult.pipeline
//     });

//   } catch (err) {
//     console.error("Pipeline Error:", err);
//     return res.status(500).json({
//       success: false,
//       error: "Pipeline failed",
//       details: err.message
//     });
//   }
// }

import { pipelineAgent } from "../pipeline/pipelineAgent.js";
import { db } from "../config/db.js";

export async function runPipeline(req, res) {
  try {
    const { ticker, date, riskPreference } = req.body;

    if (!ticker || !date) {
      return res.status(400).json({
        success: false,
        error: "ticker and date are required",
      });
    }

    // Run the full pipeline
    const pipelineResult = await pipelineAgent(ticker, date, riskPreference);
    const p = pipelineResult.pipeline;

    // ⭐ FIXED — NORMALIZED DB STRUCTURE (matches PDFController.js EXACTLY)
    const record = {
      ticker,
      date,

      // ----------- ANALYST REPORTS -----------
      analysts: {
        fundamentalReport: p.analysts?.fundamentalReport,
        sentimentReport: p.analysts?.sentimentReport,
        newsReport: p.analysts?.newsReport,
        technicalReport: p.analysts?.technicalReport,
      },

      // ----------- RESEARCHER (Renaming bull/bear → bullishView/bearishView) -----------
      researcher: {
        bullishView: p.researcher?.bull || "",
        bearishView: p.researcher?.bear || "",
        finalSummary: p.researcher?.finalSummary || "",
      },

      // ----------- TRADER AGENT -----------
      trader: {
        action: p.trader?.action,
        confidence: p.trader?.confidence,
        positionSize: p.trader?.positionSize,
        reasoning: p.trader?.reasoning || p.trader?.report || "",
      },

      // ----------- RISK TEAM -----------
      risk: {
        conservative: p.risk?.conservative || null,
        neutral: p.risk?.neutral || null,
        risky: p.risk?.risky || null,
      },

      // ----------- FUND MANAGER -----------
      fundManager: {
        finalReport: p.fundManager?.finalReport || p.fundManager?.fullReport || "",
        finalDecision: p.fundManager?.finalDecision || null,
      },

      createdAt: new Date(),
    };

    // Save to MongoDB
    const saved = await db.collection("trade_history").insertOne(record);

    return res.status(200).json({
      success: true,
      id: saved.insertedId,
      message: "Pipeline executed & saved successfully!",
      pipeline: record, // return normalized version (optional but useful)
    });

  } catch (err) {
    console.error("Pipeline Error:", err);
    return res.status(500).json({
      success: false,
      error: "Pipeline failed",
      details: err.message,
    });
  }
}

