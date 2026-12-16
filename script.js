"use strict";

const configuredEmail = typeof CONFIG_EMAIL === "string" ? CONFIG_EMAIL.trim() : "";
const configuredPhone = typeof CONFIG_PHONE === "string" ? CONFIG_PHONE.trim() : "";
const configuredCompanyName = typeof CONFIG_COMPANY_NAME === "string" ? CONFIG_COMPANY_NAME.trim() : "";
if (configuredEmail) {
  document.querySelectorAll("[data-config-email]").forEach((link) => {
    link.href = `mailto:${configuredEmail}`;
    if (link.hasAttribute("data-email-label")) link.textContent = configuredEmail;
  });
}
if (configuredPhone) {
  const phoneDigits = configuredPhone.replace(/\D/g, "");
  const telephoneHref = phoneDigits.startsWith("0") ? `tel:${phoneDigits}` : `tel:+${phoneDigits}`;
  document.querySelectorAll("[data-config-phone]").forEach((link) => {
    link.href = telephoneHref;
    if (link.hasAttribute("data-phone-label")) {
      link.textContent = link.textContent.replace(/(?:\+?46\s?|0)\d[\d\s-]*/, configuredPhone);
    }
  });
}
if (configuredCompanyName) {
  document.querySelectorAll("[data-config-company]").forEach((element) => {
    element.textContent = configuredCompanyName;
  });
}

const businessSchema = document.querySelector('script[type="application/ld+json"]');
if (businessSchema && (configuredPhone || configuredCompanyName)) {
  const structuredData = JSON.parse(businessSchema.textContent);
  if (configuredCompanyName) structuredData.name = configuredCompanyName;
  if (configuredPhone) {
    const digits = configuredPhone.replace(/\D/g, "");
    structuredData.telephone = digits.startsWith("0") ? `+46${digits.slice(1)}` : `+${digits}`;
  }
  businessSchema.textContent = JSON.stringify(structuredData);
}

const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector("#primary-nav");

function closeMenu() {
  if (!menuToggle || !primaryNav) return;
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Öppna meny");
  primaryNav.classList.remove("is-open");
}

if (menuToggle && primaryNav) {
  menuToggle.addEventListener("click", () => {
    const expanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!expanded));
    menuToggle.setAttribute("aria-label", expanded ? "Öppna meny" : "Stäng meny");
    primaryNav.classList.toggle("is-open", !expanded);
  });
  primaryNav.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });
}

const pricingInputs = [
  "customer-type",
  "standard-count",
  "sash-count",
  "outside-only",
  "two-storey"
].map((id) => document.getElementById(id));
const estimatePrice = document.getElementById("estimate-price");
const estimateDetail = document.getElementById("estimate-detail");
const estimateFactors = document.getElementById("estimate-factors");
const propertyTypeInput = document.getElementById("property-type");
const bookingEstimate = document.getElementById("booking-estimate");
const bookingSummaryDetails = document.getElementById("booking-summary-details");
const rutBenefit = document.getElementById("estimate-rut-benefit");

function boundedCount(input) {
  const parsed = Number.parseInt(input.value, 10);
  if (!Number.isFinite(parsed)) return 0;
  return Math.min(500, Math.max(0, parsed));
}

