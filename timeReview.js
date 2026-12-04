// The Timer page's weekly review: the AI reads a summary of your week (time per activity, revenue work vs
// distraction, your plan and goal, your LinkedIn results and what you wrote you did) and writes a short, concrete review.
// Only a summary is sent (never your DM messages). Max 6 reviews per person per day.
// In index.js:   const timeReview = require("./timeReview");
//                exports.timeReview = timeReview.timeReview;
// Uses the ANTHROPIC_API_KEY secret (already set for the content writer and the post ideas).

const {onCall, HttpsError} = require("firebase-functions/v2/https");
const {defineSecret} = require("firebase-functions/params");
const admin = require("firebase-admin");

const ANTHROPIC_API_KEY = defineSecret("ANTHROPIC_API_KEY");
const MODEL = "claude-sonnet-5-5";     // fast and sharp enough for a weekly review
const PER_DAY = 6;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const SYSTEM = `You are a sharp, warm productivity coach for business owners who win clients through LinkedIn
(posting, comments, DM outreach, follow-ups, booking sales calls). You get a JSON summary of one week from their
time tracker. Write a short, honest weekly review based ONLY on the numbers and notes you were given.

Rules:
- Be concrete: use their real activity names, hours and numbers. Never invent data.
- Revenue work (outreach, follow-ups, posts, calls) is what brings clients; say plainly when distractions or support
  work crowd it out, without moralising.
- Compare with their plan and weekly goal when present, and with last week when present.
- If results data is present (messages, replies, booked calls), connect time to results.
- Outreach target: outreachTarget says how many NEW conversations they must start per working day (Monday to
  Friday) and how many that means for the days of this week that count so far. Always judge newConversations
  against that expected number, with both numbers and the percentage (for example "30 of the 100 new
  conversations you needed, 30%"). Below the target is never "strong" or "good", even when the reply rate is
  high: a good reply rate on too few conversations is still too little volume, so say so plainly. When they are
  behind, the change for next week should help them reach the daily target.
- Plain, friendly English. No emojis, no hype, no em dashes.
- Give your review by calling the weekly_review tool, once.`;

// The AI fills in this form, so the review always comes back in the same shape.
const TOOL = {
  name: "weekly_review",
  description: "Hand back the weekly review.",
  input_schema: {
    type: "object",
    properties: {
      headline: {type: "string", description: "One sentence that sums up the week."},
      score: {type: "integer", minimum: 0, maximum: 100, description: "How well their time served revenue work, 0-100."},
      wins: {type: "array", items: {type: "string"}, maxItems: 3, description: "Up to 3 short points on what went well."},
      leak: {type: "string", description: "Their single biggest time leak, with the numbers."},
      change: {type: "string", description: "One specific change for next week, with a number (a time block, a limit or a target)."},
      focusTip: {type: "string", description: "One short tip about when or how they focus best, based on their hours."},
    },
    required: ["headline", "score", "wins", "leak", "change", "focusTip"],
  },
};

// Used only when the form isn't accepted: the same fields, as plain JSON text.
const TEXT_RULE = `- Reply with ONLY a JSON object, no other text, no code fences:
{"headline": "...", "score": 0-100, "wins": ["up to 3"], "leak": "...", "change": "...", "focusTip": "..."}`;

// Reads the review from the AI's answer: the filled-in form, or (just in case) a JSON object in its text.
function readReview(data) {
  const blocks = (data && data.content) || [];
  const tool = blocks.find((b) => b.type === "tool_use" && b.name === TOOL.name && b.input && typeof b.input === "object");
  if (tool) return tool.input;
  const text = blocks.filter((b) => b.type === "text").map((b) => b.text).join("").replace(/```json|```/g, "").trim();
  const a = text.indexOf("{"), z = text.lastIndexOf("}");
  if (a < 0 || z <= a) return null;
  try { return JSON.parse(text.slice(a, z + 1)); } catch (e) { return null; }
}

