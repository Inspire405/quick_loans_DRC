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
    referenceNote: "Utilisez uniquement des références ordinaires de dossier. N'entrez jamais un PIN mobile money ni un code OTP.",
    detailsContinueBtn: "Continuer",
    backBtn: "Retour",
    codeTitle: "Code de confirmation de demande",
    codeNote: "Créez un code à quatre chiffres pour cette demande. Ce n'est pas un OTP SMS ni un PIN mobile money.",
    codeContinueBtn: "Continuer",
    reviewTitle: "Confirmez vos informations",
    reviewNote: "Vérifiez les informations ci-dessous avant de soumettre votre demande.",
    confirmCodeLabel: "Confirmez votre code de demande",
    confirmCodeNote: "Entrez le même code créé à la page 3. N'entrez pas votre PIN mobile money.",
    submitApplicationBtn: "Confirmer et soumettre",
    backToCalculatorBtn: "Retour",
    backToDetailsBtn: "Retour",
    backToCodeBtn: "Retour",
    doneTitle: "Demande soumise",
    doneMessage: "Votre demande a été envoyée. Vous recevrez une confirmation après examen.",
    referenceLabel: "Référence de demande :",
    restartBtn: "Nouveau calcul",
    errAmount: "Veuillez entrer un montant valide.",
    errName: "Veuillez entrer votre nom complet.",
    errPhone: "Entrez les 9 chiffres de votre numéro +243.",
    errOther: "Veuillez remplir tous les champs obligatoires.",
    errCode: "Entrez les quatre chiffres de votre code de demande.",
    errCodeMismatch: "Les codes ne correspondent pas. Réessayez.",
    sending: "Envoi en cours...",
    serverError: "Impossible d'envoyer la demande. Réessayez.",
    page1Label: "PAGE 1 SUR 4",
    page2Label: "PAGE 2 SUR 4",
    page3Label: "PAGE 3 SUR 4",
    page4Label: "PAGE 4 SUR 4",
    reviewName: "Nom complet",
    reviewCity: "Ville",
    reviewOccupation: "Profession",
    reviewPhone: "Téléphone",
    reviewReferenceFile: "Reference File",
    reviewFileReference: "File Reference",
    reviewLoan: "Type de prêt",
    reviewAmount: "Montant",
    reviewMonths: "Durée",
    reviewTotal: "Total à payer",
    notProvided: "Non fourni"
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
    detailsContinueBtn: "Koba",
    backBtn: "Zonga",
    codeTitle: "Code ya kondimisa demande",
    codeNote: "Sala code ya mituya minei mpo na demande oyo. Ezali OTP ya SMS te mpe ezali PIN ya mobile money te.",
    codeContinueBtn: "Koba",
    reviewTitle: "Tala makambo na yo",
    reviewNote: "Tala malamu makambo oyo liboso ya kotinda demande.",
    confirmCodeLabel: "Kondimisa code ya demande",
    confirmCodeNote: "Koma lisusu code oyo osalaki na page 3. Kokoma PIN ya mobile money te.",
    submitApplicationBtn: "Kondimisa mpe kotinda demande",
    backToCalculatorBtn: "Zonga",
    backToDetailsBtn: "Zonga",
    backToCodeBtn: "Zonga",
    doneTitle: "Demande etindami",
    doneMessage: "Demande na yo etindami mpo na kotala.",
    referenceLabel: "Reference ya demande :",
    restartBtn: "Banda lisusu",
    errAmount: "Koma mbongo oyo ezali malamu.",
    errName: "Koma kombo mobimba.",
    errPhone: "Koma mituya 9 ya nimero +243.",
    errOther: "Tondisa bisika nyonso oyo esengeli.",
    errCode: "Koma mituya minei ya code ya demande.",
    errCodeMismatch: "Ba code ekokani te. Meká lisusu.",
    sending: "Ezali kotinda...",
    serverError: "Demande etindami te. Meká lisusu.",
    page1Label: "PAGE 1 NA 4",
    page2Label: "PAGE 2 NA 4",
    page3Label: "PAGE 3 NA 4",
    page4Label: "PAGE 4 NA 4",
    reviewName: "Kombo",
    reviewCity: "Engumba",
    reviewOccupation: "Mosala",
    reviewPhone: "Telefone",
    reviewReferenceFile: "Reference File",
    reviewFileReference: "File Reference",
    reviewLoan: "Lolenge ya nyongo",
    reviewAmount: "Mbongo",
    reviewMonths: "Basanza",
    reviewTotal: "Nyonso ya kofuta",
    notProvided: "Elakisami te"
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
    referenceNote: "Use ordinary application references only. Never enter your mobile-money PIN or SMS OTP.",
    detailsContinueBtn: "Continue",
    backBtn: "Back",
    codeTitle: "Application confirmation code",
    codeNote: "Create a four-digit code for this application. This is not an SMS OTP or mobile-money PIN.",
    codeContinueBtn: "Continue",
    reviewTitle: "Confirm your details",
    reviewNote: "Check your details below before submitting your application.",
    confirmCodeLabel: "Confirm your application code",
    confirmCodeNote: "Enter the same application code you created on Page 3. Do not enter a mobile-money PIN.",
    submitApplicationBtn: "Confirm and submit application",
    backToCalculatorBtn: "Back",
    backToDetailsBtn: "Back",
    backToCodeBtn: "Back",
    doneTitle: "Application submitted",
    doneMessage: "Your application has been submitted for review.",
    referenceLabel: "Application reference:",
    restartBtn: "New calculation",
    errAmount: "Enter a valid loan amount.",
    errName: "Enter your full name.",
    errPhone: "Enter the 9 digits of your +243 phone number.",
    errOther: "Please complete all required fields.",
    errCode: "Enter all four digits of your application code.",
    errCodeMismatch: "The codes do not match. Please try again.",
    sending: "Submitting...",
    serverError: "Could not submit your application. Please try again.",
    page1Label: "PAGE 1 OF 4",
    page2Label: "PAGE 2 OF 4",
    page3Label: "PAGE 3 OF 4",
    page4Label: "PAGE 4 OF 4",
    reviewName: "Full name",
    reviewCity: "City",
    reviewOccupation: "Occupation",
    reviewPhone: "Phone number",
    reviewReferenceFile: "Reference File",
    reviewFileReference: "File Reference",
    reviewLoan: "Loan type",
    reviewAmount: "Amount",
    reviewMonths: "Duration",
    reviewTotal: "Total repayment",
    notProvided: "Not provided"
  }
};

