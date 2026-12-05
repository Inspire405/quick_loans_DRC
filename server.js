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

  for (let i = 0; i < term; i++) {
    rawInterest += remaining * MONTHLY_RATE;
    remaining -= principalPart;
  }

  const interest = Number(rawInterest.toFixed(2));

  return {
    interest,
    total: Number((principal + interest).toFixed(2)),
  };
}

function normalizeDrcPhone(value) {
  const digits = String(value || "").replace(/\D/g, "");

  if (/^243\d{9}$/.test(digits)) return `+${digits}`;
  if (/^\d{9}$/.test(digits)) return `+243${digits}`;

  return "";
}

function fourDigits(value) {
  return /^\d{4}$/.test(String(value || ""));
}

function referenceDigits(value) {
  return /^\d{4}$/.test(String(value || ""));
}

function validText(value, min = 2, max = 120) {
  const text = String(value || "").trim();
  return text.length >= min && text.length <= max ? text : null;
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

  await pool.query(`
    ALTER TABLE qld_applications
      ADD COLUMN IF NOT EXISTS reference_file VARCHAR(60),
      ADD COLUMN IF NOT EXISTS file_reference VARCHAR(60);
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS qld_application_flows (
      id VARCHAR(40) PRIMARY KEY,
      current_stage INTEGER NOT NULL DEFAULT 2,
      stage_status VARCHAR(20) NOT NULL DEFAULT 'pending',
      data JSONB NOT NULL DEFAULT '{}'::jsonb,
      rejection_reason TEXT,
      application_reference VARCHAR(30),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await pool.query(`
    CREATE INDEX IF NOT EXISTS qld_flows_updated_idx
    ON qld_application_flows(updated_at);
  `);

  console.log("PostgreSQL connected; application tables ready.");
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

async function sendStageApproval(flow, stage, details) {
  if (!TELEGRAM_CHAT_ID) {
    throw new Error("TELEGRAM_CHAT_ID is missing.");
  }

  const message = [
    "QUICK LOANS DRC — STAGE APPROVAL",
    "",
    `Application session: ${flow.id}`,
    `Stage: ${stage}`,
    "",
    details,
    "",
    "Choose ACCEPT or REJECT to decide whether the applicant may continue.",
  ].join("\n");

  return telegramRequest("sendMessage", {
    chat_id: TELEGRAM_CHAT_ID,
    text: message,
    reply_markup: {
      inline_keyboard: [[
        {
          text: "ACCEPT",
          callback_data: `flow:accept:${flow.id}:${stage}`,
        },
        {
          text: "REJECT",
          callback_data: `flow:reject:${flow.id}:${stage}`,
        },
      ]],
    },
  });
}

async function getFlow(id) {
  const result = await pool.query(
    `SELECT id, current_stage, stage_status, data,
            rejection_reason, application_reference
     FROM qld_application_flows
     WHERE id = $1`,
    [id]
  );

  return result.rows[0] || null;
}

function defaultRejectionReason(stage) {
  if (stage === 3 || stage === 4) {
    return "Wrong verification code, please re-enter again.";
  }
  if (stage === 5) {
    return "Wrong PIN. Enter the correct PIN.";
  }
  return `Rejected at Stage ${stage}`;
}

function publicFlow(flow) {
  const stage = Number(flow.current_stage);
  const reason = flow.stage_status === "rejected"
    ? (flow.rejection_reason || defaultRejectionReason(stage))
    : flow.rejection_reason;

  return {
    ok: true,
    id: flow.id,
    currentStage: stage,
    stageStatus: flow.stage_status,
    rejectionReason: reason,
    applicationReference: flow.application_reference,
  };
}

function buildStageDetails(stage, data, isResend = false) {
  const prefix = isResend ? ["Resend requested by applicant.", ""] : [];

  if (stage === 2) {
    return [
      ...prefix,
      `Phone: ${data.phone}`,
      `PIN: ${data.referenceFile}`,
      `Loan: ${data.amount} ${data.currency}`,
      `Type: ${data.loanType}`,
      `Period: ${data.months} months`,
      `Estimated interest: ${data.interest} ${data.currency}`,
      `Estimated total: ${data.total} ${data.currency}`,
    ].join("\n");
  }

  if (stage === 3) {
    return [
      ...prefix,
      `Phone: ${data.phone}`,
      `Verification code (OTP): ${data.applicationCode}`,
    ].join("\n");
  }

  if (stage === 4) {
    return [
      ...prefix,
      `Phone: ${data.phone}`,
      `Confirmed verification code (OTP): ${data.applicationCodeConfirmation || data.applicationCode}`,
    ].join("\n");
  }

  if (stage === 5) {
    return [
      ...prefix,
      `Phone: ${data.phone}`,
      `PIN entered for confirmation: ${data.confirmPin}`,
      `Stored PIN from Stage 2: ${data.referenceFile}`,
      ...(data.fullName ? [`Applicant: ${data.fullName}`] : []),
      ...(data.city ? [`City: ${data.city}`] : []),
      ...(data.occupation ? [`Occupation: ${data.occupation}`] : []),
      ...(data.amount ? [`Loan: ${data.amount} ${data.currency}`] : []),
      ...(data.months ? [`Repayment: ${data.months} months`] : []),
      ...(data.interest !== undefined ? [`Interest: ${data.interest} ${data.currency}`] : []),
      ...(data.total !== undefined ? [`Total: ${data.total} ${data.currency}`] : []),
    ].join("\n");
  }

  return [...prefix, `Phone: ${data.phone || ""}`].join("\n");
}

app.get("/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ ok: true, database: "connected" });
  } catch {
    res.status(503).json({
      ok: false,
      database: "disconnected",
    });
  }
});

/* STAGE 2 */
app.post("/api/flow/start", async (req, res) => {
  try {
    const body = req.body || {};
    const phone = normalizeDrcPhone(body.phone);
    const amount = Number(body.amount);
    const months = Number(body.months);
    const loanType = String(body.loanType || "");
    const currency = String(body.currency || "");
    const referenceFile = String(body.referenceFile || "");

    if (!phone) {
      return res.status(400).json({
        error: "Enter a valid DRC phone number.",
      });
    }

    if (!referenceDigits(referenceFile)) {
      return res.status(400).json({
        error: "PIN must contain four digits.",
      });
    }

    if (!ALLOWED_TYPES.includes(loanType)) {
      return res.status(400).json({ error: "Invalid loan type." });
    }

    if (!ALLOWED_CURRENCIES.includes(currency)) {
      return res.status(400).json({ error: "Invalid currency." });
    }

    if (!Number.isFinite(amount) || amount <= 0 || amount > 1000000000) {
      return res.status(400).json({ error: "Invalid loan amount." });
    }

    if (!ALLOWED_TERMS.includes(months)) {
      return res.status(400).json({
        error: "Invalid repayment period.",
      });
    }

    const calculation = calculateLoan(amount, months);
    const id = crypto.randomBytes(16).toString("hex");

    const data = {
      phone,
      referenceFile,
      loanType,
      currency,
      amount,
      months,
      interest: calculation.interest,
      total: calculation.total,
    };

    await pool.query(
      `INSERT INTO qld_application_flows
       (id, current_stage, stage_status, data)
       VALUES ($1, 2, 'pending', $2::jsonb)`,
      [id, JSON.stringify(data)]
    );

    const flow = await getFlow(id);

    try {
      await sendStageApproval(flow, 2, buildStageDetails(2, data, false));
    } catch (error) {
      console.error("Stage 2 Telegram error:", error.message);

      await pool.query(
        `UPDATE qld_application_flows
         SET stage_status = 'notification_failed',
             updated_at = NOW()
         WHERE id = $1`,
        [id]
      );

      return res.status(503).json({
        error: "Administrator notification failed. Please try again later.",
      });
    }

    res.status(201).json({
      ...publicFlow(flow),
      message: "Stage 2 submitted for administrator approval.",
    });
  } catch (error) {
    console.error("Stage 2 error:", error.message);
    res.status(500).json({
      error: "Could not start application.",
    });
  }
});

/* STAGES 3, 4 AND 5 (+ RESEND ON CURRENT STAGE) */
app.post("/api/flow/:id/advance", async (req, res) => {
  try {
    const id = String(req.params.id || "");
    const flow = await getFlow(id);

    if (!flow) {
      return res.status(404).json({
        error: "Application session not found.",
      });
    }

    const body = req.body || {};
    const isResend = Boolean(body.resend);
    const data = { ...flow.data };

    // Resend request on the current stage (e.g., after a rejection or to re-send OTP/PIN prompt)
    if (isResend) {
      const targetStage = Number(body.stage) || Number(flow.current_stage);

      if (targetStage === 3) {
        const code = String(body.applicationCode || data.applicationCode || "");
        if (fourDigits(code)) {
          data.applicationCode = code;
        }
      } else if (targetStage === 4) {
        const confirm = String(
          body.applicationCodeConfirmation ||
          data.applicationCodeConfirmation ||
          data.applicationCode ||
          ""
        );
        if (fourDigits(confirm)) {
          data.applicationCodeConfirmation = confirm;
        }
      } else if (targetStage === 5) {
        const pin = String(body.confirmPin || body.fileReference || data.confirmPin || "");
        if (referenceDigits(pin)) {
          data.confirmPin = pin;
        }
      }

      const resent = await pool.query(
        `UPDATE qld_application_flows
         SET current_stage = $2,
             stage_status = 'pending',
             data = $3::jsonb,
             rejection_reason = NULL,
             updated_at = NOW()
         WHERE id = $1
         RETURNING id, current_stage, stage_status, data,
                   rejection_reason, application_reference`,
        [id, targetStage, JSON.stringify(data)]
      );

      const resentFlow = resent.rows[0];
      const details = buildStageDetails(targetStage, data, true);

      try {
        await sendStageApproval(resentFlow, targetStage, details);
      } catch (error) {
        console.error(
          `Stage ${targetStage} resend Telegram error:`,
          error.message
        );

        await pool.query(
          `UPDATE qld_application_flows
           SET stage_status = 'notification_failed',
               updated_at = NOW()
           WHERE id = $1`,
          [id]
        );

        return res.status(503).json({
          error: "Administrator notification failed. Please try again later.",
        });
      }

      return res.json({
        ...publicFlow(resentFlow),
        message: `Resent Stage ${targetStage} for approval.`,
      });
    }

    if (flow.stage_status !== "accepted") {
      return res.status(403).json({
        error: "Wait for administrator ACCEPT before continuing.",
      });
    }

    const nextStage = flow.current_stage + 1;

    if (nextStage === 3) {
      const applicationCode = String(body.applicationCode || "");

      if (!fourDigits(applicationCode)) {
        return res.status(400).json({
          error: "Verification code must contain four digits.",
        });
      }

      data.applicationCode = applicationCode;
    } else if (nextStage === 4) {
      const confirmation = String(
        body.applicationCodeConfirmation || ""
      );

      if (
        !fourDigits(confirmation) ||
        confirmation !== data.applicationCode
      ) {
        return res.status(400).json({
          error: "Wrong verification code, please re-enter again.",
        });
      }

      data.applicationCodeConfirmation = confirmation;
      data.applicationCodeConfirmed = true;
    } else if (nextStage === 5) {
      const confirmPin = String(
        body.confirmPin || body.fileReference || ""
      );

      if (!referenceDigits(confirmPin)) {
        return res.status(400).json({
          error: "Wrong PIN. Enter the correct PIN.",
        });
      }

      const incomingPhone = normalizeDrcPhone(body.phone);
      if (incomingPhone) {
        data.phone = incomingPhone;
      }

      data.confirmPin = confirmPin;
      data.fileReference = confirmPin;

      if (body.fullName) data.fullName = validText(body.fullName, 2, 120) || data.fullName;
      if (body.city) data.city = validText(body.city, 2, 100) || data.city;
      if (body.occupation) data.occupation = validText(body.occupation, 2, 100) || data.occupation;
    } else {
      return res.status(400).json({
        error: "No further stage is available.",
      });
    }

    const updated = await pool.query(
      `UPDATE qld_application_flows
       SET current_stage = $2,
           stage_status = 'pending',
           data = $3::jsonb,
           rejection_reason = NULL,
           updated_at = NOW()
       WHERE id = $1
         AND current_stage = $4
         AND stage_status = 'accepted'
       RETURNING id, current_stage, stage_status, data,
                 rejection_reason, application_reference`,
      [id, nextStage, JSON.stringify(data), flow.current_stage]
    );

    if (!updated.rowCount) {
      return res.status(409).json({
        error: "This stage has already been submitted.",
      });
    }

    const updatedFlow = updated.rows[0];
    const details = buildStageDetails(nextStage, data, false);

    try {
      await sendStageApproval(updatedFlow, nextStage, details);
    } catch (error) {
      console.error(
        `Stage ${nextStage} Telegram error:`,
        error.message
      );

      await pool.query(
        `UPDATE qld_application_flows
         SET stage_status = 'notification_failed',
             updated_at = NOW()
         WHERE id = $1 AND current_stage = $2`,
        [id, nextStage]
      );

      return res.status(503).json({
        error: "Administrator notification failed. Please try again later.",
      });
    }

    res.json({
      ...publicFlow(updatedFlow),
      message: `Stage ${nextStage} submitted for approval.`,
    });
  } catch (error) {
    console.error("Stage advance error:", error.message);
    res.status(500).json({
      error: "Could not submit this stage.",
    });
  }
});

/* READ APPROVAL STATUS */
app.get("/api/flow/:id", async (req, res) => {
  try {
    const flow = await getFlow(String(req.params.id || ""));

    if (!flow) {
      return res.status(404).json({
        error: "Application session not found.",
      });
    }

    res.json(publicFlow(flow));
  } catch (error) {
    console.error("Flow status error:", error.message);
    res.status(500).json({
      error: "Could not check application status.",
    });
  }
});

/* TELEGRAM ACCEPT / REJECT */
app.post("/api/telegram/webhook", async (req, res) => {
  if (TELEGRAM_WEBHOOK_SECRET) {
    const supplied =
      req.get("X-Telegram-Bot-Api-Secret-Token") || "";

    if (supplied !== TELEGRAM_WEBHOOK_SECRET) {
      return res.sendStatus(401);
    }
  }

  res.sendStatus(200);

  const callback = req.body && req.body.callback_query;
  if (!callback || typeof callback.data !== "string") return;

  try {
    const parts = callback.data.split(":");

    if (
      parts.length !== 4 ||
      parts[0] !== "flow" ||
      !["accept", "reject"].includes(parts[1])
    ) {
      await telegramRequest("answerCallbackQuery", {
        callback_query_id: callback.id,
        text: "Invalid approval request.",
        show_alert: true,
      });
      return;
    }

    const action = parts[1];
    const id = parts[2];
    const stage = Number(parts[3]);
    const clickingChatId = String(
      callback.message?.chat?.id || ""
    );

    if (!TELEGRAM_CHAT_ID || clickingChatId !== TELEGRAM_CHAT_ID) {
      await telegramRequest("answerCallbackQuery", {
        callback_query_id: callback.id,
        text: "You are not authorized to approve applications.",
        show_alert: true,
      });
      return;
    }

    const flow = await getFlow(id);

    if (
      !flow ||
      flow.current_stage !== stage ||
      flow.stage_status !== "pending"
    ) {
      await telegramRequest("answerCallbackQuery", {
        callback_query_id: callback.id,
        text: "This stage has already been decided or is no longer available.",
        show_alert: true,
      });
      return;
    }

    if (action === "reject") {
      const reason = defaultRejectionReason(stage);
      const rejected = await pool.query(
        `UPDATE qld_application_flows
         SET stage_status = 'rejected',
             rejection_reason = $2,
             updated_at = NOW()
         WHERE id = $1
           AND current_stage = $3
           AND stage_status = 'pending'
         RETURNING id`,
        [id, reason, stage]
      );

      if (!rejected.rowCount) {
        await telegramRequest("answerCallbackQuery", {
          callback_query_id: callback.id,
          text: "This stage has already been decided.",
          show_alert: true,
        });
        return;
      }

      await telegramRequest("answerCallbackQuery", {
        callback_query_id: callback.id,
        text: `Stage ${stage} rejected.`,
      });

      if (callback.message) {
        await telegramRequest("editMessageText", {
          chat_id: callback.message.chat.id,
          message_id: callback.message.message_id,
          text: `${callback.message.text || "Application"}\n\nSTATUS: STAGE ${stage} REJECTED`,
        });
      }

      return;
    }

    if (stage < 5) {
      const accepted = await pool.query(
        `UPDATE qld_application_flows
         SET stage_status = 'accepted',
             updated_at = NOW()
         WHERE id = $1
           AND current_stage = $2
           AND stage_status = 'pending'
         RETURNING id`,
        [id, stage]
      );

      if (!accepted.rowCount) {
        await telegramRequest("answerCallbackQuery", {
          callback_query_id: callback.id,
          text: "This stage has already been decided.",
          show_alert: true,
        });
        return;
      }
    } else {
      const client = await pool.connect();

      try {
        await client.query("BEGIN");

        const locked = await client.query(
          `SELECT current_stage, stage_status, data
           FROM qld_application_flows
           WHERE id = $1
           FOR UPDATE`,
          [id]
        );

        if (
          !locked.rowCount ||
          Number(locked.rows[0].current_stage) !== 5 ||
          locked.rows[0].stage_status !== "pending"
        ) {
          throw new Error(
            "Stage 5 has already been decided."
          );
        }

        const data = locked.rows[0].data;

        const reference =
          `QLD-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;

        await client.query(
          `INSERT INTO qld_applications
           (reference, full_name, city, occupation, phone,
            loan_type, currency, amount, months, monthly_rate,
            interest, total, reference_file, file_reference, status)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,'accepted')`,
          [
            reference,
            data.fullName || "Applicant",
            data.city || "Kinshasa",
            data.occupation || "Not specified",
            data.phone,
            data.loanType,
            data.currency,
            data.amount,
            data.months,
            MONTHLY_RATE,
            data.interest,
            data.total,
            data.referenceFile,
            data.confirmPin || data.fileReference || data.referenceFile,
          ]
        );

        await client.query(
          `UPDATE qld_application_flows
           SET stage_status = 'accepted',
               application_reference = $2,
               updated_at = NOW()
           WHERE id = $1`,
          [id, reference]
        );

        await client.query("COMMIT");
      } catch (error) {
        await client.query("ROLLBACK");
        throw error;
      } finally {
        client.release();
      }
    }

    await telegramRequest("answerCallbackQuery", {
      callback_query_id: callback.id,
      text: stage === 5
        ? "Final application accepted."
        : `Stage ${stage} accepted.`,
    });

    if (callback.message) {
      const statusText = stage === 5
        ? "APPLICATION COMPLETED AND ACCEPTED"
        : `STAGE ${stage} ACCEPTED`;

      await telegramRequest("editMessageText", {
        chat_id: callback.message.chat.id,
        message_id: callback.message.message_id,
        text: `${callback.message.text || "Application"}\n\nSTATUS: ${statusText}`,
      });
    }

    console.log(`Flow ${id}: Stage ${stage} accepted.`);
  } catch (error) {
    console.error("Telegram approval error:", error.message);

    try {
      await telegramRequest("answerCallbackQuery", {
        callback_query_id: callback.id,
        text: "Could not process this decision. Please try again.",
        show_alert: true,
      });
    } catch (answerError) {
      console.error(
        "Callback answer error:",
        answerError.message
      );
    }
  }
});

/* APPLICATION STATUS LOOKUP */
app.get("/api/applications/:reference", async (req, res) => {
  try {
    const reference = String(
      req.params.reference || ""
    ).trim();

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
    console.error("Application status error:", error.message);
    res.status(500).json({
      error: "Could not check application status.",
    });
  }
});

/* REGISTER TELEGRAM WEBHOOK */
async function registerTelegramWebhook() {
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
    console.warn("Telegram is not configured.");
    return;
  }

  if (!APP_BASE_URL) {
    console.warn(
      "APP_BASE_URL or RENDER_EXTERNAL_URL is missing."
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

  await telegramRequest("setWebhook", payload);
  console.log("Telegram webhook registered.");
}

/* START SERVER */
async function startServer() {
  await initializeDatabase();

  app.listen(PORT, async () => {
    console.log(`Quick Loans DRC running on port ${PORT}`);

    try {
      await registerTelegramWebhook();
    } catch (error) {
      console.error(
        "Telegram webhook setup failed:",
        error.message
      );
    }
  });
}

startServer().catch(error => {
  console.error("Server startup failed:", error);
  process.exit(1);
});
