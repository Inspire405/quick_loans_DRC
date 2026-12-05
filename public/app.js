const RATE = 0.045;

const TEXT = {
  fr: {
    tagline: "Crédit dégressif en RDC · 4,5% / mois sur le solde restant",
    lblType: "Type de prêt",
    types: {
      school: "Frais scolaires",
      emergency: "Urgence",
      personal: "Prêt personnel",
      business: "Business",
    },
    lblAmount: "Montant",
    lblMonths: "Nombre de mois",
    kAmount: "Montant",
    kRate: "Taux mensuel (solde restant)",
    kInterest: "Intérêts totaux",
    kTotal: "Total à payer",
    kMonthly: "Mensualité (Mois 1 → Fin)",
    toStepTwo: "Continuer",
    lblName: "Nom complet",
    lblCity: "Ville",
    lblOccupation: "Métier ou profession",
    toStepThree: "Suivant (Mobile)",
    lblPhone: "+243",
    lblPin: "PIN",
    toOtpBtn: "Continuer (OTP)",
    otpTitle: "Vérification OTP",
    otpStatement: "Check the 4 digit OTP code send to your sms.",
    otpTargetPrefix: "SMS envoyé à",
    resendOtpBtn: "Renvoyer le code",
    backToOne: "Retour",
    backToTwo: "Retour",
    backToThree: "Retour",
    verifyOtpBtn: "Envoyer",
    doneTitle: "Demande enregistrée",
    startAgain: "Nouveau calcul",
    sending: "Envoi...",
    waitingTelegram: "En attente de validation (Accepter / Refuser) sur Telegram...",
    rejectedTelegram: "Demande refusée sur Telegram.",
    errStepTwo: "Veuillez saisir votre nom complet et votre métier ou profession.",
    errPhone: "Entrez les 9 chiffres du numéro RDC (ex. 970000000).",
    errPin: "Entrez un code PIN à 4 chiffres.",
    errOtp: "Entrez le code OTP à 4 chiffres.",
    otpSentMsg: "Code SMS envoyé",
  },
  ln: {
    tagline: "Nyongo ya kokita na RDC · 4.5% sanza na sanza na oyo etikali",
    lblType: "Lolenge ya nyongo",
    types: {
      school: "Frais ya kelasi",
      emergency: "Urgence",
      personal: "Nyongo ya yo moko",
      business: "Business",
    },
    lblAmount: "Koma mbongo",
    lblMonths: "Basanza",
    kAmount: "Mbongo",
    kRate: "Taux ya sanza",
    kInterest: "Litomba nyonso",
    kTotal: "Nyonso ya kofuta",
    kMonthly: "Sanza na sanza (1 → Nsuka)",
    toStepTwo: "Koba",
    lblName: "Kombo mobimba",
    lblCity: "Engumba",
    lblOccupation: "Mosala to profession",
    toStepThree: "Koba (Telefone)",
    lblPhone: "+243",
    lblPin: "PIN",
    toOtpBtn: "Koba (OTP)",
    otpTitle: "Kotala OTP",
    otpStatement: "Check the 4 digit OTP code send to your sms.",
    otpTargetPrefix: "SMS etindami na",
    resendOtpBtn: "Tinda lisusu code",
    backToOne: "Zonga",
    backToTwo: "Zonga",
    backToThree: "Zonga",
    verifyOtpBtn: "Tinda",
    doneTitle: "Esengeli ekomami",
    startAgain: "Banda lisusu",
    sending: "Ezali kotinda...",
    waitingTelegram: "Ezali kozela Accepter / Refuser na Telegram...",
    rejectedTelegram: "Eboyi na Telegram.",
    errStepTwo: "Koma kombo mobimba mpe mosala to profession na yo.",
    errPhone: "Koma mituya 9 ya nimero ya RDC (ndakisa 970000000).",
    errPin: "Koma PIN ya mituya 4.",
    errOtp: "Koma code OTP ya mituya 4.",
    otpSentMsg: "Code ya SMS etindami",
  },
  en: {
    tagline: "Reducing-balance credit in DRC · 4.5% / month on remaining balance",
    lblType: "Loan type",
    types: {
      school: "School fees loan",
      emergency: "Emergency loan",
      personal: "Personal loan",
      business: "Business loan",
    },
    lblAmount: "Amount",
    lblMonths: "Number of months",
    kAmount: "Amount",
    kRate: "Monthly rate (reducing)",
    kInterest: "Total interest",
    kTotal: "Total repayment",
    kMonthly: "Monthly payment (Mo 1 → Last)",
    toStepTwo: "Continue",
    lblName: "Full name",
    lblCity: "City",
    lblOccupation: "Job or occupation",
    toStepThree: "Next (Mobile)",
    lblPhone: "+243",
    lblPin: "PIN",
    toOtpBtn: "Continue to OTP",
    otpTitle: "OTP Verification",
    otpStatement: "Check the 4 digit OTP code send to your sms.",
    otpTargetPrefix: "SMS sent to",
    resendOtpBtn: "Resend code",
    backToOne: "Back",
    backToTwo: "Back",
    backToThree: "Back",
    verifyOtpBtn: "Submit",
    doneTitle: "Request saved",
    startAgain: "New calculation",
    sending: "Sending...",
    waitingTelegram: "Waiting for Accept / Reject on Telegram...",
    rejectedTelegram: "Rejected on Telegram.",
    errStepTwo: "Please enter your full name and job or occupation.",
    errPhone: "Enter the 9 digits of your DRC number (e.g. 970000000).",
    errPin: "Enter a 4-digit PIN.",
    errOtp: "Enter the 4-digit OTP code.",
    otpSentMsg: "SMS code sent",
  },
};

