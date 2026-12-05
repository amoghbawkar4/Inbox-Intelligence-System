export function buildPriorityReasons(scores) {

  const reasons = [];

  if (scores.urgencyScore > 0)
    reasons.push(
      "Urgency signals detected"
    );

  if (scores.senderScore > 0)
    reasons.push(
      "Trusted sender detected"
    );

  if (scores.recencyScore > 0)
    reasons.push(
      "Recently received"
    );

  if (scores.promotionalPenalty > 0)
    reasons.push(
      "Promotional content detected"
    );

  if (scores.otpDecay > 0)
    reasons.push(
      "Transactional message detected"
    );

  return reasons;
}