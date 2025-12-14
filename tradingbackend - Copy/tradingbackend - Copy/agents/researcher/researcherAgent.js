// import { llm } from "../../utils/llm.js";
// import dotenv from "dotenv";
// dotenv.config();

// export async function researcherAgent(analystReports) {
//   const {
//     fundamentalReport,
//     sentimentReport,
//     newsReport,
//     technicalReport
//   } = analystReports;

//   try {
//     // -----------------------------
//     // 1️⃣ Generate Bullish View
//     // -----------------------------
//     const bullishPrompt = `
// You are a Bullish Research Analyst.

// You receive FOUR analyst reports:
// 1. FUNDAMENTALS:
// ${fundamentalReport}

// 2. SENTIMENT:
// ${sentimentReport}

// 3. NEWS:
// ${newsReport}

// 4. TECHNICALS:
// ${technicalReport}

// TASK:
// Write a structured **Bullish Argument** explaining why the stock is a good buy.
// Highlight strengths, opportunities, growth signals, and positive sentiment.
// Keep the tone optimistic but realistic.

// Return ONLY the bullish analysis.
// `;

//     const bullishResult = await llm.invoke(bullishPrompt);
//     const bullishView = bullishResult.content;


//     // -----------------------------
//     // 2️⃣ Generate Bearish View
//     // -----------------------------
//     const bearishPrompt = `
// You are a Bearish Research Analyst.

// You receive FOUR analyst reports:
// 1. FUNDAMENTALS:
// ${fundamentalReport}

// 2. SENTIMENT:
// ${sentimentReport}

// 3. NEWS:
// ${newsReport}

// 4. TECHNICALS:
// ${technicalReport}

// TASK:
// Write a structured **Bearish Argument** explaining the risks, threats,
// weaknesses, red flags, valuation concerns, and negative indicators.

// Return ONLY the bearish analysis.
// `;

//     const bearishResult = await llm.invoke(bearishPrompt);
//     const bearishView = bearishResult.content;


//     // -----------------------------
//     // 3️⃣ Final Research Conclusion (Markdown, NO JSON)
//     // -----------------------------
//     const finalPrompt = `
// You are a Senior Research Facilitator.

// Two analysts debated:

// BULLISH VIEW:
// ${bullishView}

// BEARISH VIEW:
// ${bearishView}

// TASK:
// Write a beautifully structured **Research Conclusion** in Markdown.

// Follow EXACTLY this structure:

// ### Research Conclusion

// #### 1. Summary of the Debate
// (Explain bullish vs bearish arguments clearly)

// #### 2. Final Stance
// Choose one: **Bullish**, **Bearish**, or **Neutral**

// #### 3. Confidence Level
// Example: **60%**

// #### 4. Key Points
// - 4 to 7 key bullet points summarizing the insights

// ---

// At the END include EXACTLY:

// Final Stance: bullish|bearish|neutral
// Confidence: XX%

// Do NOT output JSON.
// Do NOT use code blocks.
// Write ONLY Markdown.
// `;

//     const finalResult = await llm.invoke(finalPrompt);
//     const finalSummary = finalResult.content;  // plain readable markdown


//     // -----------------------------
//     // RETURN STRUCTURE
//     // -----------------------------
//     return {
//       bullishView,
//       bearishView,
//       finalSummary
//     };

//   } catch (err) {
//     console.error("Researcher Agent Error:", err);
//     throw err;
//   }
// }

import { getMemory } from "../../utils/getMemory.js";
import { saveMemory } from "../../utils/saveMemory.js";
import { llm } from "../../utils/llm.js";
import dotenv from "dotenv";
dotenv.config();

// Trim to avoid token overload
function trimText(text, max = 2000) {
  if (!text) return "";
  return text.length > max ? text.slice(0, max) + "\n...[trimmed]" : text;
}

