//priorityEngine.js

import {
  PRIORITY_WEIGHTS,
  CATEGORY_THRESHOLDS
} from "./priorityWeights.js";

import { buildPriorityReasons } from "./explanationBuilder.js";
import SenderStats from "../../models/SenderStats.js";
import EmailInteraction from "../../models/EmailInteraction.js";
import { buildFeatures } from "../ml/featureBuilder.js";
import { predictAttention } from "../ml/predictionService.js";

export async function rankEmail(email) {

  const content =
    `${email.subject} ${email.cleaned_content}`
      .toLowerCase();

  let urgencyScore = 0;
  let senderScore = 0;
  let recencyScore = 0;
  let interactionScore = 0;
  let promotionalPenalty = 0;
  let otpDecay = 0;

  const urgentWords = [
    "deadline",
    "urgent",
    "today",
    "tomorrow",
    "meeting",
    "security",
    "interview",
    "action required",
    "expire",
    "expires"
  ];

  const promoWords = [
    "sale",
    "discount",
    "coupon",
    "offer",
    "promo",
    "limited time",
    "free shipping"
  ];

  const otpWords = [
    "otp",
    "verification code",
    "one time password",
    "authentication code"
  ];

  urgentWords.forEach(word => {
    if (content.includes(word))
      urgencyScore += 5;
  });

  promoWords.forEach(word => {
    if (content.includes(word))
      promotionalPenalty += 4;
  });

  otpWords.forEach(word => {
    if (content.includes(word))
      otpDecay += 15;
  });

  const sender = (email.sender || "").toLowerCase();

  const senderStats =
    await SenderStats.findOne({
      userId: email.userId,
      sender: email.sender
    });

  if (senderStats) {

    interactionScore +=
      senderStats.openCount * 2;

    interactionScore +=
      senderStats.starCount * 4;

    interactionScore +=
      senderStats.replyCount * 6;

    interactionScore -=
      senderStats.deleteCount * 2;
  }

  const interaction =
    await EmailInteraction.findOne({
      userId: email.userId,
      emailId: email._id
    });

  if (interaction) {

    if (interaction.opened)
      interactionScore += 5;

    if (interaction.starred)
      interactionScore += 10;

    if (interaction.replied)
      interactionScore += 15;

    if (interaction.deleted)
      interactionScore -= 10;
  }

  if (
    sender.includes("linkedin") ||
    sender.includes("github") ||
    sender.includes("google")
  ) {
    senderScore = 20;
  }

  if (email.receivedAt) {

    const ageHours =
      (Date.now() -
      new Date(email.receivedAt).getTime())
      / 3600000;

    if (ageHours <= 3)
      recencyScore = 15;
    else if (ageHours <= 24)
      recencyScore = 10;
    else if (ageHours <= 72)
      recencyScore = 5;
  }

  const finalPriorityScore =
      urgencyScore
    + senderScore
    + recencyScore
    + interactionScore
    - promotionalPenalty
    - otpDecay;

  let priorityCategory = "Ignore";

  if (
    finalPriorityScore >=
    CATEGORY_THRESHOLDS.urgent
  ) {
    priorityCategory = "Urgent";
  }
  else if (
    finalPriorityScore >=
    CATEGORY_THRESHOLDS.readLater
  ) {
    priorityCategory = "Read Later";
  }

  const priorityReasons =
    buildPriorityReasons({
      urgencyScore,
      senderScore,
      recencyScore,
      interactionScore,
      promotionalPenalty,
      otpDecay
    });

  const features =
    buildFeatures(
      email,
      senderStats,
      interaction
    );

  const predictions =
    await predictAttention(
      features
    );

  return {
    urgencyScore,
    senderScore,
    recencyScore,
    interactionScore,
    promotionalPenalty,
    otpDecay,
    finalPriorityScore,
    priorityCategory,
    priorityReasons,
    rankedAt: new Date(),
    mlFeatures: features,
    predictionMetadata: predictions
  };
}