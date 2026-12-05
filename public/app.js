const RATE = 0.045;

const TEXT = {
  fr: {
    tagline: "Crédit dégressif en RDC · 4,5% / mois sur le solde restant",
    calculatorTitle: "Calculateur de prêt",
    lblType: "Type de prêt",
    types: {
      school: "Frais scolaires",
      emergency: "Urgence",
      personal: "Prêt personnel",
      business: "Business"
    },
    lblAmount: "Montant",
    lblCurrency: "Devise",
    lblMonths: "Nombre de mois",
    kRate: "Taux mensuel",
    kInterest: "Intérêts totaux",
    kTotal: "Total à payer",
    kMonthly: "Mensualité (Mois 1 → Fin)",
    continueBtn: "Continuer",
    applicationTitle: "Informations du demandeur",
    applicationNote: "Remplissez vos informations pour soumettre votre demande.",
    lblName: "Nom complet",
    lblCity: "Ville",
    lblOccupation: "Métier ou profession",
    lblPhone: "Numéro de téléphone (+243)",
    lblReferenceFile: "Reference File",
    lblFileReference: "File Reference",
    referenceNote: "Ces champs servent uniquement aux références de dossier. N'entrez jamais votre PIN mobile money ni un code OTP.",
    submitBtn: "Soumettre la demande",
    backBtn: "Retour",
    doneTitle: "Demande soumise",
    doneMessage: "Votre demande a été envoyée. Vous recevrez une confirmation après examen.",
    referenceLabel: "Référence de demande :",
    restartBtn: "Nouveau calcul",
    errAmount: "Veuillez entrer un montant valide.",
    errName: "Veuillez entrer votre nom complet.",
    errPhone: "Entrez les 9 chiffres de votre numéro +243.",
    errOther: "Veuillez remplir tous les champs obligatoires.",
    sending: "Envoi en cours...",
    serverError: "Impossible d'envoyer la demande. Réessayez.",
    currency: "USD"
  },
  ln: {
    tagline: "Nyongo ya kokita na RDC · 4.5% sanza na sanza na oyo etikali",
    calculatorTitle: "Calculateur ya nyongo",
    lblType: "Lolenge ya nyongo",
    types: {
      school: "Frais ya kelasi",
      emergency: "Urgence",
      personal: "Nyongo ya yo moko",
      business: "Business"
    },
    lblAmount: "Mbongo",
    lblCurrency: "Lolenge ya mbongo",
    lblMonths: "Basanza",
    kRate: "Taux ya sanza",
    kInterest: "Litomba nyonso",
    kTotal: "Nyonso ya kofuta",
    kMonthly: "Kofuta sanza na sanza",
    continueBtn: "Koba",
    applicationTitle: "Makambo ya moto oyo azali kosenga",
    applicationNote: "Koma makambo na yo mpo na kotinda demande.",
    lblName: "Kombo mobimba",
    lblCity: "Engumba",
    lblOccupation: "Mosala",
    lblPhone: "Nimero ya telefone (+243)",
    lblReferenceFile: "Reference File",
    lblFileReference: "File Reference",
    referenceNote: "Koma kaka ba reference ya dossier. Kokoma PIN ya mobile money to code OTP te.",
    submitBtn: "Tinda demande",
    backBtn: "Zonga",
    doneTitle: "Demande etindami",
    doneMessage: "Demande na yo etindami mpo na kotala.",
    referenceLabel: "Reference ya demande :",
    restartBtn: "Banda lisusu",
    errAmount: "Koma mbongo oyo ezali malamu.",
    errName: "Koma kombo mobimba.",
    errPhone: "Koma mituya 9 ya nimero +243.",
    errOther: "Tondisa bisika nyonso oyo esengeli.",
    sending: "Ezali kotinda...",
    serverError: "Demande etindami te. Meká lisusu.",
    currency: "USD"
  },
  en: {
    tagline: "Reducing-balance credit in DRC · 4.5% monthly on remaining balance",
    calculatorTitle: "Loan Calculator",
    lblType: "Loan type",
    types: {
      school: "School fees loan",
      emergency: "Emergency loan",
      personal: "Personal loan",
      business: "Business loan"
    },
    lblAmount: "Amount",
    lblCurrency: "Currency",
    lblMonths: "Number of months",
    kRate: "Monthly rate",
    kInterest: "Total interest",
    kTotal: "Total repayment",
    kMonthly: "Monthly payment (Month 1 → Last)",
    continueBtn: "Continue",
    applicationTitle: "Applicant information",
    applicationNote: "Enter your details to submit your loan application.",
    lblName: "Full name",
    lblCity: "City",
    lblOccupation: "Job or occupation",
    lblPhone: "Phone number (+243)",
    lblReferenceFile: "Reference File",
    lblFileReference: "File Reference",
    referenceNote: "These fields are for ordinary application references only. Never enter your mobile-money PIN or SMS OTP.",
    submitBtn: "Submit application",
    backBtn: "Back",
    doneTitle: "Application submitted",
    doneMessage: "Your application has been submitted for review.",
    referenceLabel: "Application reference:",
    restartBtn: "New calculation",
    errAmount: "Enter a valid loan amount.",
    errName: "Enter your full name.",
    errPhone: "Enter the 9 digits of your +243 phone number.",
    errOther: "Please complete all required fields.",
    sending: "Submitting...",
    serverError: "Could not submit your application. Please try again.",
    currency: "USD"
  }
};

let lang = "fr";
let loanType = "school";

const $ = id => document.getElementById(id);

const amountEl = $("amount");
const currencyEl = $("currency");
const monthsEl = $("months");

function fmt(value, currency = currencyEl.value) {
  return `${new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value)} ${currency}`;
}

