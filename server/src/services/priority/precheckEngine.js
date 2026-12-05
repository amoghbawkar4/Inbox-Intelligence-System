//precheckEngine.js

export function shouldSummarize(email) {

  const content =
    `${email.subject} ${email.cleaned_content}`
      .toLowerCase();

  const promoWords = [
    "sale",
    "discount",
    "coupon",
    "promo",
    "free shipping",
    "limited time"
  ];

  const otpWords = [
    "otp",
    "verification code",
    "one time password",
    "authentication code"
  ];

  const trackingWords = [
    "unsubscribe",
    "privacy policy",
    "view in browser",
    "manage preferences"
  ];

  let promotionalHits = 0;

  promoWords.forEach(word => {
    if (content.includes(word))
      promotionalHits++;
  });

  const hasOtp =
    otpWords.some(word =>
      content.includes(word)
    );

  const trackingHits =
    trackingWords.filter(word =>
      content.includes(word)
    ).length;

  const contentLength =
    email.cleaned_content.length;

  if (hasOtp) {
    return {
      summarize: false,
      reason: "otp"
    };
  }

  if (
    promotionalHits >= 2 &&
    contentLength < 1500
    ) {
    return {
      summarize: false,
      reason: "promotional"
    };
  }

  if (
    trackingHits >= 3
  ) {
    return {
      summarize: false,
      reason: "tracking"
    };
  }

  return {
    summarize: true,
    reason: null
  };
}