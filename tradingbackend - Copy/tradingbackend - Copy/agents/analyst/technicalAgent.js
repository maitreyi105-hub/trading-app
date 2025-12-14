// agents/analyst/technicalAgent.js

import { llm } from "../../utils/llm.js";
import { db } from "../../config/db.js";

export const technicalAgent = {
  analyze: async (ticker, date) => {
    try {
      // Compute 60-day lookback window
      const endDate = new Date(date);
      const startDate = new Date(date);
      startDate.setDate(startDate.getDate() - 60);

      // Fetch last 60 days technical data
      const history = await db
        .collection("technical_indicators")
        .find({
          ticker,
          date: {
            $gte: startDate.toISOString().slice(0, 10),
            $lte: date
          }
        })
        .sort({ date: 1 })
        .toArray();

      if (!history.length) {
        return {
          success: false,
          message: `No data found for ${ticker} for last 60 days before ${date}.`
        };
      }

      // Create prompt with full 60-day data
      const prompt = generateTechnicalPrompt(ticker, date, history);

      const response = await llm.invoke(prompt);

      return {
        success: true,
        ticker,
        date,
        raw: history,
        report: response.content
      };

    } catch (err) {
      console.error("TechnicalAgent Error:", err);
      return {
        success: false,
        message: "Error during technical analysis.",
        error: err.message
      };
    }
  }
};

// NEW PROMPT — multi-day version
function generateTechnicalPrompt(ticker, date, history) {
  const last = history[history.length - 1];

  return `
You are a professional market technician.
Analyze the **last 60 days** of technical data for:

Ticker: ${ticker}
As of Date: ${date}

SUMMARY OF LAST 60 DAYS:
- First Date: ${history[0].date}
- Last Date: ${last.date}
- Identify trend direction, volatility pattern, momentum behavior

LATEST DAY DETAILS:
- Open: ${last.open}
- Close: ${last.close}
- EMA20: ${last.ema_20}
- RSI20: ${last.rsi_20}
- MACD: ${last.macd}
- ATR: ${last.atr}

Below is the full 60-day historical technical dataset:
${JSON.stringify(history, null, 2)}

Write a structured report with:
1. Trend Analysis (60-day)
2. Momentum Analysis (RSI, MACD trends)
3. Volatility Overview (ATR trend, Bollinger behavior)
4. Volume Trend
5. Final Technical Signal (BUY / HOLD / SELL)
`;
}