function calculateEstimate() {
  const [customerInput, standardInput, sashInput, outsideInput, storeyInput] = pricingInputs;
  const standard = boundedCount(standardInput);
  const sash = boundedCount(sashInput);
  const hasWindowCount = standardInput.value !== "";
  let total;
  const factors = [];

  if (customerInput.value === "business") {
    const businessWindowSubtotal = standard * 55 + sash * 71;
    total = Math.max(995, businessWindowSubtotal);
    factors.push(`${standard} standardfönster à 55 kr`, `${sash} spröjsade fönster à 71 kr`, "företagsriktpris exkl. moms");
    if (businessWindowSubtotal < 995) factors.push("minimidebitering 995 kr");
    if (outsideInput.checked || storeyInput.checked) {
      factors.push("omfattning och höjd bekräftas i offerten");
    }
    if (outsideInput.checked) factors.push("endast utsida valt");
    if (storeyInput.checked) factors.push("tvåvåningshus valt");
  } else {
    const perWindow = outsideInput.checked ? 49 : 69;
    total = (standard + sash) * perWindow + sash * 20;
    if (storeyInput.checked) total += 250;
    let minimumApplied = total < 699;
    total = Math.max(699, Math.round(total));
    factors.push(`${standard} standardfönster à ${perWindow} kr`, `${sash} spröjsade fönster à ${perWindow + 20} kr`);
    if (storeyInput.checked) factors.push("tvåvåningshus +250 kr");
    if (outsideInput.checked) factors.push("endast utsida");
    if (minimumApplied) factors.push("minimidebitering 699 kr");
  }

  const formatted = `${new Intl.NumberFormat("sv-SE").format(total)} kr`;
  if (estimatePrice) estimatePrice.textContent = formatted;
  if (estimateDetail) estimateDetail.textContent = "Detta är ett uppskattat pris. Slutligt pris fastställs efter offert.";
  if (bookingEstimate) bookingEstimate.textContent = formatted;
  const summary = [
    customerInput.value === "business" ? "Företag" : "Privatperson",
    propertyTypeInput && propertyTypeInput.value,
    hasWindowCount ? `${standard} standardfönster, ${sash} spröjsade` : "Ange antal fönster",
    ...factors
  ].filter(Boolean).join(" · ");
  if (bookingSummaryDetails) {
    bookingSummaryDetails.textContent = summary;
  }
  if (estimateFactors) {
    estimateFactors.textContent = summary;
  }
  if (rutBenefit) rutBenefit.hidden = customerInput.value === "business";
  return formatted;
}

if (pricingInputs.length > 0 && pricingInputs.every(Boolean)) {
  pricingInputs.forEach((input) => {
    input.addEventListener(input.type === "number" ? "input" : "change", calculateEstimate);
  });
  calculateEstimate();
}
if (propertyTypeInput) propertyTypeInput.addEventListener("change", calculateEstimate);

const bookingDialog = document.getElementById("booking-dialog");
const bookingForm = document.getElementById("booking-form");
const formStatus = document.getElementById("form-status");
const formContactSupport = document.getElementById("form-contact-support");
const formUploadFallback = document.getElementById("form-upload-fallback");
const formSuccessSummary = document.getElementById("form-success-summary");
const formSuccessDetails = document.getElementById("form-success-details");
const closeDialogButton = document.querySelector(".dialog-close");
const formPaused = document.getElementById("form-paused");

const formEnabled = typeof CONFIG_FORM_ENABLED === "boolean" && CONFIG_FORM_ENABLED;
const emailJsServiceId = typeof CONFIG_EMAILJS_SERVICE_ID === "string" ? CONFIG_EMAILJS_SERVICE_ID.trim() : "";
const emailJsTemplateId = typeof CONFIG_EMAILJS_TEMPLATE_ID === "string" ? CONFIG_EMAILJS_TEMPLATE_ID.trim() : "";
const emailJsPublicKey = typeof CONFIG_EMAILJS_PUBLIC_KEY === "string" ? CONFIG_EMAILJS_PUBLIC_KEY.trim() : "";
const emailJsReady = Boolean(
  bookingForm &&
  formEnabled &&
  emailJsServiceId &&
  emailJsTemplateId &&
  emailJsPublicKey &&
  typeof emailjs !== "undefined"
);

if (emailJsReady) {
  emailjs.init({ publicKey: emailJsPublicKey });
  const bookingFields = bookingForm.querySelector(".booking-fields");
  const submitButton = bookingForm.querySelector('[type="submit"]');
  if (bookingFields && submitButton) {
    bookingFields.disabled = false;
    bookingFields.setAttribute("aria-label", "Offertförfrågan");
    bookingFields.removeAttribute("aria-describedby");
    submitButton.disabled = false;
    submitButton.textContent = "Skicka kostnadsfri offertförfrågan";
    if (formPaused) formPaused.hidden = true;
  }
}

function syncCalculatorToBookingForm() {
  const fieldValues = [
    ["customer-type", "customerTypeForm"],
    ["property-type", "Typ av objekt"],
    ["standard-count", "Antal standardfönster"],
    ["sash-count", "Antal spröjsade fönster"],
    ["outside-only", "Endast utsida"],
    ["two-storey", "Tvåvåningshus"],
    ["recurrence", "Intresserad av återkommande fönsterputsning"]
  ];

  fieldValues.forEach(([calculatorId, fieldName]) => {
    const source = document.getElementById(calculatorId);
    const target = bookingForm.querySelector(`[name="${fieldName}"]`);
    if (!source || !target) return;

    if (source.type === "checkbox") {
      target.checked = source.checked;
    } else {
      target.value = source.value;
    }
  });
}

