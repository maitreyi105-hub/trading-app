

/**
 * BASIC RELEVANCE SCORING (Option A)
 * 
 * Scores memories based on:
 *  - Recency
 *  - Stance match
 *  - Tag overlap
 * 
 * Returns ONLY the top 3 most relevant memories.
 */
import Memory from "../models/Memory.js";

/**
 * BASIC RELEVANCE SCORING (Option A)
 */
export async function getMemory(
  ticker,
  analysisDate,
  sentimentReport = "",
  technicalReport = ""
) {
  try {
    // ✅ Guard against invalid dates
    const analysisDt = analysisDate ? new Date(analysisDate) : new Date();

    if (isNaN(analysisDt.getTime())) {
      console.warn("Invalid analysisDate received, using current date");
      return [];
    }

    // Safety Window: last 120 days
    const minDate = new Date(analysisDt);
    minDate.setDate(minDate.getDate() - 120);

    const rawMemories = await Memory.find({
      ticker,
      createdAt: { $lte: analysisDt, $gte: minDate }
    }).sort({ createdAt: -1 });

    if (!rawMemories.length) return [];

    const isBullishInput = /positive|bullish|strong|improving/i.test(sentimentReport);
    const isBearishInput = /negative|bearish|weak|declining/i.test(sentimentReport);

    const scored = rawMemories.map(mem => {
      let score = 0;

      const ageDays = Math.floor(
        (analysisDt - mem.createdAt) / (1000 * 60 * 60 * 24)
      );

      const dateScore = 1 - ageDays / 120;
      score += Math.max(0, dateScore);

      const stanceTag = mem.tags?.find(t =>
        ["bullish", "bearish", "neutral"].includes(t)
      );

      if (isBullishInput && stanceTag === "bullish") score += 0.3;
      if (isBearishInput && stanceTag === "bearish") score += 0.3;

      let overlapScore = 0;
      mem.tags?.forEach(tag => {
        if (sentimentReport.toLowerCase().includes(tag)) overlapScore += 0.1;
        if (technicalReport.toLowerCase().includes(tag)) overlapScore += 0.1;
      });

      score += overlapScore;

      return { mem, score };
    });

    scored.sort((a, b) => b.score - a.score);

    return scored.slice(0, 3).map(s => s.mem);

  } catch (err) {
    console.error("Memory Retrieval Error:", err);
    return [];
  }
}
