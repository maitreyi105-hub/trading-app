import mongoose from "mongoose";

const MemorySchema = new mongoose.Schema({
  ticker: { type: String, required: true, index: true },

  type: { 
    type: String, 
    required: true, 
    enum: ["researcher_summary"] 
  },

  summary: { 
    type: String, 
    required: true, 
    maxlength: 1000 
  },

  tags: { 
    type: [String], 
    default: [] 
  },

  createdAt: { 
    type: Date, 
    default: () => new Date(),
    index: true
  }
}, { versionKey: false });

MemorySchema.index({ ticker: 1, createdAt: -1 });

export default mongoose.model("Memory", MemorySchema);
