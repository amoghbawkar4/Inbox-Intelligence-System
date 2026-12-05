//interactionService.js

import SenderStats from "../models/SenderStats.js";
import InteractionEvent from "../models/InteractionEvent.js";
import EmailInteraction from "../models/EmailInteraction.js";
import Email from "../models/Email.js";
import { rerankEmail, rerankSenderEmails } from "./priority/reRankingService.js";

export async function recordInteraction({
  userId,
  emailId,
  sender,
  eventType
}) {

  await InteractionEvent.create({
    userId,
    emailId,
    sender,
    eventType
  });

  const email = await Email.findById(emailId);

  if (!email) {
    throw new Error("Email not found");
  }

  sender = email.sender;

  const interaction =
    await EmailInteraction.findOneAndUpdate(
      {
        userId,
        emailId
      },
      {
        $inc: {
          interactionCount: 1
        }
      },
      {
        upsert: true,
        new: true
      }
    );

  const stats =
    await SenderStats.findOneAndUpdate(
      {
        userId,
        sender
      },
      {},
      {
        upsert: true,
        new: true
      }
    );

  switch (eventType) {

    case "open":
      interaction.opened = true;
      interaction.lastOpenedAt = new Date();

      stats.openCount += 1;
      break;

    case "ignore":
      stats.ignoreCount += 1;
      break;

    case "archive":
      interaction.archived = true;

      stats.archiveCount += 1;
      break;

    case "delete":
      interaction.deleted = true;

      stats.deleteCount += 1;
      break;

    case "star":
      interaction.starred = true;

      stats.starCount += 1;
      break;

    case "reply":
      interaction.replied = true;

      stats.replyCount += 1;
      break;
  }

  stats.lastInteractionAt = new Date();

  stats.engagementScore =
      (stats.openCount * 2)
    + (stats.starCount * 4)
    + (stats.replyCount * 6)
    - (stats.deleteCount * 2)
    - (stats.ignoreCount);

  await interaction.save();
  await stats.save();

  const updateData = {
    $inc: {
      interactionCount: 1
    },
    lastInteractionAt: new Date()
  };

  if (eventType === "open") {
    updateData.lastOpenedAt = new Date();
  }

  await Email.findByIdAndUpdate(
    emailId,
    updateData
  );

  await rerankEmail(emailId);

  await rerankSenderEmails(
    userId,
    sender
  );
}