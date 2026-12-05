"use strict";

const RATE = 0.045;
const API = "";

const $ = (id) => document.getElementById(id);

let flowId = null;
let pollTimer = null;
let currentPage = 1;
let calculatedLoan = null;
let applicationPhone = "";
let applicationCode = "";
let isSubmitting = false;

const translations = {
  en: {
    tagline: "Simple loan application · Democratic Republic of the Congo",
    languageLabel: "Language / Langue / Monoko",
    title1: "Loan calculator",
    intro1: "Calculate an estimated repayment before starting your application.",
    typeLabel: "Loan type",
    currencyLabel: "Currency",
    monthsLabel: "Duration",
    amountLabel: "Loan amount",
    calculate: "Calculate repayment",
    start: "Continue to application",
    title2: "Stage 2 — Applicant phone",
    intro2: "Enter your DRC phone number and your first four-digit application reference.",
    phone: "Phone number",
    ref1: "Reference File 1 — four digits",
    submit2: "Submit Stage 2",
    continue2: "Continue to Stage 3",
    title3: "Stage 3 — Application code",
    intro3: "Create a four-digit code for this loan application. This is not a bank PIN or an SMS verification code.",
    code: "Create application code",
    submit3: "Submit Stage 3",
    continue3: "Continue to Stage 4",
    title4: "Stage 4 — Confirm application code",
    intro4: "Enter the same four-digit application code again to confirm it.",
    confirmCode: "Confirm application code",
    submit4: "Submit Stage 4",
    continue4: "Continue to Stage 5",
    title5: "Stage 5 — Applicant details",
    intro5: "Complete your details. Your phone number is already entered from Stage 2.",
    name: "Full name",
    city: "City",
    occupation: "Occupation",
    ref2: "File Reference 2 — four digits",
    submit5: "Submit final stage",
    doneTitle: "Application submitted",
    doneIntro: "Your application has passed the final administrator approval.",
    estimate: "Estimated repayment",
    monthly: "Estimated monthly payment",
    total: "Total repayment",
    interest: "Total interest",
    months: "months",
    pending: "Your information has been sent. Please wait for administrator approval in Telegram.",
    approved: "Stage approved. You may continue.",
    rejected: "This stage was rejected by the administrator. The application cannot continue.",
    failed: "The notification could not be sent. Please contact the administrator.",
    waiting: "Waiting for administrator approval...",
    enterAmount: "Enter a valid loan amount.",
    calculateFirst: "Calculate your loan before continuing.",
    phoneError: "Enter a valid DRC phone number: +243 followed by 9 digits.",
    refError: "Enter all four digits.",
    codeError: "Enter all four digits for the application code.",
    codeMismatch: "The two application codes do not match.",
    required: "Complete all required fields.",
    networkError: "Connection error. Please try again.",
    reference: "Application reference",
    loanType: "Loan type",
    school: "School fees",
    emergency: "Emergency",
    personal: "Personal loan",
    business: "Business",
    status: "Status",
    finalApproved: "Final approval received",
    noFlow: "Application session not found. Please restart your application."
  },
  fr: {
    tagline: "Demande de prêt simple · République démocratique du Congo",
    languageLabel: "Langue / Language / Monoko",
    title1: "Calculateur de prêt",
    intro1: "Calculez une estimation du remboursement avant de commencer.",
    typeLabel: "Type de prêt",
    currencyLabel: "Devise",
    monthsLabel: "Durée",
    amountLabel: "Montant du prêt",
    calculate: "Calculer le remboursement",
    start: "Continuer la demande",
    title2: "Étape 2 — Téléphone du demandeur",
    intro2: "Entrez votre numéro congolais et votre première référence de demande à quatre chiffres.",
    phone: "Numéro de téléphone",
    ref1: "Fichier de référence 1 — quatre chiffres",
    submit2: "Envoyer l'étape 2",
    continue2: "Continuer à l'étape 3",
    title3: "Étape 3 — Code de demande",
    intro3: "Créez un code à quatre chiffres pour cette demande. Ce n'est pas un code PIN bancaire ni un code SMS.",
    code: "Créer le code de demande",
    submit3: "Envoyer l'étape 3",
    continue3: "Continuer à l'étape 4",
    title4: "Étape 4 — Confirmer le code",
    intro4: "Saisissez à nouveau le même code de demande à quatre chiffres.",
    confirmCode: "Confirmer le code de demande",
    submit4: "Envoyer l'étape 4",
    continue4: "Continuer à l'étape 5",
    title5: "Étape 5 — Informations du demandeur",
    intro5: "Complétez vos informations. Votre numéro est déjà renseigné depuis l'étape 2.",
    name: "Nom complet",
    city: "Ville",
    occupation: "Profession",
    ref2: "Fichier de référence 2 — quatre chiffres",
    submit5: "Envoyer l'étape finale",
    doneTitle: "Demande envoyée",
    doneIntro: "Votre demande a reçu l'approbation finale de l'administrateur.",
    estimate: "Estimation du remboursement",
    monthly: "Mensualité estimée",
    total: "Montant total à rembourser",
    interest: "Intérêts totaux",
    months: "mois",
    pending: "Vos informations ont été envoyées. Veuillez attendre l'approbation de l'administrateur sur Telegram.",
    approved: "Étape approuvée. Vous pouvez continuer.",
    rejected: "Cette étape a été refusée par l'administrateur. La demande ne peut pas continuer.",
    failed: "La notification n'a pas pu être envoyée. Veuillez contacter l'administrateur.",
    waiting: "En attente de l'approbation de l'administrateur...",
    enterAmount: "Entrez un montant de prêt valide.",
    calculateFirst: "Calculez votre prêt avant de continuer.",
    phoneError: "Entrez un numéro congolais valide : +243 suivi de 9 chiffres.",
    refError: "Entrez les quatre chiffres.",
    codeError: "Entrez les quatre chiffres du code de demande.",
    codeMismatch: "Les deux codes de demande ne correspondent pas.",
    required: "Veuillez remplir tous les champs obligatoires.",
    networkError: "Erreur de connexion. Veuillez réessayer.",
    reference: "Référence de la demande",
    loanType: "Type de prêt",
    school: "Frais scolaires",
    emergency: "Urgence",
    personal: "Prêt personnel",
    business: "Business",
    status: "Statut",
    finalApproved: "Approbation finale reçue",
    noFlow: "Session introuvable. Veuillez recommencer votre demande."
  },
  ln: {
    tagline: "Bosengi ya kode ya mbongo · République démocratique du Congo",
    languageLabel: "Monoko / Langue / Language",
    title1: "Mobali ya kotala kode",
    intro1: "Tala ndenge okozongisa mbongo liboso ya kotinda bosengi.",
    typeLabel: "Lolenge ya kode",
    currencyLabel: "Mbongo",
    monthsLabel: "Basanza",
    amountLabel: "Motango ya mbongo",
    calculate: "Tala ndenge ya kofuta",
    start: "Koba na bosengi",
    title2: "Etape 2 — Nimero ya telefone",
    intro2: "Kotisa nimero na yo ya RDC mpe reference ya liboso ya ba chiffre minei.",
    phone: "Nimero ya telefone",
    ref1: "Reference File 1 — ba chiffre minei",
    submit2: "Tinda Etape 2",
    continue2: "Koba na Etape 3",
    title3: "Etape 3 — Code ya bosengi",
    intro3: "Sala code ya ba chiffre minei mpo na bosengi oyo. Ezali PIN ya banque te mpe code ya SMS te.",
    code: "Sala code ya bosengi",
    submit3: "Tinda Etape 3",
    continue3: "Koba na Etape 4",
    title4: "Etape 4 — Kondimisa code",
    intro4: "Kotisa lisusu code yango ya ba chiffre minei.",
    confirmCode: "Kondimisa code ya bosengi",
    submit4: "Tinda Etape 4",
    continue4: "Koba na Etape 5",
    title5: "Etape 5 — Makambo ya mosengi",
    intro5: "Kotisa makambo na yo. Nimero ya telefone euti na Etape 2.",
    name: "Kombo mobimba",
    city: "Engumba",
    occupation: "Mosala",
    ref2: "File Reference 2 — ba chiffre minei",
    submit5: "Tinda etape ya suka",
    doneTitle: "Bosengi etindami",
    doneIntro: "Mokambi andimi bosengi na etape ya suka.",
    estimate: "Tango ya kofuta",
    monthly: "Mbongo ya sanza",
    total: "Mbongo nyonso ya kofuta",
    interest: "Intérêt nyonso",
    months: "basanza",
    pending: "Makambo na yo etindami. Zela mokambi andima na Telegram.",
    approved: "Etape endimami. Okoki kokoba.",
    rejected: "Mokambi aboyi etape oyo. Bosengi ekoki kokoba te.",
    failed: "Message ekoki kotindama te. Solola na mokambi.",
    waiting: "Tozali kozela mokambi andima...",
    enterAmount: "Kotisa motango ya mbongo oyo ebongi.",
    calculateFirst: "Tala kode liboso ya kokoba.",
    phoneError: "Kotisa nimero ya RDC oyo ebongi: +243 mpe ba chiffre 9.",
    refError: "Kotisa ba chiffre minei nyonso.",
    codeError: "Kotisa ba chiffre minei ya code.",
    codeMismatch: "Ba code mibale ekokani te.",
    required: "Tondisa bisika nyonso oyo esengeli.",
    networkError: "Mokakatano ya connexion. Meká lisusu.",
    reference: "Reference ya bosengi",
    loanType: "Lolenge ya kode",
    school: "Frais scolaires",
    emergency: "Urgence",
    personal: "Kode ya moto",
    business: "Business",
    status: "Situation",
    finalApproved: "Bondimi ya suka ezwami",
    noFlow: "Session emonani te. Bandá lisusu bosengi."
  }
};

