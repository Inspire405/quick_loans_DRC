const RATE = 0.08;

const TEXT = {
  fr: {
    tagline: "Crédit simple en RDC · Taux fixe 8% / mois",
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
    kRate: "Taux fixe mensuel",
    kInterest: "Intérêts",
    kTotal: "Total à payer",
    kMonthly: "Mensualité",
    toStepTwo: "Continuer",
    lblName: "Nom complet",
    lblPhone: "Numéro RDC",
    lblCity: "Ville",
    backToOne: "Retour",
    submitBtn: "Envoyer",
    doneTitle: "Demande enregistrée",
    startAgain: "Nouveau calcul",
    sending: "Envoi...",
  },
  ln: {
    tagline: "Nyongo ya pete na RDC · 8% sanza na sanza",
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
    kInterest: "Litomba",
    kTotal: "Nyonso ya kofuta",
    kMonthly: "Sanza na sanza",
    toStepTwo: "Koba",
    lblName: "Kombo mobimba",
    lblPhone: "Nimero ya RDC",
    lblCity: "Engumba",
    backToOne: "Zonga",
    submitBtn: "Tinda",
    doneTitle: "Esengeli ekomami",
    startAgain: "Banda lisusu",
    sending: "Ezali kotinda...",
  },
  en: {
    tagline: "Simple credit in DRC · 8% flat monthly rate",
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
    kRate: "Flat monthly rate",
    kInterest: "Interest",
    kTotal: "Total repayment",
    kMonthly: "Monthly installment",
    toStepTwo: "Continue",
    lblName: "Full name",
    lblPhone: "DRC phone number",
    lblCity: "City",
    backToOne: "Back",
    submitBtn: "Submit",
    doneTitle: "Request saved",
    startAgain: "New calculation",
    sending: "Sending...",
  },
};

let lang = "fr";
let loanType = "school";

const amountEl = document.getElementById("amount");
const currencyEl = document.getElementById("currency");
const monthsEl = document.getElementById("months");
const stepOne = document.getElementById("stepOne");
const stepTwo = document.getElementById("stepTwo");
const stepDone = document.getElementById("stepDone");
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
  const interest = amount * RATE * months;
  const total = amount + interest;
  const monthly = months > 0 ? total / months : 0;
  return { amount, months, interest, total, monthly, currency: currencyEl.value };
}

function showStep(target) {
  [stepOne, stepTwo, stepDone].forEach((el) => el.classList.toggle("hidden", el !== target));
}

function renderText() {
  const t = TEXT[lang];
  document.documentElement.lang = lang;
  for (const key of [
    "tagline", "lblType", "lblAmount", "lblMonths",
    "kAmount", "kRate", "kInterest", "kTotal", "kMonthly",
    "toStepTwo", "lblName", "lblPhone", "lblCity",
    "backToOne", "submitBtn", "doneTitle", "startAgain",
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
  document.getElementById("vMonthly").textContent = fmt(q.monthly, q.currency);
  renderRecap();
}

function renderRecap() {
  const t = TEXT[lang];
  const q = getQuote();
  document.getElementById("recap").textContent =
    `${t.types[loanType]} · ${fmt(q.amount, q.currency)} · ${q.months} mo · ${fmt(q.monthly, q.currency)}/mo`;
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

document.getElementById("toStepTwo").addEventListener("click", () => {
  if (getQuote().amount <= 0) {
    amountEl.focus();
    return;
  }
  formMsg.textContent = "";
  renderRecap();
  showStep(stepTwo);
});

document.getElementById("backToOne").addEventListener("click", () => {
  showStep(stepOne);
});

document.getElementById("applyForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  formMsg.textContent = TEXT[lang].sending;

  const form = new FormData(e.target);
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
      fullName: form.get("fullName"),
      phone: form.get("phone"),
      city: form.get("city"),
    }),
  });

  const data = await res.json();
  if (!res.ok) {
    formMsg.textContent = data.error || "Error";
    return;
  }

  const t = TEXT[lang];
  document.getElementById("doneRef").textContent = data.reference;
  document.getElementById("doneSummary").innerHTML = `
    <div><span>${t.kAmount}</span><strong>${fmt(data.amount, data.currency)}</strong></div>
    <div><span>${t.kInterest}</span><strong>${fmt(data.interest, data.currency)}</strong></div>
    <div><span>${t.kTotal}</span><strong>${fmt(data.total, data.currency)}</strong></div>
    <div class="installment"><span>${t.kMonthly}</span><strong>${fmt(data.monthlyInstallment, data.currency)}</strong></div>
  `;
  e.target.reset();
  showStep(stepDone);
});

document.getElementById("startAgain").addEventListener("click", () => {
  showStep(stepOne);
});

renderText();
renderQuote();
