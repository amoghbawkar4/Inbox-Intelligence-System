export function buildFeatures(
  email,
  senderStats,
  interaction
) {
  return {
    finalPriorityScore:
      email.finalPriorityScore || 0,

    senderScore:
      email.senderScore || 0,

    recencyScore:
      email.recencyScore || 0,

    interactionScore:
      email.interactionScore || 0,

    openCount:
      senderStats?.openCount || 0,

    replyCount:
      senderStats?.replyCount || 0,

    starCount:
      senderStats?.starCount || 0,

    deleteCount:
      senderStats?.deleteCount || 0,

    engagementScore:
      senderStats?.engagementScore || 0,

    opened:
      interaction?.opened
        ? 1
        : 0,

    starred:
      interaction?.starred
        ? 1
        : 0,

    replied:
      interaction?.replied
        ? 1
        : 0
  };
}