exports.timeReview = onCall({secrets: [ANTHROPIC_API_KEY], timeoutSeconds: 120, memory: "256MiB"}, async (req) => {
  if (!req.auth) throw new HttpsError("unauthenticated", "Please sign in first.");
  const week = req.data && req.data.week;
  if (!week || typeof week !== "object") throw new HttpsError("invalid-argument", "There's no week to review.");
  // the outreach target: 20 new conversations per working day (Monday to Friday)
  const PER_WORKDAY = 20;
  const start = new Date(String(week.week || "").slice(0, 10) + "T12:00:00Z"), wkToday = new Date(String(week.today || "").slice(0, 10) + "T12:00:00Z");
  let workdays = 5;
  if (!week.complete && !isNaN(start) && !isNaN(wkToday)) {
    workdays = 0;
    for (let d = new Date(start); d <= wkToday && workdays < 5; d.setUTCDate(d.getUTCDate() + 1)) if (d.getUTCDay() >= 1 && d.getUTCDay() <= 5) workdays++;
  }
  week.outreachTarget = {newConversationsPerWorkday: PER_WORKDAY, workdaysCounted: workdays, expectedNewConversations: PER_WORKDAY * workdays,
    note: week.complete ? "whole week (5 working days)" : "working days of this week so far, today included"};
  const json = JSON.stringify(week);
  if (json.length > 40000) throw new HttpsError("invalid-argument", "That week is too large to review.");
  if (!week.totalMinutes) throw new HttpsError("failed-precondition", "There are no sessions in that week yet.");

  // a few reviews per day per person
  const db = admin.firestore(), ref = db.collection("timeReviewLog").doc(req.auth.uid), today = new Date().toISOString().slice(0, 10);
  await db.runTransaction(async (t) => {
    const d = (await t.get(ref)).data() || {}, n = d.day === today ? (d.n || 0) : 0;
    if (n >= PER_DAY) throw new HttpsError("resource-exhausted", `You've asked for ${PER_DAY} reviews today. Try again tomorrow.`);
    t.set(ref, {day: today, n: n + 1, at: admin.firestore.FieldValue.serverTimestamp()});
  });

  // 1st choice: the AI fills in the form. If the model refuses that kind of request (code 400), it writes the JSON as plain text instead.
  const ask = (mode) => fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {"content-type": "application/json", "x-api-key": ANTHROPIC_API_KEY.value(), "anthropic-version": "2023-06-01"},
    body: JSON.stringify(Object.assign({model: MODEL, max_tokens: 3000, messages: [{role: "user", content: "Here is my week:\n" + json}]},
      mode === "form" ? {system: SYSTEM, tools: [TOOL], tool_choice: {type: "tool", name: TOOL.name}}
      : mode === "form-auto" ? {system: SYSTEM, tools: [TOOL], tool_choice: {type: "auto"}}
      : {system: SYSTEM.replace("- Give your review by calling the weekly_review tool, once.", TEXT_RULE)})),
  }).catch((e) => ({ok: false, status: 0, _e: e}));
  let out = null, lastStatus = 0, lastMsg = "", modes = ["form", "form-auto", "text"], m = 0;
  for (let attempt = 0; attempt < 5 && !out && m < modes.length; attempt++) {
    const res = await ask(modes[m]);
    lastStatus = res.status;
    if (!res.ok) {
      const body = res.text ? await res.text().catch(() => "") : String(res._e || "");
      try { lastMsg = (JSON.parse(body).error || {}).message || ""; } catch (e) { lastMsg = body.slice(0, 200); }
      console.error("timeReview: the AI answered", res.status, "mode", modes[m], body.slice(0, 600));
      if (res.status === 400) { m++; continue; }                          // this kind of request isn't accepted: try the next way
      if (![0, 429, 500, 502, 503, 529].includes(res.status)) break;   // a key or account problem: trying again won't help
      await wait(1500 * (attempt + 1)); continue;
    }
    const data = await res.json().catch(() => null);
    out = readReview(data);
    if (!out) { console.error("timeReview: unreadable answer", modes[m], data && data.stop_reason, JSON.stringify(data && data.content || "").slice(0, 600)); m++; }
  }
  if (!out) {
    if (lastStatus === 529 || lastStatus === 429) throw new HttpsError("unavailable", "The AI is busy right now. Please try again in a minute.");
    if (lastStatus && lastStatus !== 200) throw new HttpsError("unavailable", `The AI couldn't write the review (code ${lastStatus}${lastMsg ? ": " + lastMsg.slice(0, 160) : ""}).`);
    throw new HttpsError("internal", "The review didn't come through. Please try again.");
  }
  const str = (v, n) => String(v || "").replace(/\s+/g, " ").trim().slice(0, n);
  return {
    headline: str(out.headline, 220),
    score: Math.max(0, Math.min(100, Math.round(Number(out.score) || 0))),
    wins: (Array.isArray(out.wins) ? out.wins : []).slice(0, 3).map((w) => str(w, 240)).filter(Boolean),
    leak: str(out.leak, 320),
    change: str(out.change, 320),
    focusTip: str(out.focusTip, 240),
    model: MODEL,
  };
});