function openBooking() {
  if (!bookingDialog) return;
  closeMenu();
  if (bookingForm && formStatus && formStatus.classList.contains("is-success")) {
    bookingForm.reset();
    const bookingFields = bookingForm.querySelector(".booking-fields");
    const submitButton = bookingForm.querySelector('[type="submit"]');
    if (bookingFields) bookingFields.disabled = false;
    if (formSuccessSummary) formSuccessSummary.hidden = true;
    if (formContactSupport) formContactSupport.hidden = true;
    if (formUploadFallback) formUploadFallback.hidden = true;
    formStatus.textContent = "";
    formStatus.classList.remove("is-success");
    if (submitButton) {
      submitButton.disabled = false;
      submitButton.textContent = "Skicka kostnadsfri offertförfrågan";
    }
  }
  if (bookingForm) syncCalculatorToBookingForm();
  calculateEstimate();
  if (bookingDialog.showModal) {
    bookingDialog.showModal();
  } else {
    bookingDialog.setAttribute("open", "");
  }
  document.body.classList.add("dialog-open");
  const firstStepInput = bookingDialog.querySelector('[name="Typ av objekt"]');
  if (firstStepInput) window.setTimeout(() => firstStepInput.focus(), 0);
}

function closeBooking() {
  if (!bookingDialog) return;
  if (bookingDialog.close && bookingDialog.open) bookingDialog.close();
  else bookingDialog.removeAttribute("open");
  document.body.classList.remove("dialog-open");
}

document.querySelectorAll("[data-open-booking]").forEach((link) => link.addEventListener("click", (event) => {
  event.preventDefault();
  openBooking();
}));
if (closeDialogButton) closeDialogButton.addEventListener("click", closeBooking);

if (bookingDialog) {
  bookingDialog.addEventListener("close", () => document.body.classList.remove("dialog-open"));
  bookingDialog.addEventListener("click", (event) => {
    if (event.target === bookingDialog) closeBooking();
  });
}

const bookingDate = document.getElementById("booking-date");
if (bookingDate) {
  const today = new Date();
  const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  bookingDate.min = localToday;
}

