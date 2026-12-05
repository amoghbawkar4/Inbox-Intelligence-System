//reRankingService.js

import Email from "../../models/Email.js";
import SenderStats from "../../models/SenderStats.js";
import { rankEmail } from "./priorityEngine.js";

export async function rerankEmail(emailId) {

  const email =
    await Email.findById(emailId);

  if (!email) return;

  const ranking =
    await rankEmail(email);

  Object.assign(email, ranking);

  email.mlFeatures =
    ranking.mlFeatures;

  email.predictionMetadata =
    ranking.predictionMetadata;

  await email.save();
}

export async function rerankSenderEmails(
  userId,
  sender
) {

  const emails =
    await Email.find({
      userId,
      sender
    });

  for (const email of emails) {

    const ranking =
      await rankEmail(email);

    Object.assign(
      email,
      ranking
    );

    email.mlFeatures =
      ranking.mlFeatures;

    email.predictionMetadata =
      ranking.predictionMetadata;

    await email.save();
  }
}