//EmailInteraction.js

import mongoose from "mongoose";

const emailInteractionSchema =
new mongoose.Schema({

  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  emailId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Email",
    required: true
  },

  opened: {
    type: Boolean,
    default: false
  },

  archived: {
    type: Boolean,
    default: false
  },

  deleted: {
    type: Boolean,
    default: false
  },

  starred: {
    type: Boolean,
    default: false
  },

  replied: {
    type: Boolean,
    default: false
  },

  readDurationSeconds: {
    type: Number,
    default: 0
  },

  firstOpenedAt: Date,

  lastOpenedAt: Date,

  interactionCount: {
    type: Number,
    default: 0
  }

}, { timestamps: true });

emailInteractionSchema.index(
  {
    userId: 1,
    emailId: 1
  },
  {
    unique: true
  }
);

export default mongoose.model(
  "EmailInteraction",
  emailInteractionSchema
);