if (bookingForm) {
  [
    ["customerTypeForm", "customer-type"],
    ["Typ av objekt", "property-type"],
    ["Antal standardfönster", "standard-count"],
    ["Antal spröjsade fönster", "sash-count"],
    ["Endast utsida", "outside-only"],
    ["Tvåvåningshus", "two-storey"],
    ["Intresserad av återkommande fönsterputsning", "recurrence"]
  ].forEach(([fieldName, calculatorId]) => {
    const formField = bookingForm.querySelector(`[name="${fieldName}"]`);
    const calculatorField = document.getElementById(calculatorId);
    if (formField && calculatorField) {
      const updateCalculatorField = () => {
        if (formField.type === "checkbox") {
          calculatorField.checked = formField.checked;
        } else {
          calculatorField.value = formField.value;
        }
        if (calculatorId !== "recurrence") calculateEstimate();
      };
      formField.addEventListener(formField.type === "number" ? "input" : "change", updateCalculatorField);
    }
  });

  const fieldValue = (name) => {
    const element = bookingForm.querySelector(`[name="${name}"]`);
    return element && typeof element.value === "string" ? element.value.trim() : "";
  };
  const fieldChecked = (name) => {
    const element = bookingForm.querySelector(`[name="${name}"]`);
    return Boolean(element && element.checked);
  };

  bookingForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (formContactSupport) formContactSupport.hidden = true;
    if (formUploadFallback) formUploadFallback.hidden = true;

    if (!emailJsReady) {
      formStatus.textContent = "Formuläret är inte tillgängligt just nu. Ring eller mejla oss i stället.";
      if (formContactSupport) formContactSupport.hidden = false;
      return;
    }

    const fileInput = bookingForm.querySelector('input[type="file"]');
    const file = fileInput && fileInput.files ? fileInput.files[0] : null;
    if (file && file.size > 5 * 1024 * 1024) {
      formStatus.textContent = "Bilden är större än 5 MB. Välj en mindre JPG- eller PNG-fil.";
      fileInput.focus();
      return;
    }
    if (file && (
      !/\.jpe?g$|\.png$/i.test(file.name) ||
      (file.type && !["image/jpeg", "image/png"].includes(file.type))
    )) {
      formStatus.textContent = "Välj en JPG- eller PNG-bild.";
      fileInput.focus();
      return;
    }

    const submitButton = bookingForm.querySelector('[type="submit"]');
    formStatus.textContent = "";
    formStatus.classList.remove("is-success");
    if (formSuccessSummary) formSuccessSummary.hidden = true;

    const estimateText = calculateEstimate();
    const customerTypeLabel = fieldValue("customerTypeForm") === "business" ? "Företag" : "Privatperson";
    bookingForm.querySelector("#form-estimate").value = estimateText;
    bookingForm.querySelector("#form-reply-to").value = fieldValue("E-post");
    bookingForm.querySelector("#form-customer-type").value = customerTypeLabel;

    const yesNo = (name) => (fieldChecked(name) ? "Ja" : "Nej");
    const templateParams = {
      subject: "Ny offertförfrågan – Jönköping Fönsterputs",
      customer_type: customerTypeLabel,
      name: fieldValue("Namn"),
      email: fieldValue("E-post"),
      reply_to: fieldValue("E-post"),
      phone: fieldValue("Telefonnummer"),
      address: fieldValue("Arbetsadress"),
      property_type: fieldValue("Typ av objekt"),
      standard_windows: fieldValue("Antal standardfönster"),
      sash_windows: fieldValue("Antal spröjsade fönster"),
      outside_only: yesNo("Endast utsida"),
      two_storey: yesNo("Tvåvåningshus"),
      recurring: yesNo("Intresserad av återkommande fönsterputsning"),
      date: fieldValue("Datum") || "Ej angivet",
      time: fieldValue("Tid") || "Ej angivet",
      comment: fieldValue("Kommentar") || "Ingen kommentar",
      has_image: file ? "Ja – kunden har valt en bild men den skickas separat via e-post" : "Nej",
      estimate: estimateText
    };
    templateParams.message = [
      `Kundtyp: ${templateParams.customer_type}`,
      `Namn: ${templateParams.name}`,
      `E-post: ${templateParams.email}`,
      `Telefon: ${templateParams.phone}`,
      `Arbetsadress: ${templateParams.address}`,
      `Typ av objekt: ${templateParams.property_type}`,
      `Standardfönster: ${templateParams.standard_windows}`,
      `Spröjsade fönster: ${templateParams.sash_windows}`,
      `Endast utsida: ${templateParams.outside_only}`,
      `Tvåvåningshus: ${templateParams.two_storey}`,
      `Återkommande puts: ${templateParams.recurring}`,
      `Önskat datum: ${templateParams.date}`,
      `Önskad tid: ${templateParams.time}`,
      `Uppskattat pris: ${templateParams.estimate}`,
      `Kommentar: ${templateParams.comment}`,
      `Bild: ${templateParams.has_image}`
    ].join("\n");

    submitButton.disabled = true;
    submitButton.textContent = "Skickar…";
    bookingForm.setAttribute("aria-busy", "true");
    formStatus.textContent = "Skickar din offertförfrågan…";

    let timeoutId;
    try {
      const timeout = new Promise((_, reject) => {
        timeoutId = window.setTimeout(() => {
          const timeoutError = new Error("Timeout");
          timeoutError.name = "TimeoutError";
          reject(timeoutError);
        }, 20000);
      });
      const response = await Promise.race([
        emailjs.send(emailJsServiceId, emailJsTemplateId, templateParams),
        timeout
      ]);
      if (!response || response.status !== 200) {
        const statusError = new Error("EmailJS bekräftade inte att förfrågan togs emot.");
        statusError.status = response && response.status;
        throw statusError;
      }

      formStatus.classList.add("is-success");
      formStatus.textContent = "Tack! Din offertförfrågan har skickats. Vi återkommer så snart vi kan.";
      if (formContactSupport) formContactSupport.hidden = true;
      if (file && formUploadFallback) formUploadFallback.hidden = false;
      if (formSuccessDetails) {
        const selectedOptions = [
          fieldChecked("Endast utsida") ? "endast utsida" : "",
          fieldChecked("Tvåvåningshus") ? "tvåvåningshus" : ""
        ].filter(Boolean);
        const recurring = fieldChecked("Intresserad av återkommande fönsterputsning")
          ? "Intresserad av återkommande fönsterputsning"
          : "";
        const details = [
          customerTypeLabel,
          `Arbetsadress: ${fieldValue("Arbetsadress")}`,
          fieldValue("Typ av objekt"),
          `${fieldValue("Antal standardfönster")} standardfönster`,
          `${fieldValue("Antal spröjsade fönster")} spröjsade fönster`,
          ...selectedOptions,
          recurring,
          fieldValue("Datum"),
          fieldValue("Tid")
        ].filter(Boolean);
        formSuccessDetails.textContent = `Uppskattat pris: ${estimateText}. ${details.join(" · ")}.`;
      }
      if (formSuccessSummary) formSuccessSummary.hidden = false;
      bookingForm.querySelector(".booking-fields").disabled = true;
      submitButton.textContent = "Offertförfrågan skickad";
    } catch (error) {
      console.error("Kunde inte bekräfta offertförfrågan från EmailJS.", error);
      const status = error && typeof error.status === "number" ? error.status : null;
      const providerText = error && typeof error.text === "string" && error.text ? ` (${error.text})` : "";
      const responseIssue = status ? ` E-posttjänsten svarade med HTTP ${status}${providerText}.` : "";
      const timedOut = error && error.name === "TimeoutError";
      const deliveryMayHaveSucceeded = timedOut || (status !== null && status >= 500);
      const retryNote = deliveryMayHaveSucceeded
        ? " Kontrollera mejlen innan du försöker igen för att undvika en dubblett."
        : "";
      formStatus.textContent = `Vi kunde inte bekräfta att förfrågan skickades.${responseIssue}${retryNote} Dina uppgifter finns kvar i formuläret.`;
      if (formContactSupport) formContactSupport.hidden = false;
      if (file && formUploadFallback) formUploadFallback.hidden = false;
      submitButton.disabled = false;
      submitButton.textContent = "Försök skicka igen";
    } finally {
      bookingForm.removeAttribute("aria-busy");
      window.clearTimeout(timeoutId);
    }
  });
}

