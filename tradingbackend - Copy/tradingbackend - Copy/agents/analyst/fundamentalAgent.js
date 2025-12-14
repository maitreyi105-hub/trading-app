// agents/fundamentalAgent.js

import { llm } from "../../utils/llm.js";    // your Qwen wrapper
import { db} from "../../config/db.js";   // MongoDB connection

export const fundamentalAgent = {
  analyze: async (ticker, date) => {
    try {


      // Fetch fundamentals from DB for exact date
      const fundamentals = await db
        .collection("fundamental_indicators")
        .findOne({ ticker, date });


      if (!fundamentals) {
        return {
          success: false,
          message: `No fundamental data found for ${ticker} on ${date}.`
        };
      }

      // Generate prompt (IMPORTANT: declare properly)
      const prompt = generateFundamentalPrompt(ticker, date, fundamentals);

      // Call Qwen via llm.invoke()
      const response = await llm.invoke(prompt);

      return {
        success: true,
        ticker,
        date,
        raw: fundamentals,
        report: response.content
      };

    } catch (err) {
      console.error("FundamentalAgent Error:", err);
      return {
        success: false,
        message: "Error during fundamental analysis.",
        error: err.message
      };
    }
  }
};


/**
 * Prompt Builder Function
 */
function generateFundamentalPrompt(ticker, date, f) {
  return `
You are a professional equity analyst. Using the given fundamental dataset,
create a structured, detailed, and intelligent **Fundamental Analysis Report**.

Ticker: ${ticker}
Date: ${date}

Here is the actual data:

Close Price: ${f.close}
Volume: ${f.volume}

Quarter End: ${f.quarter_end}
Quarterly Revenue: ${f.revenue_quarterly}
Quarterly Net Income: ${f.net_income_quarterly}
Quarterly Profit Margin: ${f.profit_margin_quarterly}

Debt (Quarterly): ${f.debt_quarterly}
Equity (Quarterly): ${f.equity_quarterly}
Debt to Equity Ratio: ${f.debt_to_equity}

Revenue QoQ Growth: ${f.revenue_qoq_growth}

EPS (TTM): ${f.eps_ttm}
P/E Ratio (Daily): ${f.pe_daily}
Market Cap (Daily): ${f.market_cap_daily}

Valuation Signal: ${f.valuation_signal}
Profitability Signal: ${f.profitability_signal}
Growth Signal: ${f.growth_signal}
Risk Signal: ${f.risk_signal}

Overall Fundamental Score (1–5): ${f.fundamental_score}

Write the report in sections:

1. **Valuation Analysis**
   - Interpret P/E, Market Cap, EPS, and valuation_signal.
   - Compare valuation signals (e.g., fair, overvalued, undervalued).

2. **Profitability**
   - Analyze profit_margin_quarterly, net_income_quarterly, revenue_quarterly.
   - Explain profitability_signal.

3. **Growth Outlook**
   - Discuss revenue_qoq_growth.
   - Explain growth_signal.
   - Evaluate long-term growth potential.

4. **Financial Strength & Leverage**
   - Analyze debt_to_equity, debt_quarterly, equity_quarterly.
   - Explain risk_signal.

5. **Overall Rating**
   - Use fundamental_score (1–5).
   - Provide Bullish, Neutral, or Bearish stance.

Make the report:
- Accurate
- Well-structured
- Professional
- No imaginary metrics
- No undefined values
  `;
}
