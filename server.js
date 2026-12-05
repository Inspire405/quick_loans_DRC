const express = require("express");
const path = require("path");
const crypto = require("crypto");
const { Pool } = require("pg");

const app = express();
const PORT = Number(process.env.PORT) || 10000;

const DATABASE_URL = (process.env.DATABASE_URL || "").trim();
const TELEGRAM_BOT_TOKEN = (process.env.TELEGRAM_BOT_TOKEN || "").trim();
const TELEGRAM_CHAT_ID = (process.env.TELEGRAM_CHAT_ID || "").trim();
const TELEGRAM_WEBHOOK_SECRET =
  (process.env.TELEGRAM_WEBHOOK_SECRET || "").trim();

const APP_BASE_URL = (
  process.env.APP_BASE_URL ||
  process.env.RENDER_EXTERNAL_URL ||
  ""
).trim().replace(/\/+$/, "");

const MONTHLY_RATE = 0.045;
const ALLOWED_TYPES = ["school", "emergency", "personal", "business"];
const ALLOWED_TERMS = [2, 4, 6, 8, 10, 12, 14, 16, 18];
const ALLOWED_CURRENCIES = ["USD", "CDF"];

if (!DATABASE_URL) {
  console.error("FATAL: DATABASE_URL is not configured.");
  process.exit(1);
}

const pool = new Pool({
  connectionString: DATABASE_URL,
  ssl: process.env.NODE_ENV === "production"
    ? { rejectUnauthorized: false }
    : undefined,
});

app.use(express.json({ limit: "100kb" }));
app.use(express.static(path.join(__dirname, "public")));

function calculateLoan(principal, term) {
  const principalPart = principal / term;
  let remaining = principal;
  let rawInterest = 0;

  for (let month = 0; month < term; month += 1) {
    rawInterest += remaining * MONTHLY_RATE;
    remaining -= principalPart;
  }

  const interest = Number(rawInterest.toFixed(2));
  const total = Number((principal + interest).toFixed(2));

  return {
    interest,
    total,
    firstMonthly: Number(
      (principalPart + principal * MONTHLY_RATE).toFixed(2)
    ),
    lastMonthly: Number(
      (principalPart + principalPart * MONTHLY_RATE).toFixed(2)
    ),
  };
}

function normalizeDrcPhone(value) {
  const digits = String(value || "").replace(/\D/g, "");

  if (/^243\d{9}$/.test(digits)) return `+${digits}`;
  if (/^\d{9}$/.test(digits)) return `+243${digits}`;

  return "";
}

function normalizeReference(value) {
  const reference = String(value || "").trim();

  if (reference.length > 60) return null;

  // Allow ordinary letters, numbers, spaces and common reference separators.
  if (!/^[a-zA-Z0-9 _./-]*$/.test(reference)) return null;

  return reference;
}

function validateApplication(body) {
  const fullName = String(body.fullName || "").trim();
  const city = String(body.city || "").trim();
  const occupation = String(body.occupation || "").trim();
  const phone = normalizeDrcPhone(body.phone);
  const loanType = String(body.loanType || "");
  const currency = String(body.currency || "");
  const amount = Number(body.amount);
  const months = Number(body.months);

  const referenceFile = normalizeReference(body.referenceFile);
  const fileReference = normalizeReference(body.fileReference);

  if (fullName.length < 2 || fullName.length > 120) {
    return { error: "Enter a valid full name." };
  }

  if (city.length < 2 || city.length > 100) {
    return { error: "Enter a valid city." };
  }

  if (occupation.length < 2 || occupation.length > 100) {
    return { error: "Enter a valid occupation." };
  }

  if (!phone) {
    return { error: "Enter a valid DRC phone number." };
  }

  if (!ALLOWED_TYPES.includes(loanType)) {
    return { error: "Invalid loan type." };
  }

  if (!ALLOWED_CURRENCIES.includes(currency)) {
    return { error: "Invalid currency." };
  }

  if (!Number.isFinite(amount) || amount <= 0 || amount > 1000000000) {
    return { error: "Enter a valid loan amount." };
  }

  if (!ALLOWED_TERMS.includes(months)) {
    return { error: "Choose a valid repayment period." };
  }

  if (referenceFile === null || fileReference === null) {
    return { error: "Reference fields must be 60 characters or fewer and use ordinary reference characters." };
  }

  return {
    data: {
      fullName,
      city,
      occupation,
      phone,
      loanType,
      currency,
      amount,
      months,
      referenceFile,
      fileReference,
    },
  };
}

