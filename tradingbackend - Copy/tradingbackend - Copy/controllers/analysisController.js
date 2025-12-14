import { fundamentalAgent } from "../agents/analyst/fundamentalAgent.js";
import { technicalAgent } from "../agents/analyst/technicalAgent.js";
import { newsAgent } from "../agents/analyst/newsAgent.js";
import { sentimentAgent } from "../agents/analyst/sentimentAgent.js";


// ---------------------------
// FUNDAMENTAL ANALYSIS ONLY
// ---------------------------
export const getFundamentalAnalysis = async (req, res) => {
  try {
    const { ticker, date } = req.body;

    if (!ticker || !date) {
      return res.status(400).json({
        success: false,
        message: "ticker and date are required"
      });
    }

    const result = await fundamentalAgent.analyze(ticker, date);
    return res.json(result);

  } catch (err) {
    console.error("Fundamental Controller Error:", err);
    return res.status(500).json({
      success: false,
      error: err.message
    });
  }
};


// ---------------------------
// TECHNICAL ANALYSIS ONLY
// ---------------------------
export const getTechnicalAnalysis = async (req, res) => {
  try {
    const { ticker, date } = req.body;

    if (!ticker || !date) {
      return res.status(400).json({
        success: false,
        message: "ticker and date are required"
      });
    }

    const result = await technicalAgent.analyze(ticker, date);
    return res.json(result);

  } catch (err) {
    console.error("Technical Controller Error:", err);
    return res.status(500).json({
      success: false,
      error: err.message
    });
  }
};


// ---------------------------
// NEWS ANALYSIS ONLY
// ---------------------------
export const getNewsAnalysis = async (req, res) => {
  try {
    const { ticker, date } = req.body;

    if (!ticker || !date) {
      return res.status(400).json({
        success: false,
        message: "ticker and date are required"
      });
    }

    const result = await newsAgent.analyze(ticker, date);
    return res.json(result);

  } catch (err) {
    console.error("News Controller Error:", err);
    return res.status(500).json({
      success: false,
      error: err.message
    });
  }
};


// ---------------------------
// SENTIMENT ANALYSIS ONLY
// ---------------------------
export const getSentimentAnalysis = async (req, res) => {
  try {
    const { ticker, date } = req.body;

    if (!ticker || !date) {
      return res.status(400).json({
        success: false,
        message: "ticker and date are required"
      });
    }

    const result = await sentimentAgent.analyze(ticker, date);
    return res.json(result);

  } catch (err) {
    console.error("Sentiment Controller Error:", err);
    return res.status(500).json({
      success: false,
      error: err.message
    });
  }
};
