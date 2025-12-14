import { llm } from "../../utils/llm.js";
import { db } from "../../config/db.js";

export const newsAgent = {
  analyze: async (ticker, date) => {
    try {
      // Compute 7-day lookback window
      const endDate = new Date(date);
      const startDate = new Date(date);
      startDate.setDate(startDate.getDate() - 7);

      // Fetch last 7 days of news indicators
      const newsHistory = await db
        .collection("news_indicators")
        .find({
          ticker,
          date: {
            $gte: startDate.toISOString().slice(0, 10),
            $lte: date
          }
        })
        .sort({ date: 1 }) // oldest → newest
        .toArray();

      if (!newsHistory.length) {
        return {
          success: false,
          message: `No news data found for ${ticker} for last 7 days before ${date}.`
        };
      }

      const prompt = generateNewsPrompt(ticker, date, newsHistory);
      const response = await llm.invoke(prompt);

      return {
        success: true,
        ticker,
        date,
        raw: newsHistory,
        report: response.content
      };

    } catch (err) {
      console.error("NewsAgent Error:", err);
      return {
        success: false,
        message: "Error during news analysis.",
        error: err.message
      };
    }
  }
};

// ----------------------------
// LLM PROMPT (7-Day Summary)
// ----------------------------
function generateNewsPrompt(ticker, date, newsHistory) {
  return `
You are a financial news analyst. Analyze the **last 7 days of news sentiment** for:

Ticker: ${ticker}
Analysis Date: ${date}

Below is the 7-day news dataset:
${JSON.stringify(newsHistory, null, 2)}

Write a structured News Analysis Report with sections:

1. **Sentiment Overview (7 Days)**
   - Identify positive, neutral, negative news sentiment trends.
   - Mention if sentiment is improving or declining.

2. **Key News Drivers**
   - Summaries of major news events affecting price.
   - Any earnings, product launches, macro events, analyst upgrades/downgrades.

3. **Market Impact Assessment**
   - Interpret how sentiment might influence price movement.

4. **Final News Sentiment Signal**
   - Positive / Neutral / Negative
   - Confidence level.

Keep the report accurate and ONLY use the supplied dataset.
`;
}