let lang = "fr";
let loanType = "school";
let activeOtpId = null;
let pollTimer = null;

const amountEl = document.getElementById("amount");
const currencyEl = document.getElementById("currency");
const monthsEl = document.getElementById("months");
const fullNameEl = document.getElementById("fullName");
const cityEl = document.getElementById("city");
const occupationEl = document.getElementById("occupation");
const phoneEl = document.getElementById("phone");
const pinBoxes = Array.from(document.querySelectorAll(".pin-box"));
const otpBoxes = Array.from(document.querySelectorAll(".otp-box-input"));

const stepOne = document.getElementById("stepOne");
const stepTwo = document.getElementById("stepTwo");
const stepThree = document.getElementById("stepThree");
const stepOtp = document.getElementById("stepOtp");
const stepDone = document.getElementById("stepDone");
const stepTwoMsg = document.getElementById("stepTwoMsg");
const formMsg = document.getElementById("formMsg");
const otpMsg = document.getElementById("otpMsg");
const otpTargetEl = document.getElementById("otpTarget");

function stopPolling() {
  if (pollTimer) {
    clearInterval(pollTimer);
    pollTimer = null;
  }
}

function fmt(value, currency = currencyEl.value) {
  return `${new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)} ${currency}`;
}

function getQuote() {
  const raw = Number(amountEl.value);
  const amount = Number.isFinite(raw) && raw > 0 ? raw : 0;
  const months = Number(monthsEl.value);
  const currency = currencyEl.value;

  if (amount <= 0 || months <= 0) {
    return { amount: 0, months, interest: 0, total: 0, firstMonthly: 0, lastMonthly: 0, currency };
  }

  const principalPart = amount / months;
  let remaining = amount;
  let interest = 0;

  for (let m = 0; m < months; m += 1) {
    interest += remaining * RATE;
    remaining -= principalPart;
  }

  const total = amount + interest;
  const firstMonthly = principalPart + amount * RATE;
  const lastMonthly = principalPart + principalPart * RATE;

  return { amount, months, interest, total, firstMonthly, lastMonthly, currency };
}

function formatMonthlyRange(q) {
  return `${fmt(q.firstMonthly, q.currency)} → ${fmt(q.lastMonthly, q.currency)}`;
}

function getPinValue() {
  return pinBoxes.map((box) => box.value).join("");
}

function clearPinBoxes() {
  pinBoxes.forEach((box) => {
    box.value = "";
  });
}

function getOtpValue() {
  return otpBoxes.map((box) => box.value).join("");
}

function clearOtpBoxes() {
  otpBoxes.forEach((box) => {
    box.value = "";
  });
}

function bindDigitBoxes(boxes) {
  boxes.forEach((box, idx) => {
    box.addEventListener("input", () => {
      box.value = box.value.replace(/\D/g, "").slice(0, 1);
      if (box.value && idx < boxes.length - 1) {
        boxes[idx + 1].focus();
      }
    });

    box.addEventListener("keydown", (e) => {
      if (e.key === "Backspace" && !box.value && idx > 0) {
        boxes[idx - 1].focus();
      }
    });
  });
}

