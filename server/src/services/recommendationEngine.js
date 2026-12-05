export function buildRecommendations(
  email,
  ranking,
  heuristics
) {

  const content =
    `${email.subject}
     ${email.cleaned_content}`
      .toLowerCase();

  const tasks = [];

  const taskPatterns = [
    "action required",
    "complete",
    "submit",
    "upload",
    "review",
    "approve"
  ];

  taskPatterns.forEach(task => {
    if (content.includes(task)) {
      tasks.push(task);
    }
  });

  const meetingDetected =
    /meeting|calendar|zoom|google meet|teams/i
      .test(content);

  const unsubscribeSuggestion =
      ranking.priorityCategory === "Ignore"
   && ranking.promotionalPenalty >= 8;

  const ignoreProbability =
    Math.min(
      100,
      ranking.promotionalPenalty * 10
    );

  const attentionScore =
      ranking.finalPriorityScore
    + ranking.interactionScore;

  return {

    attentionScore,

    ignoreProbability,

    unsubscribeSuggestion,

    predictedAction:
      tasks.length
        ? "Complete pending task"
        : "Read",

    extractedTasks: tasks,

    meetingDetected,

    calendarSuggestion:
      meetingDetected
        ? "Consider adding to calendar"
        : null,

    followUpRecommendation:
      ranking.priorityCategory === "Urgent"
        ? "Follow up within 24 hours"
        : null
  };
}