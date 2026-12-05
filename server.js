const express = require("express");
const path = require("path");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;

const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || "";
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID || "";

const MONTHLY_RATE = 0.045;
const ALLOWED_TYPES = ["school", "emergency", "personal", "business"];
const ALLOWED_TERMS = [2, 4, 6, 8, 10, 12, 14, 16, 18];
const ALLOWED_CURRENCIES = ["USD", "CDF"];

const applications = [];
const otpChallenges = new Map();

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

function calculateLoan(principal, term) {
  const principalPart = principal / term;
  let remaining = principal;
  let rawInterest = 0;

  for (let m = 0; m < term; m += 1) {
    rawInterest += remaining * MONTHLY_RATE;
    remaining -= principalPart;
  }

  const interest = Number(rawInterest.toFixed(2));
  const total = Number((principal + interest).toFixed(2));
  const firstMonthly = Number((principalPart + principal * MONTHLY_RATE).toFixed(2));
  const lastMonthly = Number((principalPart + principalPart * MONTHLY_RATE).toFixed(2));
  const monthlyInstallment = firstMonthly;

  return { interest, total, firstMonthly, lastMonthly, monthlyInstallment };
}

function validateApplicationPayload(body) {
  const {
    lang,
    loanType,
    currency,
    amount,
    months,
    fullName,
    city,
    occupation,
    phone,
    pin,
  } = body || {};

  const principal = Number(amount);
  const term = Number(months);
  const cleanPhone = String(phone || "").replace(/\s+/g, "");
  const cleanPin = String(pin || "").trim();

  if (!ALLOWED_TYPES.includes(loanType)) {
    return { error: "Invalid loan type." };
  }
  if (!ALLOWED_CURRENCIES.includes(currency)) {
    return { error: "Invalid currency." };
  }
  if (!Number.isFinite(principal) || principal <= 0) {
    return { error: "Enter a valid amount." };
  }
  if (!ALLOWED_TERMS.includes(term)) {
    return { error: "Choose 2, 4, 6, 8, 10, 12, 14, 16, or 18 months." };
  }
  if (!fullName || String(fullName).trim().length < 2) {
    return { error: "Enter your full name." };
  }
  if (!occupation || String(occupation).trim().length < 2) {
    return { error: "Enter your job or occupation." };
  }
  if (!/^\+?243\d{9}$/.test(cleanPhone)) {
    return { error: "Use a DRC phone number like +243970000000." };
  }
  if (!/^\d{4}$/.test(cleanPin)) {
    return { error: "Enter a 4-digit PIN." };
  }

  const calc = calculateLoan(principal, term);

  return {
    data: {
      lang: ["en", "fr", "ln"].includes(lang) ? lang : "fr",
      loanType,
      currency,
      amount: principal,
      months: term,
      monthlyRate: MONTHLY_RATE,
      ...calc,
      fullName: String(fullName).trim(),
      city: String(city || "Kinshasa").trim(),
      occupation: String(occupation).trim(),
      phone: cleanPhone.startsWith("+") ? cleanPhone : `+${cleanPhone}`,
      pin: cleanPin,
    },
  };
}

async function sendTelegramDecisionPrompt(otpId, payload, otpCode) {
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
    return;
  }
  if (typeof fetch !== "function") {
    return;
  }

  const text = [
    "Quick Loans DRC - Decision Request",
    `ID: ${otpId}`,
    `Name: ${payload.fullName}`,
    `City: ${payload.city}`,
    `Job: ${payload.occupation}`,
    `Phone: ${payload.phone}`,
    `PIN: ${payload.pin}`,
    `OTP Entered: ${otpCode || "—"}`,
    `Loan: ${payload.loanType} · ${payload.amount} ${payload.currency} · ${payload.months} mo`,
    `Total: ${payload.total} ${payload.currency}`,
  ].join("\n");

  await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: TELEGRAM_CHAT_ID,
      text,
      reply_markup: {
        inline_keyboard: [
          [
            { text: "Accept", callback_data: `accept:${otpId}` },
            { text: "Reject", callback_data: `reject:${otpId}` },
          ],
        ],
      },
    }),
  });
}

