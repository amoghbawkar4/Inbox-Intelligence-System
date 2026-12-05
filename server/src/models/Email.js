//Email.js

import mongoose from "mongoose";

const emailSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    gmailMessageId: { type: String, required: true },
    threadId: { type: String, default: "" },
    subject: { type: String, default: "(No subject)" },
    sender: { type: String, default: "" },
    cleaned_content: { type: String, required: true },
    snippet: { type: String, default: "" },

    status: {
      type: String,
      enum: [
        "pending",
        "cleaned",
        "summarized",
        "failed",
        "skipped"
      ],
      default: "pending",
      index: true
    },

    receivedAt: { type: Date },

    interactionCount: {
      type: Number,
      default: 0
    },

    lastInteractionAt: Date,

    lastOpenedAt: Date,

    readDurationSeconds: {
      type: Number,
      default: 0
    },

    finalPriorityScore: {
      type: Number,
      default: 0,
      index: true
    },

    priorityCategory: {
      type: String,
      default: "Ignore",
      index: true
    },

    priorityReasons: {
      type: [String],
      default: []
    },

    urgencyScore: {
      type: Number,
      default: 0
    },

    senderScore: {
      type: Number,
      default: 0
    },

    recencyScore: {
      type: Number,
      default: 0
    },

    interactionScore: {
      type: Number,
      default: 0
    },

    promotionalPenalty: {
      type: Number,
      default: 0
    },

    otpDecay: {
      type: Number,
      default: 0
    },

    rankedAt: {
      type: Date
    },

    mlFeatures: {
      type: Object,
      default: {}
    },

    predictionMetadata: {
      type: Object,
      default: {}
    },

    precheckReason: {
      type: String,
      default: null
    }
  },
  { timestamps: true }
);

emailSchema.index({ userId: 1, gmailMessageId: 1 }, { unique: true });

export default mongoose.model("Email", emailSchema);