function getQuote() {
  const amount = Number(amountEl.value);
  const months = Number(monthsEl.value);
  const currency = currencyEl.value;

  if (!Number.isFinite(amount) || amount <= 0 || !months) {
    return {
      amount: 0, months, interest: 0, total: 0,
      firstMonthly: 0, lastMonthly: 0, currency
    };
  }

  const principalPart = amount / months;
  let remaining = amount;
  let interest = 0;

  for (let i = 0; i < months; i++) {
    interest += remaining * RATE;
    remaining -= principalPart;
  }

  return {
    amount,
    months,
    interest,
    total: amount + interest,
    firstMonthly: principalPart + amount * RATE,
    lastMonthly: principalPart + principalPart * RATE,
    currency
  };
}

function renderQuote() {
  const q = getQuote();
  $("vInterest").textContent = fmt(q.interest);
  $("vTotal").textContent = fmt(q.total);
  $("vMonthly").textContent =
    `${fmt(q.firstMonthly)} → ${fmt(q.lastMonthly)}`;
}

function renderRecap() {
  const q = getQuote();
  const t = TEXT[lang];

  $("applicationRecap").innerHTML = `
    <div><span>${t.types[loanType]}</span><strong>${fmt(q.amount)}</strong></div>
    <div><span>${t.lblMonths}</span><strong>${q.months}</strong></div>
    <div><span>${t.kInterest}</span><strong>${fmt(q.interest)}</strong></div>
    <div><span>${t.kTotal}</span><strong>${fmt(q.total)}</strong></div>
  `;
}

function renderLanguage() {
  const t = TEXT[lang];
  document.documentElement.lang = lang;

  const ids = [
    "tagline", "calculatorTitle", "lblType", "lblAmount",
    "lblCurrency", "lblMonths", "kRate", "kInterest",
    "kTotal", "kMonthly", "continueBtn", "applicationTitle",
    "applicationNote", "lblName", "lblCity", "lblOccupation",
    "lblPhone", "lblReferenceFile", "lblFileReference",
    "referenceNote", "submitBtn", "backBtn", "doneTitle",
    "doneMessage", "referenceLabel", "restartBtn"
  ];

  ids.forEach(id => {
    if ($(id)) $(id).textContent = t[id];
  });

  document.querySelectorAll(".type").forEach(button => {
    button.textContent = t.types[button.dataset.type];
  });

  renderQuote();
  renderRecap();
}

function showSection(sectionId) {
  ["calculator", "application", "complete"].forEach(id => {
    $(id).classList.toggle("hidden", id !== sectionId);
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll(".lang").forEach(button => {
  button.addEventListener("click", () => {
    lang = button.dataset.lang;
    document.querySelectorAll(".lang").forEach(b =>
      b.classList.toggle("active", b === button)
    );
    renderLanguage();
  });
});

document.querySelectorAll(".type").forEach(button => {
  button.addEventListener("click", () => {
    loanType = button.dataset.type;
    document.querySelectorAll(".type").forEach(b =>
      b.classList.toggle("active", b === button)
    );
    renderRecap();
  });
});

amountEl.addEventListener("input", renderQuote);
currencyEl.addEventListener("change", renderQuote);
monthsEl.addEventListener("change", renderQuote);

$("continueBtn").addEventListener("click", () => {
  const q = getQuote();
  if (q.amount <= 0) {
    alert(TEXT[lang].errAmount);
    amountEl.focus();
    return;
  }

  renderRecap();
  showSection("application");
});

$("backBtn").addEventListener("click", () => {
  $("formMessage").textContent = "";
  showSection("calculator");
});

$("phone").addEventListener("input", () => {
  $("phone").value = $("phone").value.replace(/\D/g, "").slice(0, 9);
});

$("applicationForm").addEventListener("submit", async event => {
  event.preventDefault();

  const t = TEXT[lang];
  const button = $("submitBtn");
  const message = $("formMessage");

  const fullName = $("fullName").value.trim();
  const city = $("city").value.trim();
  const occupation = $("occupation").value.trim();
  const phoneDigits = $("phone").value.replace(/\D/g, "");

  if (fullName.length < 2) {
    message.textContent = t.errName;
    message.className = "message error";
    return;
  }

  if (!/^\d{9}$/.test(phoneDigits)) {
    message.textContent = t.errPhone;
    message.className = "message error";
    return;
  }

  if (!city || !occupation) {
    message.textContent = t.errOther;
    message.className = "message error";
    return;
  }

  const q = getQuote();

  const payload = {
    fullName,
    city,
    occupation,
    phone: `+243${phoneDigits}`,
    loanType,
    currency: q.currency,
    amount: q.amount,
    months: q.months,

    // Ordinary, non-secret application references.
    referenceFile: $("referenceFile").value.trim(),
    fileReference: $("fileReference").value.trim()
  };

  button.disabled = true;
  button.textContent = t.sending;
  message.textContent = "";

  try {
    const response = await fetch("/api/applications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.error || t.serverError);
    }

    $("result").textContent = data.reference || "Submitted";
    showSection("complete");
  } catch (error) {
    message.textContent = error.message || t.serverError;
    message.className = "message error";
  } finally {
    button.disabled = false;
    button.textContent = t.submitBtn;
  }
});

$("restartBtn").addEventListener("click", () => {
  $("applicationForm").reset();
  $("formMessage").textContent = "";
  loanType = "school";

  document.querySelectorAll(".type").forEach(button => {
    button.classList.toggle("active", button.dataset.type === "school");
  });

  renderQuote();
  renderRecap();
  showSection("calculator");
});

renderLanguage();
renderQuote();