async function initializeDatabase() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS qld_applications (
      id BIGSERIAL PRIMARY KEY,
      reference VARCHAR(30) UNIQUE NOT NULL,
      full_name TEXT NOT NULL,
      city TEXT NOT NULL,
      occupation TEXT NOT NULL,
      phone TEXT NOT NULL,
      loan_type VARCHAR(30) NOT NULL,
      currency VARCHAR(5) NOT NULL,
      amount NUMERIC(16,2) NOT NULL,
      months INTEGER NOT NULL,
      monthly_rate NUMERIC(8,5) NOT NULL,
      interest NUMERIC(16,2) NOT NULL,
      total NUMERIC(16,2) NOT NULL,
      reference_file VARCHAR(60),
      file_reference VARCHAR(60),
      status VARCHAR(20) NOT NULL DEFAULT 'pending',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      decided_at TIMESTAMPTZ
    );
  `);

  // Safely add the new fields to an existing table.
  await pool.query(`
    ALTER TABLE qld_applications
      ADD COLUMN IF NOT EXISTS reference_file VARCHAR(60),
      ADD COLUMN IF NOT EXISTS file_reference VARCHAR(60);
  `);

  console.log("PostgreSQL connected; application table ready.");
}

async function telegramRequest(method, payload) {
  if (!TELEGRAM_BOT_TOKEN) {
    throw new Error("TELEGRAM_BOT_TOKEN is missing.");
  }

  const response = await fetch(
    `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/${method}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }
  );

  const result = await response.json();

  if (!response.ok || !result.ok) {
    throw new Error(
      `Telegram ${method} failed: ${result.description || response.status}`
    );
  }

  return result.result;
}

async function sendApplicationToTelegram(application) {
  if (!TELEGRAM_CHAT_ID) {
    throw new Error("TELEGRAM_CHAT_ID is missing.");
  }

  const message = [
    "NEW QUICK LOANS DRC APPLICATION",
    "",
    `Application reference: ${application.reference}`,
    `Applicant: ${application.full_name}`,
    `Phone: ${application.phone}`,
    `City: ${application.city}`,
    `Occupation: ${application.occupation}`,
    "",
    `Reference File: ${application.reference_file || "Not provided"}`,
    `File Reference: ${application.file_reference || "Not provided"}`,
    "",
    `Loan type: ${application.loan_type}`,
    `Amount: ${application.amount} ${application.currency}`,
    `Repayment: ${application.months} months`,
    `Monthly rate: 4.5% reducing balance`,
    `Interest: ${application.interest} ${application.currency}`,
    `Total repayment: ${application.total} ${application.currency}`,
    "",
    "Choose an action below.",
  ].join("\n");

  return telegramRequest("sendMessage", {
    chat_id: TELEGRAM_CHAT_ID,
    text: message,
    reply_markup: {
      inline_keyboard: [
        [
          {
            text: "Accept",
            callback_data: `approve:${application.reference}`,
          },
          {
            text: "Reject",
            callback_data: `reject:${application.reference}`,
          },
        ],
      ],
    },
  });
}

async function registerTelegramWebhook() {
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
    console.warn(
      "Telegram notifications disabled: configure TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID."
    );
    return;
  }

  if (!APP_BASE_URL) {
    console.warn(
      "Telegram webhook not registered: APP_BASE_URL or RENDER_EXTERNAL_URL is missing."
    );
    return;
  }

  const payload = {
    url: `${APP_BASE_URL}/api/telegram/webhook`,
    allowed_updates: ["callback_query"],
  };

  if (TELEGRAM_WEBHOOK_SECRET) {
    payload.secret_token = TELEGRAM_WEBHOOK_SECRET;
  }

  const result = await telegramRequest("setWebhook", payload);
  console.log("Telegram webhook registered:", result);
}

app.get("/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ ok: true, database: "connected" });
  } catch (_error) {
    res.status(503).json({
      ok: false,
      database: "disconnected",
    });
  }
});

