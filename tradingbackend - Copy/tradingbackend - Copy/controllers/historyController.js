// controllers/historyController.js

import { db } from "../config/db.js";
import { ObjectId } from "mongodb";

// Get complete history for a user
export async function getUserHistory(req, res) {
  try {
    const email = req.query.email;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required"
      });
    }

    const items = await db
      .collection("trade_history")
      .find({ email })
      .sort({ createdAt: -1 })
      .toArray();

    return res.json({
      success: true,
      items
    });

  } catch (err) {
    console.error("History fetch error:", err);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: err.message
    });
  }
}

// Get single report
export async function getSingleHistory(req, res) {
  try {
    const id = req.params.id;

    const item = await db.collection("trade_history").findOne({
      _id: new ObjectId(id)
    });

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Report not found"
      });
    }

    return res.json({ success: true, item });

  } catch (err) {
    console.error("History fetch error:", err);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: err.message
    });
  }
}
