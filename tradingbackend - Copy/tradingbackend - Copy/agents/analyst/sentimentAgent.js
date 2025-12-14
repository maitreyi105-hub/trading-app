// agents/analyst/sentimentAgent.js

import { llm } from "../../utils/llm.js";
import { db } from "../../config/db.js";

export const sentimentAgent = {
  analyze: async (ticker, date) => {
    try {
      // 7-day lookback (you may increase to 14 if needed)
      const endDate = new Date(date);
      const startDate = new Date(date);
      startDate.setDate(startDate.getDate() - 7);

      // Fetch sentiment data from MongoDB
      const sentimentHistory = await db
        .collection("social_media")
        .find({
          ticker,
          date: {
            $gte: startDate.toISOString().slice(0, 10),
            $lte: date
          }
        })
        .sort({ date: 1 }) // oldest → newest
        .toArray();

      if (!sentimentHistory.length) {
        return {
          success: false,
          message: `No sentiment data found for ${ticker} for last 7 days before ${date}.`
        };
      }

      // Generate LLM prompt
      const prompt = generateSentimentPrompt(ticker, date, sentimentHistory);
      const response = await llm.invoke(prompt);

      return {
        success: true,
        ticker,
        date,
        raw: sentimentHistory,
        report: response.content
      };

    } catch (err) {
      console.error("SentimentAgent Error:", err);
      return {
        success: false,
        message: "Error during sentiment analysis.",
        error: err.message
      };
    }
  }
};


// --------------------------------------------------
// LLM PROMPT GENERATOR
// --------------------------------------------------
function generateSentimentPrompt(ticker, date, data) {
  return `
You are a social sentiment analyst. Analyze the **last 7 days of social media sentiment** for:

Ticker: ${ticker}
Date: ${date}

Here is the 7-day sentiment dataset (JSON):
${JSON.stringify(data, null, 2)}

Write a structured Sentiment Analysis Report:

1. **Sentiment Trend (7 Days)**
   - Identify upward/downward trend.
   - Highlight strongest positive and strongest negative sentiment days.

2. **Social Buzz & Volume**
   - Compare number of posts per day.
   - Is social interest increasing or declining?

3. **Key Themes from Social Media**
   - Extract repeated topics (product, supply chain, regulatory, etc.)

4. **Market Implications**
   - Explain how social sentiment may affect short-term price movement.

5. **Final Sentiment Signal**
   - Positive / Neutral / Negative  
   - And short explanation.

Use ONLY the data provided. No assumptions.
`;
}