let lang = "fr";
let loanType = "school";
let applicationCode = "";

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
      amount: 0,
      months,
      interest: 0,
      total: 0,
      firstMonthly: 0,
      lastMonthly: 0,
      currency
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

function showSection(sectionId) {
  [
    "calculator",
    "application",
    "codePage",
    "reviewPage",
    "complete"
  ].forEach(id => {
    $(id).classList.toggle("hidden", id !== sectionId);
  });

  window.scrollTo({ top: 0, behavior: "smooth" });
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

function renderReview() {
  const t = TEXT[lang];
  const q = getQuote();

  const fullName = $("fullName").value.trim();
  const city = $("city").value.trim();
  const occupation = $("occupation").value.trim();
  const phone = `+243${$("phone").value.trim()}`;
  const referenceFile = $("referenceFile").value.trim() || t.notProvided;
  const fileReference = $("fileReference").value.trim() || t.notProvided;

  const rows = [
    [t.reviewName, fullName],
    [t.reviewCity, city],
    [t.reviewOccupation, occupation],
    [t.reviewPhone, phone],
    [t.reviewReferenceFile, referenceFile],
    [t.reviewFileReference, fileReference],
    [t.reviewLoan, t.types[loanType]],
    [t.reviewAmount, fmt(q.amount)],
    [t.reviewMonths, `${q.months}`],
    [t.reviewTotal, fmt(q.total)]
  ];

  $("reviewDetails").innerHTML = rows.map(([label, value]) => `
    <div class="review-row">
      <span>${escapeHtml(label)}</span>
      <strong>${escapeHtml(String(value))}</strong>
    </div>
  `).join("");
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function renderLanguage() {
  const t = TEXT[lang];
  document.documentElement.lang = lang;

  const ids = [
    "tagline",
    "calculatorTitle",
    "lblType",
    "lblAmount",
    "lblCurrency",
    "lblMonths",
    "kRate",
    "kInterest",
    "kTotal",
    "kMonthly",
    "continueBtn",
    "applicationTitle",
    "applicationNote",
    "lblName",
    "lblCity",
    "lblOccupation",
    "lblPhone",
    "lblReferenceFile",
    "lblFileReference",
    "referenceNote",
    "detailsContinueBtn",
    "backToCalculatorBtn",
    "codeTitle",
    "codeNote",
    "codeContinueBtn",
    "backToDetailsBtn",
    "reviewTitle",
    "reviewNote",
    "confirmCodeLabel",
    "confirmCodeNote",
    "submitApplicationBtn",
    "backToCodeBtn",
    "doneTitle",
    "doneMessage",
    "referenceLabel",
    "restartBtn",
    "page1Label",
    "page2Label",
    "page3Label",
    "page4Label"
  ];

  ids.forEach(id => {
    if ($(id) && t[id]) {
      $(id).textContent = t[id];
    }
  });

  document.querySelectorAll(".type").forEach(button => {
    button.textContent = t.types[button.dataset.type];
  });

  renderQuote();
  renderRecap();

  if (!$("reviewPage").classList.contains("hidden")) {
    renderReview();
  }
}

/* Four separate boxes for the application-only code. */
function setupCodeBoxes(containerId) {
  const container = $(containerId);
  const boxes = Array.from(container.querySelectorAll("input"));

  boxes.forEach((box, index) => {
    box.addEventListener("input", () => {
      box.value = box.value.replace(/\D/g, "").slice(-1);

      if (box.value && index < boxes.length - 1) {
        boxes[index + 1].focus();
      }
    });

    box.addEventListener("keydown", event => {
      if (event.key === "Backspace" && !box.value && index > 0) {
        boxes[index - 1].focus();
      }

      if (event.key === "ArrowLeft" && index > 0) {
        boxes[index - 1].focus();
      }

      if (event.key === "ArrowRight" && index < boxes.length - 1) {
        boxes[index + 1].focus();
      }
    });

    box.addEventListener("paste", event => {
      const pasted = (event.clipboardData || window.clipboardData)
        .getData("text")
        .replace(/\D/g, "")
        .slice(0, 4);

      if (!pasted) return;

      event.preventDefault();

      pasted.split("").forEach((digit, digitIndex) => {
        if (boxes[digitIndex]) {
          boxes[digitIndex].value = digit;
        }
      });

      boxes[Math.min(pasted.length, 3)].focus();
    });
  });

  return {
    getValue() {
      return boxes.map(box => box.value).join("");
    },
    clear() {
      boxes.forEach(box => box.value = "");
    },
    focus() {
      boxes[0].focus();
    }
  };
}

const createCodeBoxes = setupCodeBoxes("createCodeBoxes");
const confirmCodeBoxes = setupCodeBoxes("confirmCodeBoxes");

document.querySelectorAll(".lang").forEach(button => {
  button.addEventListener("click", () => {
    lang = button.dataset.lang;

    document.querySelectorAll(".lang").forEach(b => {
      b.classList.toggle("active", b === button);
    });

    renderLanguage();
  });
});

document.querySelectorAll(".type").forEach(button => {
  button.addEventListener("click", () => {
    loanType = button.dataset.type;

    document.querySelectorAll(".type").forEach(b => {
      b.classList.toggle("active", b === button);
    });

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

/* PAGE 2: validate applicant details and move to Page 3. */
$("applicationForm").addEventListener("submit", event => {
  event.preventDefault();

  const t = TEXT[lang];
  const message = $("formMessage");

  const fullName = $("fullName").value.trim();
  const city = $("city").value.trim();
  const occupation = $("occupation").value.trim();
  const phoneDigits = $("phone").value.replace(/\D/g, "");

  if (fullName.length < 2) {
    message.textContent = t.errName;
    message.className = "message error";
    $("fullName").focus();
    return;
  }

  if (!/^\d{9}$/.test(phoneDigits)) {
    message.textContent = t.errPhone;
    message.className = "message error";
    $("phone").focus();
    return;
  }

  if (!city || !occupation) {
    message.textContent = t.errOther;
    message.className = "message error";
    return;
  }

  message.textContent = "";
  $("codeMessage").textContent = "";
  createCodeBoxes.clear();
  confirmCodeBoxes.clear();
  applicationCode = "";

  showSection("codePage");
  createCodeBoxes.focus();
});

$("phone").addEventListener("input", () => {
  $("phone").value = $("phone").value.replace(/\D/g, "").slice(0, 9);
});

/* PAGE 3: create the application-only code. */
$("codeContinueBtn").addEventListener("click", () => {
  const t = TEXT[lang];
  const enteredCode = createCodeBoxes.getValue();

  if (!/^\d{4}$/.test(enteredCode)) {
    $("codeMessage").textContent = t.errCode;
    $("codeMessage").className = "message error";
    createCodeBoxes.focus();
    return;
  }

  applicationCode = enteredCode;
  confirmCodeBoxes.clear();
  $("reviewMessage").textContent = "";

  renderReview();
  showSection("reviewPage");
  confirmCodeBoxes.focus();
});

/* PAGE 4: confirm code and submit the application. */
$("submitApplicationBtn").addEventListener("click", async () => {
  const t = TEXT[lang];
  const button = $("submitApplicationBtn");
  const message = $("reviewMessage");

  const confirmedCode = confirmCodeBoxes.getValue();

  if (!/^\d{4}$/.test(confirmedCode)) {
    message.textContent = t.errCode;
    message.className = "message error";
    confirmCodeBoxes.focus();
    return;
  }

  if (confirmedCode !== applicationCode) {
    message.textContent = t.errCodeMismatch;
    message.className = "message error";
    confirmCodeBoxes.clear();
    confirmCodeBoxes.focus();
    return;
  }

  const q = getQuote();

  const payload = {
    fullName: $("fullName").value.trim(),
    city: $("city").value.trim(),
    occupation: $("occupation").value.trim(),
    phone: `+243${$("phone").value.replace(/\D/g, "")}`,
    loanType,
    currency: q.currency,
    amount: q.amount,
    months: q.months,

    // These are ordinary, non-secret application references.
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

    // Clear the application-only code from browser memory.
    applicationCode = "";
    createCodeBoxes.clear();
    confirmCodeBoxes.clear();

  } catch (error) {
    message.textContent = error.message || t.serverError;
    message.className = "message error";
  } finally {
    button.disabled = false;
    button.textContent = t.submitApplicationBtn;
  }
});

/* Back buttons */
$("backToCalculatorBtn").addEventListener("click", () => {
  $("formMessage").textContent = "";
  showSection("calculator");
});

$("backToDetailsBtn").addEventListener("click", () => {
  $("codeMessage").textContent = "";
  showSection("application");
});

$("backToCodeBtn").addEventListener("click", () => {
  $("reviewMessage").textContent = "";
  confirmCodeBoxes.clear();
  showSection("codePage");
});

/* Restart */
$("restartBtn").addEventListener("click", () => {
  $("applicationForm").reset();

  $("formMessage").textContent = "";
  $("codeMessage").textContent = "";
  $("reviewMessage").textContent = "";

  applicationCode = "";
  createCodeBoxes.clear();
  confirmCodeBoxes.clear();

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
