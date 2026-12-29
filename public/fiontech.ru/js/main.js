"use strict";

// Форма отправляет один контракт через существующий Laravel API.
const feedbackForm = document.getElementById("feedback-form");
const feedbackFields = document.getElementById("feedback-fields");
const feedbackStatus = document.getElementById("feedback-status");
const submitButton = feedbackForm.querySelector(".feedback-submit");
const contactInputs = [...feedbackForm.querySelectorAll("[data-contact]")];
let submitting = false;
let formSettings = null;
let lastRequest = null;
const agreement = document.getElementById("contact_consent");
const newsletter = document.getElementById("mail_data_consent");
const emailHint = document.getElementById("email-hint");
const emailField = document.getElementById("email");

function syncNewsletter() {
  newsletter.disabled = !formSettings?.subscription;
  document.getElementById("newsletter-consent").hidden = newsletter.disabled;
  if (newsletter.disabled) newsletter.checked = false;
  emailField.required = newsletter.checked;
  emailHint.textContent = newsletter.checked ? "· нужна для подписки" : "· необязательно";
  setFieldError(emailField, "");
}

function setFormSettings(value) {
  formSettings = value;
  syncNewsletter();
  submitButton.disabled = !formSettings?.contact;
  if (!formSettings?.contact) showFeedbackStatus("Форма временно недоступна. Напишите в Telegram или на почту.", true);
}

function showFeedbackStatus(message, error = false) {
  feedbackStatus.textContent = message;
  feedbackStatus.toggleAttribute("data-error", error);
}

function setFieldError(field, message) {
  const key = field.name === "contact_method" ? field.name : field.id;
  const error = document.getElementById(`${key}-error`);
  error.textContent = message;
  error.hidden = !message;
  if (message) field.setAttribute("aria-invalid", "true");
  else field.removeAttribute("aria-invalid");
}

function chooseContact() {
  const method = feedbackForm.elements.contact_method.value;
  for (const group of contactInputs) {
    const active = group.dataset.contact === method;
    const input = group.querySelector("input");
    group.hidden = !active;
    input.disabled = !active;
    input.required = active;
    setFieldError(input, "");
  }
  for (const radio of feedbackForm.elements.contact_method) setFieldError(radio, "");
}

function validateFeedback() {
  const fields = [...feedbackForm.querySelectorAll("input, textarea")]
    .filter(field => !field.disabled && field.name !== "company" && field.type !== "radio" && field.type !== "checkbox");
  const method = feedbackForm.elements.contact_method.value;
  const errors = [];
  if (!["call", "telegram", "max"].includes(method)) {
    errors.push([feedbackForm.elements.contact_method[0], "Выберите способ связи."]);
  }
  for (const field of fields) {
    const value = field.value.trim();
    let error = "";
    if (field.required && !value) {
      error = field === emailField ? "Укажите email для подписки или снимите отметку" : "Заполните это поле.";
    }
    else if (value.length > field.maxLength) error = `Допустимо не более ${field.maxLength} символов.`;
    else if (field.name === "phone" && !/^\+?\d{7,15}$/.test(value.replace(/[\s()-]/g, ""))) {
      error = "Укажите от 7 до 15 цифр номера телефона.";
    } else if (field.name === "telegram" && !/^@?[a-zA-Z0-9_]{1,32}$/.test(value)) {
      error = "Укажите имя пользователя, например @username.";
    } else if (field.type === "email" && value && field.validity.typeMismatch) {
      error = "Укажите корректный адрес электронной почты.";
    }
    setFieldError(field, error);
    if (error) errors.push([field, error]);
  }
  setFieldError(agreement, agreement.checked ? "" : "Необходимо согласие на обработку данных заявки.");
  if (!agreement.checked) errors.push([agreement, "Необходимо согласие на обработку данных заявки."]);
  if (errors.length) {
    for (const [field, message] of errors) setFieldError(field, message);
    showFeedbackStatus("Проверьте выделенные поля.", true);
    errors[0][0].focus();
    return false;
  }
  return true;
}

feedbackForm.addEventListener("change", event => {
  if (event.target === newsletter) syncNewsletter();
  if (event.target.name === "contact_method") {
    chooseContact();
    showFeedbackStatus("");
  }
});
feedbackForm.addEventListener("input", event => {
  if (event.target.id) setFieldError(event.target, "");
  showFeedbackStatus("");
});