export async function researcherAgent(analystReports, ticker, analysisDate) {
  const {
    fundamentalReport,
    sentimentReport,
    newsReport,
    technicalReport
  } = analystReports;

  try {
    // ---------------------------------------
    // 0️⃣ Retrieve Layered Memory with Relevance Scoring (Step 7)
    // ---------------------------------------
    const pastMemories = await getMemory(
      ticker,
      analysisDate,
      sentimentReport,
      technicalReport
    );
    console.log("MEMORIES USED:", pastMemories);

    // Format memory block for LLM
    const memoryBlock =
      pastMemories.length === 0
        ? "No relevant past researcher summaries found."
        : pastMemories
            .map(
              (m, idx) =>
                `MEMORY #${idx + 1} (Date: ${m.createdAt
                  .toISOString()
                  .slice(0, 10)})\n${m.summary}\n`
            )
            .join("\n---\n");

    // -----------------------------
    // 1️⃣ Generate Bullish View
    // -----------------------------
    const bullishPrompt = `
You are a Bullish Research Analyst.

Here is relevant historical memory context:
${memoryBlock}

You receive FOUR analyst reports:
1. FUNDAMENTALS:
${trimText(fundamentalReport)}

2. SENTIMENT:
${trimText(sentimentReport)}

3. NEWS:
${trimText(newsReport)}

4. TECHNICALS:
${trimText(technicalReport)}

TASK:
Write a structured **Bullish Argument** explaining why the stock is a good buy.
Be realistic, data-grounded, and non-hallucinatory.

Return ONLY the bullish argument.
`;

    const bullishResult = await llm.invoke(bullishPrompt);
    const bullishView = trimText(bullishResult.content);

    // -----------------------------
    // 2️⃣ Generate Bearish View
    // -----------------------------
    const bearishPrompt = `
You are a Bearish Research Analyst.

Here is relevant historical memory context:
${memoryBlock}

You receive FOUR analyst reports:
1. FUNDAMENTALS:
${trimText(fundamentalReport)}

2. SENTIMENT:
${trimText(sentimentReport)}

3. NEWS:
${trimText(newsReport)}

4. TECHNICALS:
${trimText(technicalReport)}

TASK:
Write a structured **Bearish Argument** explaining risks, weaknesses, and threats.
Be realistic, data-grounded, and non-hallucinatory.

Return ONLY the bearish argument.
`;

    const bearishResult = await llm.invoke(bearishPrompt);
    const bearishView = trimText(bearishResult.content);

    // -----------------------------
    // 3️⃣ Final Research Conclusion (Memory-injected)
    // -----------------------------
    const finalPrompt = `
You are a Senior Research Facilitator.

Here is relevant historical context from past summaries:
${memoryBlock}

Two analysts debated:

BULLISH VIEW:
${trimText(bullishView)}

BEARISH VIEW:
${trimText(bearishView)}

TASK:
Write a beautifully structured **Research Conclusion** in clean Markdown.

Follow EXACTLY this structure:

### Research Conclusion

#### 1. Summary of the Debate  
(Summarize both sides neutrally)

#### 2. Final Stance  
(Choose: bullish / bearish / neutral)

#### 3. Confidence Level  
(Give XX%)

#### 4. Key Points  
(Bullet points)

---

At the END include EXACTLY:

Final Stance: bullish|bearish|neutral  
Confidence: XX%

DO NOT output JSON.
DO NOT use code blocks.
`;

    const finalResult = await llm.invoke(finalPrompt);

    // -----------------------------
    // 4️⃣ FIXED: Extract stance BEFORE trimming
    // -----------------------------
    let stance = "neutral";
    const stanceMatch = finalResult.content.match(
      /Final Stance:\s*\**(bullish|bearish|neutral)\**/i
    );
    if (stanceMatch) stance = stanceMatch[1].toLowerCase();

    // Trim summary now
    const finalSummary = trimText(finalResult.content);

    // -----------------------------
    // 5️⃣ SMART TAG EXTRACTION
    // -----------------------------
    const tags = [];

    // Final stance tag
    tags.push(stance);

    // Sentiment tags
    if (/sentiment[^\.]*negative/i.test(finalResult.content))
      tags.push("sentiment-negative");
    if (/sentiment[^\.]*positive/i.test(finalResult.content))
      tags.push("sentiment-positive");
    if (/sentiment[^\.]*neutral/i.test(finalResult.content))
      tags.push("sentiment-neutral");

    // Technical tags
    if (/rsi.*oversold/i.test(finalResult.content)) tags.push("rsi-oversold");
    if (/rsi.*overbought/i.test(finalResult.content)) tags.push("rsi-overbought");
    if (/trend.*up/i.test(finalResult.content)) tags.push("trend-up");
    if (/trend.*down/i.test(finalResult.content)) tags.push("trend-down");

    // News tags
    if (/negative news|bad news|news.*negative/i.test(finalResult.content))
      tags.push("news-negative");
    if (/positive news|good news|news.*positive/i.test(finalResult.content))
      tags.push("news-positive");

    // Volatility tags
    if (/volatility.*high/i.test(finalResult.content))
      tags.push("volatility-high");
    if (/volatility.*low/i.test(finalResult.content))
      tags.push("volatility-low");

    // -----------------------------
    // 6️⃣ Save new Layered Memory
    // -----------------------------
    await saveMemory(ticker, finalSummary, tags, analysisDate);

    // -----------------------------
    // 7️⃣ RETURN RESULT
    // -----------------------------
    return {
      bullishView,
      bearishView,
      finalSummary
    };

  } catch (err) {
    console.error("Researcher Agent Error:", err);
    throw err;
  }
}
