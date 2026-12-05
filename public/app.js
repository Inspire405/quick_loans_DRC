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
    backToOne: "Retour",
    backToTwo: "Retour",
    submitBtn: "Envoyer",
    doneTitle: "Demande enregistrée",
    startAgain: "Nouveau calcul",
    sending: "Envoi...",
    errStepTwo: "Veuillez saisir votre nom complet et votre métier ou profession.",
    errPhone: "Entrez les 9 chiffres du numéro RDC (ex. 970000000).",
    errPin: "Entrez un code PIN à 4 chiffres.",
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
    backToOne: "Zonga",
    backToTwo: "Zonga",
    submitBtn: "Tinda",
    doneTitle: "Esengeli ekomami",
    startAgain: "Banda lisusu",
    sending: "Ezali kotinda...",
    errStepTwo: "Koma kombo mobimba mpe mosala to profession na yo.",
    errPhone: "Koma mituya 9 ya nimero ya RDC (ndakisa 970000000).",
    errPin: "Koma PIN ya mituya 4.",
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
    backToOne: "Back",
    backToTwo: "Back",
    submitBtn: "Submit",
    doneTitle: "Request saved",
    startAgain: "New calculation",
    sending: "Sending...",
    errStepTwo: "Please enter your full name and job or occupation.",
    errPhone: "Enter the 9 digits of your DRC number (e.g. 970000000).",
    errPin: "Enter a 4-digit PIN.",
  },
};

let lang = "fr";
let loanType = "school";

const amountEl = document.getElementById("amount");
const currencyEl = document.getElementById("currency");
const monthsEl = document.getElementById("months");
const fullNameEl = document.getElementById("fullName");
const cityEl = document.getElementById("city");
const occupationEl = document.getElementById("occupation");
const phoneEl = document.getElementById("phone");
const pinBoxes = Array.from(document.querySelectorAll(".pin-box"));

const stepOne = document.getElementById("stepOne");
const stepTwo = document.getElementById("stepTwo");
const stepThree = document.getElementById("stepThree");
const stepDone = document.getElementById("stepDone");
const stepTwoMsg = document.getElementById("stepTwoMsg");
const formMsg = document.getElementById("formMsg");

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

function showStep(target) {
  [stepOne, stepTwo, stepThree, stepDone].forEach((el) =>
    el.classList.toggle("hidden", el !== target)
  );
}

function renderText() {
  const t = TEXT[lang];
  document.documentElement.lang = lang;
  for (const key of [
    "tagline", "lblType", "lblAmount", "lblMonths",
    "kAmount", "kRate", "kInterest", "kTotal", "kMonthly",
    "toStepTwo", "lblName", "lblCity", "lblOccupation",
    "toStepThree", "lblPhone", "lblPin",
    "backToOne", "backToTwo", "submitBtn", "doneTitle", "startAgain",
  ]) {
    document.getElementById(key).textContent = t[key];
  }
  document.querySelectorAll(".type").forEach((btn) => {
    btn.textContent = t.types[btn.dataset.type];
  });
  renderRecap();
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
});

pinBoxes.forEach((box, idx) => {
  box.addEventListener("input", () => {
    box.value = box.value.replace(/\D/g, "").slice(0, 1);
    if (box.value && idx < pinBoxes.length - 1) {
      pinBoxes[idx + 1].focus();
    }
  });

  box.addEventListener("keydown", (e) => {
    if (e.key === "Backspace" && !box.value && idx > 0) {
      pinBoxes[idx - 1].focus();
    }
  });
});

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
  const digits = phoneEl.value.replace(/\D/g, "");
  const pinVal = getPinValue();

  if (!/^\d{9}$/.test(digits)) {
    formMsg.textContent = TEXT[lang].errPhone;
    phoneEl.focus();
    return;
  }
  if (!/^\d{4}$/.test(pinVal)) {
    formMsg.textContent = TEXT[lang].errPin;
    pinBoxes[0].focus();
    return;
  }

  formMsg.textContent = TEXT[lang].sending;
  const q = getQuote();

  const res = await fetch("/api/applications", {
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
    formMsg.textContent = data.error || "Error";
    return;
  }

  const t = TEXT[lang];
  const firstVal = data.firstMonthly ?? q.firstMonthly;
  const lastVal = data.lastMonthly ?? q.lastMonthly;
  document.getElementById("doneRef").textContent = data.reference;
  document.getElementById("doneSummary").innerHTML = `
    <div><span>${t.kAmount}</span><strong>${fmt(data.amount, data.currency)}</strong></div>
    <div><span>${t.kInterest}</span><strong>${fmt(data.interest, data.currency)}</strong></div>
    <div><span>${t.kTotal}</span><strong>${fmt(data.total, data.currency)}</strong></div>
    <div class="installment"><span>${t.kMonthly}</span><strong>${fmt(firstVal, data.currency)} → ${fmt(lastVal, data.currency)}</strong></div>
  `;
  e.target.reset();
  clearPinBoxes();
  fullNameEl.value = "";
  occupationEl.value = "";
  showStep(stepDone);
});

document.getElementById("startAgain").addEventListener("click", () => {
  showStep(stepOne);
});

renderText();
renderQuote();