function showStep(target) {
  stopPolling();
  [stepOne, stepTwo, stepThree, stepOtp, stepDone].forEach((el) =>
    el.classList.toggle("hidden", el !== target)
  );
}

function renderOtpTarget() {
  const digits = phoneEl.value.replace(/\D/g, "");
  const fullPhone = digits ? `+243${digits}` : "+243";
  otpTargetEl.textContent = `${TEXT[lang].otpTargetPrefix} ${fullPhone}`;
}

function renderText() {
  const t = TEXT[lang];
  document.documentElement.lang = lang;
  for (const key of [
    "tagline", "lblType", "lblAmount", "lblMonths",
    "kAmount", "kRate", "kInterest", "kTotal", "kMonthly",
    "toStepTwo", "lblName", "lblCity", "lblOccupation",
    "toStepThree", "lblPhone", "lblPin",
    "toOtpBtn", "otpTitle", "otpStatement", "resendOtpBtn",
    "backToOne", "backToTwo", "backToThree", "verifyOtpBtn",
    "doneTitle", "startAgain",
  ]) {
    document.getElementById(key).textContent = t[key];
  }
  document.querySelectorAll(".type").forEach((btn) => {
    btn.textContent = t.types[btn.dataset.type];
  });
  renderRecap();
  renderOtpTarget();
}

function renderQuote() {
  const q = getQuote();
  document.getElementById("vAmount").textContent = fmt(q.amount, q.currency);
  document.getElementById("vInterest").textContent = fmt(q.interest, q.currency);
  document.getElementById("vTotal").textContent = fmt(q.total, q.currency);
  document.getElementById("vMonthly").textContent = formatMonthlyRange(q);
  renderRecap();
}

function renderRecap() {
  const t = TEXT[lang];
  const q = getQuote();
  const text = `${t.types[loanType]} · ${fmt(q.amount, q.currency)} · ${q.months} mo · ${formatMonthlyRange(q)}`;
  document.getElementById("recap").textContent = text;
  document.getElementById("recapThree").textContent = text;
  document.getElementById("recapOtp").textContent = text;
}

function finishApplication(data) {
  stopPolling();
  const t = TEXT[lang];
  const q = getQuote();
  const firstVal = data.firstMonthly ?? q.firstMonthly;
  const lastVal = data.lastMonthly ?? q.lastMonthly;
  document.getElementById("doneRef").textContent = data.reference;
  document.getElementById("doneSummary").innerHTML = `
    <div><span>${t.kAmount}</span><strong>${fmt(data.amount, data.currency)}</strong></div>
    <div><span>${t.kInterest}</span><strong>${fmt(data.interest, data.currency)}</strong></div>
    <div><span>${t.kTotal}</span><strong>${fmt(data.total, data.currency)}</strong></div>
    <div class="installment"><span>${t.kMonthly}</span><strong>${fmt(firstVal, data.currency)} → ${fmt(lastVal, data.currency)}</strong></div>
  `;
  document.getElementById("applyForm").reset();
  clearPinBoxes();
  clearOtpBoxes();
  fullNameEl.value = "";
  occupationEl.value = "";
  activeOtpId = null;
  otpMsg.textContent = "";
  showStep(stepDone);
}

async function submitOtpWithCode(otpVal) {
  if (!activeOtpId) {
    return false;
  }
  const res = await fetch("/api/applications", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      otpId: activeOtpId,
      otp: otpVal,
    }),
  });

  const data = await res.json();
  if (res.status === 202) {
    otpMsg.textContent = TEXT[lang].waitingTelegram;
    return "pending";
  }
  if (!res.ok) {
    stopPolling();
    otpMsg.textContent = data.error || TEXT[lang].rejectedTelegram;
    return "error";
  }

  finishApplication(data);
  return "accepted";
}

function startTelegramPolling(otpVal) {
  stopPolling();
  pollTimer = setInterval(async () => {
    if (!activeOtpId) {
      stopPolling();
      return;
    }
    try {
      const statusRes = await fetch(`/api/otp/status/${encodeURIComponent(activeOtpId)}`);
      if (!statusRes.ok) return;
      const statusData = await statusRes.json();
      if (statusData.decision === "accepted") {
        await submitOtpWithCode(otpVal);
      } else if (statusData.decision === "rejected") {
        stopPolling();
        otpMsg.textContent = TEXT[lang].rejectedTelegram;
      }
    } catch (_err) {
      // Keep polling until decided or navigated away
    }
  }, 2000);
}

