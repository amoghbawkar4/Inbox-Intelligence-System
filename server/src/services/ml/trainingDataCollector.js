export function collectTrainingRecord({
  email,
  senderStats,
  interaction
}) {

  return {
    emailId:
      email._id,

    sender:
      email.sender,

    finalPriorityScore:
      email.finalPriorityScore,

    opened:
      interaction?.opened,

    replied:
      interaction?.replied,

    starred:
      interaction?.starred,

    timestamp:
      new Date()
  };
}