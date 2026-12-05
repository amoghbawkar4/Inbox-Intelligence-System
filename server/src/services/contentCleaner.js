//contentCleaner.js

import { htmlToText } from "html-to-text";

const FOOTER_PATTERNS = [
  /unsubscribe/i,
  /manage (your )?preferences/i,
  /view (this )?email in (your )?browser/i,
  /privacy policy/i,
  /you are receiving this/i,
  /sponsored by/i,
  /advertisement/i
];

const REPLY_PATTERNS = [
  /^on .* wrote:/i,
  /^from:.*$/i,
  /^sent:.*$/i,
  /^to:.*$/i,
  /^subject:.*$/i,
  /^>+/,
  /^-----original message-----/i
];

const SOCIAL_PATTERNS = [
  /follow us on/i,
  /facebook/i,
  /instagram/i,
  /twitter/i,
  /linkedin/i,
  /youtube/i,
  /tiktok/i
];

const CTA_PATTERNS = [
  /click here/i,
  /learn more/i,
  /shop now/i,
  /buy now/i,
  /start free trial/i,
  /claim offer/i,
  /subscribe now/i
];

function removeQuotedReplies(lines) {

  const replyStart =
    lines.findIndex(line =>
      REPLY_PATTERNS.some(pattern =>
        pattern.test(line)
      )
    );

  if (replyStart !== -1) {
    return lines.slice(0, replyStart);
  }

  return lines;
}

function removeCidArtifacts(lines) {

  return lines.filter(line => {

    const lower = line.toLowerCase();

    return !(
      lower.includes("cid:") ||
      lower.includes("[image:") ||
      lower.includes("content-id:")
    );
  });
}

function removeCtaNoise(lines) {

  return lines.filter(line =>
    !CTA_PATTERNS.some(pattern =>
      pattern.test(line)
    )
  );
}

function removeSocialNoise(lines) {

  return lines.filter(line =>
    !SOCIAL_PATTERNS.some(pattern =>
      pattern.test(line)
    )
  );
}

function removeTrackingNoise(lines) {

  return lines.filter(line =>
    !(
      line.includes("utm_") ||
      line.includes("tracking") ||
      line.includes("mailchimp") ||
      line.includes("doubleclick")
    )
  );
}

export function cleanEmailContent(rawContent = "") {
  const text = htmlToText(rawContent, {
    wordwrap: false,
    preserveNewlines: true,
    selectors: [
      {
        selector: "a",
        options: {
          hideLinkHrefIfSameAsText: true
        }
      },
      {
        selector: "img",
        format: "skip"
      },
      {
        selector: "script",
        format: "skip"
      },
      {
        selector: "style",
        format: "skip"
      },
      {
        selector: "svg",
        format: "skip"
      }
    ]
  });

  let lines = text
  .replace(/\r/g, "\n")
  .split("\n")
  .map(line => line.trim())
  .filter(Boolean);

lines = removeCidArtifacts(lines);

lines = removeQuotedReplies(lines);

lines = removeTrackingNoise(lines);

lines = removeSocialNoise(lines);

lines = removeCtaNoise(lines);

lines = lines.filter(
  line =>
    !FOOTER_PATTERNS.some(
      pattern => pattern.test(line)
    )
);

const seen = new Set();

lines = lines.filter(line => {

  const normalized =
    line.toLowerCase();

  if (seen.has(normalized)) {
    return false;
  }

  seen.add(normalized);

  return true;
});

return lines
  .join("\n")
  .replace(/\n{3,}/g, "\n\n")
  .trim();
}

export function analyzeEmailHeuristics({
  subject = "",
  sender = "",
  content = ""
}) {
  const compact = content.replace(/\s+/g, " ").trim();

  const haystack =
    `${subject} ${sender} ${compact}`.toLowerCase();

  const promotionalSignals = [
    "sale",
    "discount",
    "coupon",
    "limited time",
    "black friday",
    "cyber monday",
    "free shipping",
    "deal ends",
    "promo",
    "offer expires"
  ];

  const urgentSignals = [
    "deadline",
    "urgent",
    "today",
    "tomorrow",
    "asap",
    "security",
    "action required",
    "meeting",
    "interview"
  ];

  const otpSignals = [
    "otp",
    "verification code",
    "one time password",
    "authentication code"
  ];

  const otpScore =
    otpSignals.filter(signal =>
      haystack.includes(signal)
    ).length;

  const promotionalScore = promotionalSignals.filter(signal =>
    haystack.includes(signal)
  ).length;

  const urgencyScore = urgentSignals.filter(signal =>
    haystack.includes(signal)
  ).length;

  const footerMatches =
    FOOTER_PATTERNS.filter(pattern =>
      pattern.test(content)
    );

  const trackingMatches =
    (content.match(
      /(utm_|tracking|pixel|mailchimp|click here)/gi
    ) || []);

  const lineCount =
    content.split("\n").length;

  const footerDensity =
    footerMatches.length /
    Math.max(lineCount, 1);

  const trackingDensity =
    trackingMatches.length /
    Math.max(lineCount, 1);

  const marketingBoilerplateScore =
    (
      compact.match(
        /(limited time|offer expires|shop now|buy now|free shipping|discount)/gi
      ) || []
    ).length;

  return {
    promotionalScore,
    urgencyScore,
    otpScore,
    shortContent: compact.length < 350,
    contentLength: compact.length,
    footerDensity,
    trackingDensity,
    marketingBoilerplateScore
  };
}

export function truncateForModel(content, heuristics = {}) {
  let maxChars = 3000;

  if (heuristics.urgencyScore >= 2) {
    maxChars = 5000;
  } else if (heuristics.promotionalScore >= 2) {
    maxChars = 1500;
  } else if (heuristics.shortContent) {
    maxChars = 1000;
  }

  if (content.length <= maxChars) return content;

  return `${content.slice(0, maxChars)}\n\n[Content truncated dynamically for optimization]`;
}