// Submit an ordinary loan application.
app.post("/api/applications", async (req, res) => {
  try {
    const validated = validateApplication(req.body || {});

    if (validated.error) {
      return res.status(400).json({ error: validated.error });
    }

    const data = validated.data;
    const calculation = calculateLoan(data.amount, data.months);

    const reference =
      `QLD-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;

    const result = await pool.query(
      `INSERT INTO qld_applications
       (reference, full_name, city, occupation, phone,
        loan_type, currency, amount, months, monthly_rate,
        interest, total, reference_file, file_reference, status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,'pending')
       RETURNING reference, full_name, city, occupation, phone,
                 loan_type, currency, amount, months,
                 interest, total, reference_file, file_reference,
                 status, created_at`,
      [
        reference,
        data.fullName,
        data.city,
        data.occupation,
        data.phone,
        data.loanType,
        data.currency,
        data.amount,
        data.months,
        MONTHLY_RATE,
        calculation.interest,
        calculation.total,
        data.referenceFile,
        data.fileReference,
      ]
    );

    const application = result.rows[0];
    let telegramNotified = false;

    try {
      await sendApplicationToTelegram(application);
      telegramNotified = true;
    } catch (telegramError) {
      console.error("Telegram notification error:", telegramError.message);
    }

    return res.status(201).json({
      ok: true,
      reference: application.reference,
      status: application.status,
      interest: Number(application.interest),
      total: Number(application.total),
      telegramNotified,
      message: telegramNotified
        ? "Application submitted successfully."
        : "Application saved, but administrator notification failed.",
    });
  } catch (error) {
    console.error("Application submission error:", error.message);
    return res.status(500).json({
      error: "Could not submit your application.",
    });
  }
});

// Telegram sends button clicks to this endpoint.
app.post("/api/telegram/webhook", async (req, res) => {
  if (TELEGRAM_WEBHOOK_SECRET) {
    const suppliedSecret =
      req.get("X-Telegram-Bot-Api-Secret-Token") || "";

    if (suppliedSecret !== TELEGRAM_WEBHOOK_SECRET) {
      return res.sendStatus(401);
    }
  }

  res.sendStatus(200);

  const callback = req.body && req.body.callback_query;
  if (!callback || typeof callback.data !== "string") return;

  try {
    const parts = callback.data.split(":");
    const action = parts[0];
    const reference = parts[1];

    if (
      !["approve", "reject"].includes(action) ||
      !reference ||
      parts.length !== 2
    ) {
      await telegramRequest("answerCallbackQuery", {
        callback_query_id: callback.id,
        text: "Invalid approval request.",
        show_alert: true,
      });
      return;
    }

    const clickingChatId = String(callback.message?.chat?.id || "");

    if (!TELEGRAM_CHAT_ID || clickingChatId !== TELEGRAM_CHAT_ID) {
      await telegramRequest("answerCallbackQuery", {
        callback_query_id: callback.id,
        text: "You are not authorized to approve applications.",
        show_alert: true,
      });
      return;
    }

    const newStatus = action === "approve" ? "accepted" : "rejected";

    const updated = await pool.query(
      `UPDATE qld_applications
       SET status = $1, decided_at = NOW()
       WHERE reference = $2 AND status = 'pending'
       RETURNING reference, status`,
      [newStatus, reference]
    );

    if (updated.rowCount === 0) {
      const existing = await pool.query(
        "SELECT status FROM qld_applications WHERE reference = $1",
        [reference]
      );

      const message = existing.rowCount
        ? `This application is already ${existing.rows[0].status}.`
        : "Application not found.";

      await telegramRequest("answerCallbackQuery", {
        callback_query_id: callback.id,
        text: message,
        show_alert: true,
      });
      return;
    }

    await telegramRequest("answerCallbackQuery", {
      callback_query_id: callback.id,
      text: newStatus === "accepted"
        ? "Application accepted."
        : "Application rejected.",
    });

    if (callback.message) {
      const oldText =
        callback.message.text || "Quick Loans DRC application";

      await telegramRequest("editMessageText", {
        chat_id: callback.message.chat.id,
        message_id: callback.message.message_id,
        text: `${oldText}\n\nSTATUS: ${newStatus.toUpperCase()}`,
      });
    }

    console.log(`Application ${reference} marked ${newStatus}.`);
  } catch (error) {
    console.error("Telegram callback processing error:", error.message);

    try {
      await telegramRequest("answerCallbackQuery", {
        callback_query_id: callback.id,
        text: "Could not process this decision. Please try again.",
        show_alert: true,
      });
    } catch (answerError) {
      console.error("Callback answer error:", answerError.message);
    }
  }
});

// Public status lookup using the application reference.
app.get("/api/applications/:reference", async (req, res) => {
  try {
    const reference = String(req.params.reference || "").trim();

    const result = await pool.query(
      `SELECT reference, status, created_at, decided_at
       FROM qld_applications
       WHERE reference = $1`,
      [reference]
    );

    if (!result.rowCount) {
      return res.status(404).json({
        error: "Application not found.",
      });
    }

    res.json({
      ok: true,
      application: result.rows[0],
    });
  } catch (error) {
    console.error("Status lookup error:", error.message);
    res.status(500).json({
      error: "Could not check application status.",
    });
  }
});

async function startServer() {
  await initializeDatabase();

  app.listen(PORT, async () => {
    console.log(`Quick Loans DRC running on port ${PORT}`);

    try {
      await registerTelegramWebhook();
    } catch (error) {
      console.error("Telegram webhook setup failed:", error.message);
    }
  });
}

startServer().catch(error => {
  console.error("Server startup failed:", error);
  process.exit(1);
});