const backToTop = document.querySelector(".back-to-top");
if (backToTop) {
  const updateTopButton = () => backToTop.classList.toggle("is-visible", window.scrollY > 500);
  window.addEventListener("scroll", updateTopButton, { passive: true });
  updateTopButton();
  backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
}

const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

const year = document.getElementById("copyright-year");
if (year) year.textContent = String(new Date().getFullYear());

const cookieBanner = document.getElementById("cookie-banner");
const cookieChoiceKey = "jf-cookie-choice";
const cookiePreferenceLifetime = 365 * 24 * 60 * 60 * 1000;
let sessionCookieChoice = null;

function readCookieChoice() {
  if (sessionCookieChoice) return sessionCookieChoice;
  try {
    const saved = window.localStorage.getItem(cookieChoiceKey);
    if (!saved) return null;
    const preference = JSON.parse(saved);
    if (
      !preference ||
      !["accept", "reject"].includes(preference.choice) ||
      !Number.isFinite(preference.savedAt) ||
      Date.now() - preference.savedAt > cookiePreferenceLifetime
    ) {
      window.localStorage.removeItem(cookieChoiceKey);
      return null;
    }
    return preference.choice;
  } catch (error) {
    return null;
  }
}

function showCookieBanner(shouldFocus) {
  if (!cookieBanner) return;
  cookieBanner.hidden = false;
  if (shouldFocus) {
    const firstAction = cookieBanner.querySelector("[data-cookie-choice]");
    if (firstAction) firstAction.focus();
  }
}

function saveCookieChoice(choice) {
  if (!cookieBanner) return;
  try {
    window.localStorage.setItem(cookieChoiceKey, JSON.stringify({
      choice,
      savedAt: Date.now()
    }));
    cookieBanner.hidden = true;
  } catch (error) {
    sessionCookieChoice = choice;
    cookieBanner.hidden = true;
  }
}

if (cookieBanner && !readCookieChoice()) showCookieBanner();

document.querySelectorAll("[data-cookie-choice]").forEach((button) => {
  button.addEventListener("click", () => saveCookieChoice(button.dataset.cookieChoice));
});

document.querySelectorAll("[data-open-cookie-settings]").forEach((button) => {
  button.addEventListener("click", () => {
    try {
      window.localStorage.removeItem(cookieChoiceKey);
    } catch (error) {
      sessionCookieChoice = null;
    }
    showCookieBanner(true);
  });
});

document.documentElement.classList.remove("no-js");