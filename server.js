const express = require("express");
const path = require("path");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;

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
      pin: "****",
    },
  };
}

app.post("/api/otp/send", (req, res) => {
  const parsed = validateApplicationPayload(req.body);
  if (parsed.error) {
    return res.status(400).json({ error: parsed.error });
  }

  const otpId = crypto.randomBytes(6).toString("hex");
  const code = String(crypto.randomInt(1000, 10000));
  const expiresAt = Date.now() + 5 * 60 * 1000;

  otpChallenges.set(otpId, {
    code,
    expiresAt,
    payload: parsed.data,
  });

  res.status(201).json({
    otpId,
    phone: parsed.data.phone,
    expiresInSeconds: 300,
    demoOtp: code,
  });
});

app.post("/api/applications", (req, res) => {
  const { otpId, otp } = req.body || {};
  const cleanOtp = String(otp || "").trim();

  if (otpId) {
    const challenge = otpChallenges.get(String(otpId));
    if (!challenge) {
      return res.status(400).json({ error: "OTP session not found. Request a new code." });
    }
    if (Date.now() > challenge.expiresAt) {
      otpChallenges.delete(String(otpId));
      return res.status(400).json({ error: "OTP code expired. Request a new code." });
    }
    if (!/^\d{4}$/.test(cleanOtp) || cleanOtp !== challenge.code) {
      return res.status(400).json({ error: "Invalid 4-digit OTP code." });
    }

    otpChallenges.delete(String(otpId));
    const reference = `QLD-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
    const record = {
      reference,
      ...challenge.payload,
      otpVerified: true,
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
    otpVerified: false,
    createdAt: new Date().toISOString(),
  };

  applications.push(record);
  res.status(201).json(record);
});

app.listen(PORT, () => {
  console.log(`Quick Loans DRC running on port ${PORT}`);
});