let language = "en";
const t = (key) => translations[language][key] || translations.en[key] || key;

function showMessage(id, message, type = "") {
  const el = $(id);
  el.className = "notice" + (type ? " " + type : "");
  el.textContent = message;
}

function clearMessage(id) {
  const el = $(id);
  el.className = "";
  el.textContent = "";
}

function showPage(number) {
  currentPage = number;
  ["page1", "page2", "page3", "page4", "page5", "pageDone"].forEach(id => {
    $(id).classList.add("hidden");
  });
  const target = number === 6 ? "pageDone" : `page${number}`;
  $(target).classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function setButtonBusy(buttonId, busy, label) {
  const button = $(buttonId);
  button.disabled = busy;
  if (label) button.textContent = label;
}

function getFourDigits(containerId) {
  return [...$(containerId).querySelectorAll("input")]
    .map(input => input.value.replace(/\D/g, "").slice(0, 1))
    .join("");
}

function setupDigitBoxes() {
  document.querySelectorAll(".boxes").forEach(container => {
    const inputs = [...container.querySelectorAll("input")];

    inputs.forEach((input, index) => {
      input.addEventListener("input", () => {
        input.value = input.value.replace(/\D/g, "").slice(0, 1);
        if (input.value && inputs[index + 1]) inputs[index + 1].focus();
      });

      input.addEventListener("keydown", event => {
        if (event.key === "Backspace" && !input.value && inputs[index - 1]) {
          inputs[index - 1].focus();
        }
        if (event.key === "ArrowLeft" && inputs[index - 1]) inputs[index - 1].focus();
        if (event.key === "ArrowRight" && inputs[index + 1]) inputs[index + 1].focus();
      });

      input.addEventListener("paste", event => {
        const pasted = (event.clipboardData || window.clipboardData)
          .getData("text").replace(/\D/g, "").slice(0, 4);
        if (!pasted) return;
        event.preventDefault();
        pasted.split("").forEach((digit, i) => {
          if (inputs[i]) inputs[i].value = digit;
        });
        inputs[Math.min(pasted.length, inputs.length - 1)].focus();
      });
    });
  });
}

function clearBoxes(containerId) {
  $(containerId).querySelectorAll("input").forEach(input => input.value = "");
}

function money(value, currency) {
  const symbol = currency === "CDF" ? "FC" : "$";
  return `${symbol} ${Number(value).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;
}

function calculateReducingBalance(principal, months) {
  const monthlyRate = RATE;
  const payment = principal * monthlyRate /
    (1 - Math.pow(1 + monthlyRate, -months));
  const total = payment * months;
  return {
    monthly: payment,
    total,
    interest: total - principal
  };
}

function calculateLoan() {
  const amount = Number($("amount").value);
  const months = Number($("months").value);
  const currency = $("currency").value;

  if (!Number.isFinite(amount) || amount <= 0) {
    calculatedLoan = null;
    $("loanSummary").classList.add("hidden");
    $("startBtn").classList.add("hidden");
    showMessage("page1Message", t("enterAmount"), "error");
    return;
  }

  const result = calculateReducingBalance(amount, months);
  calculatedLoan = {
    amount,
    months,
    currency,
    loanType: $("loanType").value,
    monthly: result.monthly,
    total: result.total,
    interest: result.interest
  };

  clearMessage("page1Message");
  $("loanSummary").classList.remove("hidden");
  $("loanSummary").innerHTML = `
    <strong>${t("estimate")}</strong><br>
    ${t("monthly")}: <strong>${money(result.monthly, currency)}</strong><br>
    ${t("total")}: <strong>${money(result.total, currency)}</strong><br>
    ${t("interest")}: ${money(result.interest, currency)}<br>
    ${t("months")}: ${months}
  `;
  $("startBtn").classList.remove("hidden");
}

function normalizePhone(value) {
  let phone = String(value || "").replace(/[\s()-]/g, "");
  if (/^0\d{9}$/.test(phone)) phone = "+243" + phone.slice(1);
  if (/^243\d{9}$/.test(phone)) phone = "+" + phone;
  return phone;
}

async function api(path, options = {}) {
  const response = await fetch(API + path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    }
  });

  let data = {};
  try {
    data = await response.json();
  } catch (_) {
    data = {};
  }

  if (!response.ok) {
    throw new Error(data.error || data.message || `Request failed (${response.status})`);
  }
  return data;
}

function stopPolling() {
  if (pollTimer) {
    clearInterval(pollTimer);
    pollTimer = null;
  }
}

function startPolling() {
  stopPolling();
  pollTimer = setInterval(checkFlowStatus, 3000);
  checkFlowStatus();
}

async function checkFlowStatus() {
  if (!flowId) return;

  try {
    const result = await api(`/api/flow/${encodeURIComponent(flowId)}`);
    const stage = Number(result.currentStage);
    const status = String(result.stageStatus || "").toLowerCase();

    if (status === "rejected") {
      stopPolling();
      const statusId = `stage${stage}Status`;
      if ($(statusId)) showMessage(statusId, t("rejected"), "error");
      disableCurrentStageButtons();
      return;
    }

    if (status === "notification_failed") {
      stopPolling();
      const statusId = `stage${stage}Status`;
      if ($(statusId)) showMessage(statusId, t("failed"), "error");
      return;
    }

    if (status === "accepted") {
      stopPolling();

      if (stage === 2) {
        showMessage("stage2Status", t("approved"), "success");
        $("submit2").classList.add("hidden");
        $("continue2").classList.remove("hidden");
      } else if (stage === 3) {
        showMessage("stage3Status", t("approved"), "success");
        $("submit3").classList.add("hidden");
        $("continue3").classList.remove("hidden");
      } else if (stage === 4) {
        showMessage("stage4Status", t("approved"), "success");
        $("submit4").classList.add("hidden");
        $("continue4").classList.remove("hidden");
      } else if (stage === 5) {
        const applicationReference = result.applicationReference || "";
        showDone(applicationReference);
      }
    }
  } catch (error) {
    // Keep polling if a temporary network problem occurs.
    console.warn("Could not check application status:", error.message);
  }
}

function disableCurrentStageButtons() {
  ["submit2", "continue2", "submit3", "continue3", "submit4", "continue4", "submit5"]
    .forEach(id => {
      if ($(id)) $(id).disabled = true;
    });
}

function showDone(reference) {
  stopPolling();
  showPage(6);
  $("doneSummary").textContent = reference
    ? `${t("reference")}: ${reference}\n${t("status")}: ${t("finalApproved")}`
    : t("finalApproved");
  $("doneSummary").style.whiteSpace = "pre-line";
}

async function startStage2() {
  if (!calculatedLoan) {
    showMessage("page1Message", t("calculateFirst"), "error");
    return;
  }

  const phone = normalizePhone($("phone").value);
  const referenceFile = getFourDigits("ref1Boxes");

  if (!/^\+243\d{9}$/.test(phone)) {
    showMessage("stage2Status", t("phoneError"), "error");
    return;
  }
  if (!/^\d{4}$/.test(referenceFile)) {
    showMessage("stage2Status", t("refError"), "error");
    return;
  }

  applicationPhone = phone;
  setButtonBusy("submit2", true, t("waiting"));
  showMessage("stage2Status", t("waiting"));

  try {
    const result = await api("/api/flow/start", {
      method: "POST",
      body: JSON.stringify({
        phone,
        referenceFile,
        loanType: calculatedLoan.loanType,
        currency: calculatedLoan.currency,
        amount: calculatedLoan.amount,
        months: calculatedLoan.months
      })
    });

    flowId = result.id || result.flowId;
    if (!flowId) throw new Error("The server did not return an application session.");

    $("phone5").value = applicationPhone;
    $("submit2").classList.add("hidden");
    startPolling();
  } catch (error) {
    showMessage("stage2Status", error.message || t("networkError"), "error");
    setButtonBusy("submit2", false, t("submit2"));
  }
}

async function submitStage3() {
  const code = getFourDigits("codeBoxes");
  if (!/^\d{4}$/.test(code)) {
    showMessage("stage3Status", t("codeError"), "error");
    return;
  }

  applicationCode = code;
  setButtonBusy("submit3", true, t("waiting"));
  showMessage("stage3Status", t("waiting"));

  try {
    await api(`/api/flow/${encodeURIComponent(flowId)}/advance`, {
      method: "POST",
      body: JSON.stringify({ applicationCode })
    });
    $("submit3").classList.add("hidden");
    startPolling();
  } catch (error) {
    showMessage("stage3Status", error.message || t("networkError"), "error");
    setButtonBusy("submit3", false, t("submit3"));
  }
}

async function submitStage4() {
  const confirmation = getFourDigits("confirmCodeBoxes");
  if (!/^\d{4}$/.test(confirmation)) {
    showMessage("stage4Status", t("codeError"), "error");
    return;
  }
  if (confirmation !== applicationCode) {
    showMessage("stage4Status", t("codeMismatch"), "error");
    return;
  }

  setButtonBusy("submit4", true, t("waiting"));
  showMessage("stage4Status", t("waiting"));

  try {
    await api(`/api/flow/${encodeURIComponent(flowId)}/advance`, {
      method: "POST",
      body: JSON.stringify({ applicationCodeConfirmation: confirmation })
    });
    $("submit4").classList.add("hidden");
    startPolling();
  } catch (error) {
    showMessage("stage4Status", error.message || t("networkError"), "error");
    setButtonBusy("submit4", false, t("submit4"));
  }
}

async function submitStage5() {
  const fullName = $("fullName").value.trim();
  const city = $("city").value.trim();
  const occupation = $("occupation").value.trim();
  const fileReference = getFourDigits("ref2Boxes");

  if (!fullName || !city || !occupation || !/^\d{4}$/.test(fileReference)) {
    showMessage("stage5Status", t("required"), "error");
    return;
  }

  setButtonBusy("submit5", true, t("waiting"));
  showMessage("stage5Status", t("waiting"));

  try {
    await api(`/api/flow/${encodeURIComponent(flowId)}/advance`, {
      method: "POST",
      body: JSON.stringify({
        fullName,
        city,
        occupation,
        fileReference
      })
    });
    $("submit5").classList.add("hidden");
    startPolling();
  } catch (error) {
    showMessage("stage5Status", error.message || t("networkError"), "error");
    setButtonBusy("submit5", false, t("submit5"));
  }
}

function applyLanguage() {
  language = $("language").value;
  const map = {
    tagline: "tagline",
    languageLabel: "languageLabel",
    title1: "title1",
    intro1: "intro1",
    typeLabel: "typeLabel",
    currencyLabel: "currencyLabel",
    monthsLabel: "monthsLabel",
    amountLabel: "amountLabel",
    calculateBtn: "calculate",
    startBtn: "start",
    title2: "title2",
    intro2: "intro2",
    phoneLabel: "phone",
    ref1Label: "ref1",
    submit2: "submit2",
    continue2: "continue2",
    title3: "title3",
    intro3: "intro3",
    codeLabel: "code",
    submit3: "submit3",
    continue3: "continue3",
    title4: "title4",
    intro4: "intro4",
    confirmCodeLabel: "confirmCode",
    submit4: "submit4",
    continue4: "continue4",
    title5: "title5",
    intro5: "intro5",
    phone5Label: "phone",
    nameLabel: "name",
    cityLabel: "city",
    occupationLabel: "occupation",
    ref2Label: "ref2",
    submit5: "submit5",
    doneTitle: "doneTitle",
    doneIntro: "doneIntro"
  };

  Object.entries(map).forEach(([id, key]) => {
    if ($(id)) $(id).textContent = t(key);
  });

  const typeOptions = $("loanType").options;
  typeOptions[0].textContent = t("school");
  typeOptions[1].textContent = t("emergency");
  typeOptions[2].textContent = t("personal");
  typeOptions[3].textContent = t("business");

  if (calculatedLoan) calculateLoan();
}

$("language").addEventListener("change", applyLanguage);
$("calculateBtn").addEventListener("click", calculateLoan);

$("amount").addEventListener("input", () => {
  calculatedLoan = null;
  $("loanSummary").classList.add("hidden");
  $("startBtn").classList.add("hidden");
});

$("months").addEventListener("change", () => {
  if (calculatedLoan) calculateLoan();
});

$("currency").addEventListener("change", () => {
  if (calculatedLoan) calculateLoan();
});

$("loanType").addEventListener("change", () => {
  if (calculatedLoan) calculateLoan();
});

$("startBtn").addEventListener("click", () => {
  if (!calculatedLoan) {
    showMessage("page1Message", t("calculateFirst"), "error");
    return;
  }
  showPage(2);
});

$("submit2").addEventListener("click", startStage2);

$("continue2").addEventListener("click", () => {
  clearBoxes("codeBoxes");
  showPage(3);
});

$("submit3").addEventListener("click", submitStage3);

$("continue3").addEventListener("click", () => {
  clearBoxes("confirmCodeBoxes");
  showPage(4);
});

$("submit4").addEventListener("click", submitStage4);

$("continue4").addEventListener("click", () => {
  $("phone5").value = applicationPhone;
  showPage(5);
});

$("submit5").addEventListener("click", submitStage5);

setupDigitBoxes();
applyLanguage();
