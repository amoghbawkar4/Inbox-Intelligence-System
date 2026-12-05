//InteractionEvent.js

import mongoose from "mongoose";

const interactionEventSchema =
new mongoose.Schema({

  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  emailId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Email"
  },

  sender: String,

  eventType: {
    type: String,
    enum: [
      "open",
      "ignore",
      "archive",
      "delete",
      "star",
      "reply"
    ],
    required: true
  },

  metadata: {
    type: Object,
    default: {}
  }

}, { timestamps: true });

interactionEventSchema.index({
  userId: 1,
  createdAt: -1
});

interactionEventSchema.index({
  emailId: 1
});

export default mongoose.model(
  "InteractionEvent",
  interactionEventSchema
);