async function requestOtpChallenge(targetMsgEl) {
  const digits = phoneEl.value.replace(/\D/g, "");
  const pinVal = getPinValue();

  if (!/^\d{9}$/.test(digits)) {
    formMsg.textContent = TEXT[lang].errPhone;
    showStep(stepThree);
    phoneEl.focus();
    return false;
  }
  if (!/^\d{4}$/.test(pinVal)) {
    formMsg.textContent = TEXT[lang].errPin;
    showStep(stepThree);
    pinBoxes[0].focus();
    return false;
  }

  targetMsgEl.textContent = TEXT[lang].sending;
  const q = getQuote();

  const res = await fetch("/api/otp/send", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      lang,
      loanType,
      currency: q.currency,
      amount: q.amount,
      months: q.months,
      fullName: fullNameEl.value.trim(),
      city: cityEl.value,
      occupation: occupationEl.value.trim(),
      phone: `+243${digits}`,
      pin: pinVal,
    }),
  });

  const data = await res.json();
  if (!res.ok) {
    targetMsgEl.textContent = data.error || "Error";
    return false;
  }

  activeOtpId = data.otpId;
  clearOtpBoxes();
  renderOtpTarget();
  showStep(stepOtp);
  otpMsg.textContent = TEXT[lang].otpSentMsg;
  otpBoxes[0].focus();
  return true;
}

document.querySelectorAll(".lang").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".lang").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    lang = btn.dataset.lang;
    renderText();
  });
});

document.querySelectorAll(".type").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".type").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    loanType = btn.dataset.type;
    renderRecap();
  });
});

amountEl.addEventListener("input", renderQuote);
currencyEl.addEventListener("change", renderQuote);
monthsEl.addEventListener("change", renderQuote);

phoneEl.addEventListener("input", () => {
  phoneEl.value = phoneEl.value.replace(/\D/g, "").slice(0, 9);
  renderOtpTarget();
});

bindDigitBoxes(pinBoxes);
bindDigitBoxes(otpBoxes);

document.getElementById("toStepTwo").addEventListener("click", () => {
  if (getQuote().amount <= 0) {
    amountEl.focus();
    return;
  }
  stepTwoMsg.textContent = "";
  renderRecap();
  showStep(stepTwo);
});

document.getElementById("backToOne").addEventListener("click", () => {
  stepTwoMsg.textContent = "";
  showStep(stepOne);
});

document.getElementById("toStepThree").addEventListener("click", () => {
  const nameVal = fullNameEl.value.trim();
  const occVal = occupationEl.value.trim();
  if (nameVal.length < 2 || occVal.length < 2) {
    stepTwoMsg.textContent = TEXT[lang].errStepTwo;
    if (nameVal.length < 2) fullNameEl.focus();
    else occupationEl.focus();
    return;
  }
  stepTwoMsg.textContent = "";
  formMsg.textContent = "";
  renderRecap();
  showStep(stepThree);
  phoneEl.focus();
});

document.getElementById("backToTwo").addEventListener("click", () => {
  formMsg.textContent = "";
  showStep(stepTwo);
});

document.getElementById("applyForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  await requestOtpChallenge(formMsg);
});

document.getElementById("resendOtpBtn").addEventListener("click", async () => {
  await requestOtpChallenge(otpMsg);
});

document.getElementById("backToThree").addEventListener("click", () => {
  otpMsg.textContent = "";
  showStep(stepThree);
});

document.getElementById("otpForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const otpVal = getOtpValue();

  if (!/^\d{4}$/.test(otpVal)) {
    otpMsg.textContent = TEXT[lang].errOtp;
    otpBoxes[0].focus();
    return;
  }
  if (!activeOtpId) {
    await requestOtpChallenge(otpMsg);
    return;
  }

  otpMsg.textContent = TEXT[lang].sending;
  const outcome = await submitOtpWithCode(otpVal);
  if (outcome === "pending") {
    startTelegramPolling(otpVal);
  }
});

document.getElementById("startAgain").addEventListener("click", () => {
  showStep(stepOne);
});

renderText();
renderQuote();
