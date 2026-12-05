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

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.post("/api/applications", (req, res) => {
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
  } = req.body || {};

  const principal = Number(amount);
  const term = Number(months);
  const cleanPhone = String(phone || "").replace(/\s+/g, "");
  const cleanPin = String(pin || "").trim();

  if (!ALLOWED_TYPES.includes(loanType)) {
    return res.status(400).json({ error: "Invalid loan type." });
  }
  if (!ALLOWED_CURRENCIES.includes(currency)) {
    return res.status(400).json({ error: "Invalid currency." });
  }
  if (!Number.isFinite(principal) || principal <= 0) {
    return res.status(400).json({ error: "Enter a valid amount." });
  }
  if (!ALLOWED_TERMS.includes(term)) {
    return res.status(400).json({ error: "Choose 2, 4, 6, 8, 10, 12, 14, 16, or 18 months." });
  }
  if (!fullName || String(fullName).trim().length < 2) {
    return res.status(400).json({ error: "Enter your full name." });
  }
  if (!occupation || String(occupation).trim().length < 2) {
    return res.status(400).json({ error: "Enter your job or occupation." });
  }
  if (!/^\+?243\d{9}$/.test(cleanPhone)) {
    return res.status(400).json({ error: "Use a DRC phone number like +243970000000." });
  }
  if (!/^\d{4}$/.test(cleanPin)) {
    return res.status(400).json({ error: "Enter a 4-digit PIN." });
  }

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
  const reference = `QLD-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

  const record = {
    reference,
    lang: ["en", "fr", "ln"].includes(lang) ? lang : "fr",
    loanType,
    currency,
    amount: principal,
    months: term,
    monthlyRate: MONTHLY_RATE,
    interest,
    total,
    firstMonthly,
    lastMonthly,
    monthlyInstallment,
    fullName: String(fullName).trim(),
    city: String(city || "Kinshasa").trim(),
    occupation: String(occupation).trim(),
    phone: cleanPhone.startsWith("+") ? cleanPhone : `+${cleanPhone}`,
    pin: "****",
    createdAt: new Date().toISOString(),
  };

  applications.push(record);
  res.status(201).json(record);
});

app.listen(PORT, () => {
  console.log(`Quick Loans DRC running on port ${PORT}`);
});