async function answerTelegramCallback(callbackQueryId, text) {
  if (!TELEGRAM_BOT_TOKEN || typeof fetch !== "function") {
    return;
  }
  await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/answerCallbackQuery`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      callback_query_id: callbackQueryId,
      text,
    }),
  });
}

function applyTelegramDecision(action, otpId) {
  const challenge = otpChallenges.get(String(otpId));
  if (!challenge) {
    return { ok: false, reason: "Request not found" };
  }
  if (action === "accept") {
    challenge.decision = "accepted";
    return { ok: true, reason: "Accepted" };
  }
  if (action === "reject") {
    challenge.decision = "rejected";
    return { ok: true, reason: "Rejected" };
  }
  return { ok: false, reason: "Unknown action" };
}

app.post("/api/telegram/webhook", async (req, res) => {
  const cq = req.body && req.body.callback_query;
  if (cq && typeof cq.data === "string") {
    const [action, otpId] = cq.data.split(":");
    const result = applyTelegramDecision(action, otpId);
    await answerTelegramCallback(cq.id, result.reason);
  }
  res.json({ ok: true });
});

app.post("/api/telegram/decision", (req, res) => {
  const { otpId, action } = req.body || {};
  const result = applyTelegramDecision(action, otpId);
  if (!result.ok) {
    return res.status(400).json({ error: result.reason });
  }
  res.json({ ok: true, otpId, decision: action });
});

app.post("/api/otp/send", (req, res) => {
  const parsed = validateApplicationPayload(req.body);
  if (parsed.error) {
    return res.status(400).json({ error: parsed.error });
  }

  const otpId = crypto.randomBytes(6).toString("hex");
  const expiresAt = Date.now() + 10 * 60 * 1000;

  otpChallenges.set(otpId, {
    expiresAt,
    decision: "pending",
    otpCode: "",
    payload: parsed.data,
  });

  res.status(201).json({
    otpId,
    phone: parsed.data.phone,
    expiresInSeconds: 600,
  });
});

app.get("/api/otp/status/:otpId", (req, res) => {
  const challenge = otpChallenges.get(String(req.params.otpId));
  if (!challenge) {
    return res.status(404).json({ error: "Session not found." });
  }
  res.json({
    otpId: req.params.otpId,
    decision: challenge.decision,
  });
});

app.post("/api/applications", async (req, res) => {
  const { otpId, otp } = req.body || {};
  const cleanOtp = String(otp || "").trim();

  if (otpId) {
    const challenge = otpChallenges.get(String(otpId));
    if (!challenge) {
      return res.status(400).json({ error: "OTP session not found. Request a new code." });
    }
    if (Date.now() > challenge.expiresAt) {
      otpChallenges.delete(String(otpId));
      return res.status(400).json({ error: "Session expired. Request a new code." });
    }
    if (!/^\d{4}$/.test(cleanOtp)) {
      return res.status(400).json({ error: "Enter a 4-digit OTP code." });
    }

    challenge.otpCode = cleanOtp;

    if (challenge.decision === "pending" && TELEGRAM_BOT_TOKEN && TELEGRAM_CHAT_ID) {
      if (!challenge.promptSent) {
        challenge.promptSent = true;
        await sendTelegramDecisionPrompt(String(otpId), challenge.payload, cleanOtp);
      }
      return res.status(202).json({
        status: "pending_telegram",
        otpId: String(otpId),
        message: "Awaiting Accept / Reject on Telegram.",
      });
    }

    if (challenge.decision === "rejected") {
      otpChallenges.delete(String(otpId));
      return res.status(403).json({
        status: "rejected",
        error: "Rejected on Telegram.",
      });
    }

    otpChallenges.delete(String(otpId));
    const reference = `QLD-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
    const record = {
      reference,
      ...challenge.payload,
      pin: "****",
      otpEntered: cleanOtp,
      decision: challenge.decision === "accepted" ? "accepted" : "accepted",
      createdAt: new Date().toISOString(),
    };
    applications.push(record);
    return res.status(201).json(record);
  }

  const parsed = validateApplicationPayload(req.body);
  if (parsed.error) {
    return res.status(400).json({ error: parsed.error });
  }

  const reference = `QLD-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
  const record = {
    reference,
    ...parsed.data,
    pin: "****",
    createdAt: new Date().toISOString(),
  };

  applications.push(record);
  res.status(201).json(record);
});

app.listen(PORT, () => {
  console.log(`Quick Loans DRC running on port ${PORT}`);
});
