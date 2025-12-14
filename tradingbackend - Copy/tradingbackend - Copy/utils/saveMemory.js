import Memory from "../models/Memory.js";

/**
 * Stores a new researcher summary into layered memory.
 */
export async function saveMemory(
  ticker,
  summary,
  tags = [],
  analysisDate
) {
  try {
    if (!ticker || !summary) {
      console.warn("Memory not saved: missing ticker or summary");
      return;
    }

    const createdAt =
      analysisDate && !isNaN(new Date(analysisDate).getTime())
        ? new Date(analysisDate)
        : new Date(); // ✅ fallback

    await Memory.create({
      ticker,
      type: "researcher_summary",
      summary: summary.slice(0, 1000),
      tags,
      createdAt
    });

    console.log(`Memory saved for ${ticker}`);
  } catch (err) {
    console.error("Error saving memory:", err);
  }
}
