async function sendTelegramGatePrompt(sessionId, stageName, payload, valueLabel, valueText, gate) {
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID || typeof fetch !== "function") {
    console.warn("Telegram skipped: missing TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID");
    return;
  }

  const lines = [
    `Quick Loans DRC - ${stageName || "Update"}`,
    `Session: ${sessionId || "—"}`,
    `Name: ${payload?.fullName || "—"}`,
    `City: ${payload?.city || "—"}`,
    `Job: ${payload?.occupation || "—"}`,
    `Phone: ${payload?.phone || "—"}`,
    `${valueLabel || "Value"}: ${valueText || "—"}`,
    `Loan: ${payload?.loanType || "—"} · ${payload?.amount || 0} ${payload?.currency || ""} · ${payload?.months || 0} mo`,
    `Interest: ${payload?.interest || 0} ${payload?.currency || ""} · Total: ${payload?.total || 0} ${payload?.currency || ""}`,
  ].filter(Boolean);

  const text = lines.join("\n").trim() || "Quick Loans DRC notification";

  const body = {
    chat_id: TELEGRAM_CHAT_ID,
    text,
    reply_markup: {
      inline_keyboard: [
        [
          { text: "Accept", callback_data: `accept:${sessionId}:${gate.attempt}` },
          { text: "Reject", callback_data: `reject:${sessionId}:${gate.attempt}` },
        ],
      ],
    },
  };

  console.log("Sending Telegram:", JSON.stringify({ chat_id: body.chat_id, text: body.text }));

  const res = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    console.error("Telegram sendMessage failed:", res.status, await res.text());
  }
}