feedbackForm.addEventListener("submit", async event => {
  event.preventDefault();
  if (submitting || !formSettings?.contact || !fiontechApi || !validateFeedback()) return;

  const payload = Object.fromEntries(new FormData(feedbackForm));
  for (const key of Object.keys(payload)) payload[key] = payload[key].trim();
  delete payload.contact_consent;
  delete payload.mail_data_consent;
  payload.contact_consent = agreement.checked;
  payload.contact_consent_version = formSettings.versions.contact;
  payload.mail_data_consent = !newsletter.disabled && newsletter.checked;
  if (payload.mail_data_consent) payload.mail_data_consent_version = formSettings.versions["mail-data"];
  if (!payload.email) delete payload.email;
  if (payload.phone) payload.phone = payload.phone.replace(/[\s()-]/g, "");
  if (payload.telegram) payload.telegram = "@" + payload.telegram.replace(/^@/, "");

  const signature = JSON.stringify(payload);
  if (lastRequest?.signature !== signature) lastRequest = {signature, key: crypto.randomUUID()};
  payload.request_key = lastRequest.key;
  submitting = true;
  feedbackForm.setAttribute("aria-busy", "true");
  feedbackFields.disabled = true;
  submitButton.querySelector("span").textContent = "Отправляю…";
  showFeedbackStatus("Отправляю заявку…");
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  let focusTarget = feedbackStatus;
  try {
    const response = await fetch(fiontechApi + "/contact-request", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
      credentials: "omit",
      signal: controller.signal,
    });
    const data = await response.json().catch(() => null);
    if (response.status === 202 && data?.accepted === true) {
      feedbackForm.reset();
      chooseContact();
      syncNewsletter();
      lastRequest = null;
      showFeedbackStatus(payload.mail_data_consent ? "Заявка принята. Для подписки потребуется подтверждение адреса по почте." : "Заявка принята.");
    } else if (response.status === 422) {
      for (const [name, messages] of Object.entries(data?.errors || {})) {
        const field = name === "contact_method" ? feedbackForm.elements.contact_method[0] :
          name === "contact_consent_version" ? agreement : name === "mail_data_consent_version" ? newsletter :
          [...feedbackForm.querySelectorAll("input, textarea")].find(input => input.name === name && !input.disabled && input.id);
        if (field && Array.isArray(messages)) {
          setFieldError(field, messages[0] || "Проверьте значение.");
          if (focusTarget === feedbackStatus) focusTarget = field;
        }
      }
      if (data?.errors?.contact_consent_version || data?.errors?.mail_data_consent_version) {
        agreement.checked = false;
        newsletter.checked = false;
        const next = await fetch(fiontechApi + "/form-config", {cache: "no-store", credentials: "omit"}).then(r => r.ok ? r.json() : null).catch(() => null);
        setFormSettings(next);
      }
      showFeedbackStatus("Заявка не принята. Проверьте поля и попробуйте снова.", true);
    } else if (response.status === 429) {
      showFeedbackStatus("Слишком много попыток. Подождите минуту и попробуйте снова.", true);
    } else if (response.status === 503) {
      showFeedbackStatus("Сервис временно недоступен. Попробуйте позже или напишите в Telegram.", true);
    } else {
      showFeedbackStatus("Не удалось подтвердить приём заявки. Проверьте связь или повторите попытку позже.", true);
    }
  } catch (error) {
    showFeedbackStatus(error.name === "AbortError" ?
      "Истекло время ожидания. Приём заявки не подтверждён. Попробуйте позже или напишите в Telegram." :
      "Не удалось связаться с сервером. Приём заявки не подтверждён. Проверьте соединение и попробуйте снова.", true);
  } finally {
    clearTimeout(timeout);
    submitting = false;
    feedbackForm.removeAttribute("aria-busy");
    feedbackFields.disabled = false;
    submitButton.querySelector("span").textContent = "Отправить";
    submitButton.disabled = !formSettings?.contact;
    focusTarget.focus();
  }
});

chooseContact();
feedbackFields.disabled = false;
feedbackForm.hidden = false;
submitButton.disabled = true;
fiontechSettings.then(setFormSettings);

// Навигация по существующим разделам
const navbar = document.querySelector(".site-navbar");
const menuToggle = navbar.querySelector(".menu-toggle");
const navigation = document.getElementById("site-navigation");
const navLinks = navigation.querySelectorAll(".nav-link");
const mobileMenu = window.matchMedia("(max-width: 980px)");

navbar.setAttribute("data-menu-ready", "");

function setMenuOpen(open) {
  menuToggle.setAttribute("aria-expanded", String(open));
}

menuToggle.addEventListener("click", () => {
  setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true");
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
    setMenuOpen(false);
    menuToggle.focus();
  }
});

mobileMenu.addEventListener("change", (event) => {
  setMenuOpen(false);
  if (event.matches && navigation.contains(document.activeElement)) {
    menuToggle.focus();
  }
});

function setActiveLink(id) {
  navLinks.forEach((link) => {
    const active = link.hash === "#" + id;
    link.classList.toggle("active", active);
    if (active) {
      link.setAttribute("aria-current", "location");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}

const sections = [
  document.getElementById("main"),
  ...Array.from(navLinks, (link) => document.getElementById(link.hash.slice(1))),
  document.getElementById("developer"),
].filter(Boolean).sort((a, b) => a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1);

function updateActiveLink() {
  const boundary = window.innerHeight * 0.25;
  const current = sections.reduce(
    (active, section) => section.getBoundingClientRect().top <= boundary ? section : active,
    sections[0]
  );

  const last = sections[sections.length - 1];
  const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  setActiveLink(atBottom && last.getBoundingClientRect().top < window.innerHeight ? last.id : current.id);
}

window.addEventListener("scroll", updateActiveLink, { passive: true });
window.addEventListener("resize", updateActiveLink);
window.addEventListener("load", updateActiveLink);

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    const target = document.getElementById(link.hash.slice(1));
    if (!target) return;

    setActiveLink(target.id);
    if (mobileMenu.matches) {
      setMenuOpen(false);
      target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
    }
  });
});

updateActiveLink();
