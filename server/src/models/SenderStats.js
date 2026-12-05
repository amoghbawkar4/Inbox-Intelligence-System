//SenderStats.js

import mongoose from "mongoose";

const senderStatsSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true
  },

  sender: {
    type: String,
    required: true,
    index: true
  },

  openCount: {
    type: Number,
    default: 0
  },

  ignoreCount: {
    type: Number,
    default: 0
  },

  archiveCount: {
    type: Number,
    default: 0
  },

  deleteCount: {
    type: Number,
    default: 0
  },

  starCount: {
    type: Number,
    default: 0
  },

  replyCount: {
    type: Number,
    default: 0
  },

  averageReplySpeedMinutes: {
    type: Number,
    default: 0
  },

  interactionFrequency: {
    type: Number,
    default: 0
  },

  engagementScore: {
    type: Number,
    default: 0
  },

  behaviorEmbeddingVersion: {
    type: String,
    default: null
  },

  lastInteractionAt: Date
}, { timestamps: true });

senderStatsSchema.index(
  { userId: 1, sender: 1 },
  { unique: true }
);

export default mongoose.model(
  "SenderStats",
  senderStatsSchema
);