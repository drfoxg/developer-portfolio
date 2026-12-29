"use strict";

const fiontechApi = location.origin === "https://fiontech.ru" ? "https://blog.sulfurfun.ru/api/v2" :
  location.origin === "http://127.0.0.1:18725" ? "/api/v2" :
  ["http://127.0.0.1:18722", "http://localhost:18722"].includes(location.origin) ? "http://127.0.0.1:18723/api/v2" : null;

const fiontechSettings = fiontechApi ? fetch(fiontechApi + "/form-config", {
  cache: "no-store", credentials: "omit", signal: AbortSignal.timeout(8000),
}).then(response => response.ok ? response.json() : null).catch(() => null) : Promise.resolve(null);

(() => {
  const panel = document.getElementById("analytics-panel");
  if (!panel) return;
  const accept = document.getElementById("analytics-accept");
  const decline = document.getElementById("analytics-decline");
  const opener = document.getElementById("cookie-settings");
  const message = document.getElementById("analytics-message");
  const key = "fiontech.analytics.choice";
  const counter = 115229210;
  const disableKey = "disableYaCounter" + counter;
  const duration = 180 * 24 * 60 * 60 * 1000;
  let settings = null;
  let generation = 0;
  let script = null;
  let started = false;
  let initialized = false;
  let timer;
  let manual = false;
  const panelHome = panel.previousElementSibling;
  let activeReceipt = null;
  let beforeAnalytics = null;
  let owned = {localStorage: [], sessionStorage: [], cookies: []};
  window[disableKey] = true;

  function stored() {
    try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
  }

  function write(value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return localStorage.getItem(key) === JSON.stringify(value);
    } catch { return false; }
  }

  function valid(state) {
    return !!state && state.version === settings?.versions?.analytics &&
      ["accept", "decline"].includes(state.choice) && Number.isFinite(state.expires) &&
      state.expires > Date.now() && state.expires <= Date.now() + duration &&
      (state.choice === "decline" || (state.behaviorReports === true && /^[a-f0-9]{64}$/.test(state.receipt)));
  }

  function layout() {
    const inline = (window.visualViewport?.height || innerHeight) < 540;
    panel.classList.toggle("analytics-inline", inline);
    if (inline && document.body.firstElementChild !== panel) document.body.prepend(panel);
    else if (!inline && panel.previousElementSibling !== panelHome) panelHome.after(panel);
    document.documentElement.style.setProperty("--analytics-height", panel.hidden || inline ? "0px" : `${Math.ceil(panel.getBoundingClientRect().height)}px`);
  }

  function show() {
    panel.hidden = false;
    document.body.classList.add("analytics-visible");
    layout();
  }

  function hide() {
    const hadFocus = panel.contains(document.activeElement);
    panel.hidden = true;
    document.body.classList.remove("analytics-visible");
    layout();
    if (manual || hadFocus) opener.focus({preventScroll: true});
    manual = false;
  }

  function analyticsNames() {
    const names = {localStorage: [], sessionStorage: [], cookies: []};
    for (const storage of ["localStorage", "sessionStorage"]) {
      try {
        const items = window[storage];
        for (let i = 0; i < items.length; i++) {
          const name = items.key(i);
          if (name?.startsWith("_ym_")) names[storage].push(name);
        }
      } catch { /* Storage can be inaccessible. */ }
    }
    names.cookies = document.cookie.split(";").map(entry => entry.trim().split("=")[0]).filter(name => /^_ym_[a-zA-Z0-9_]+$/.test(name));
    return names;
  }

  function rememberOwnership() {
    const state = stored();
    const names = beforeAnalytics ? analyticsNames() : null;
    for (const storage of Object.keys(owned)) {
      const saved = Array.isArray(state?.owned?.[storage]) ? state.owned[storage] : [];
      const added = names ? names[storage].filter(name => !beforeAnalytics[storage].includes(name)) : [];
      owned[storage] = [...new Set([...owned[storage], ...saved, ...added])].filter(name => /^_ym_[a-zA-Z0-9_]+$/.test(name));
    }
    if (state?.choice === "accept" && state.receipt === activeReceipt && JSON.stringify(state.owned) !== JSON.stringify(owned)) {
      write({...state, owned});
    }
  }

  function clearAnalytics() {
    rememberOwnership();
    for (const storage of ["localStorage", "sessionStorage"]) {
      try { for (const name of owned[storage]) window[storage].removeItem(name); } catch { /* Storage can be inaccessible. */ }
    }
    for (const name of owned.cookies) {
      document.cookie = `${name}=; Max-Age=0; path=/`;
      if (location.hostname === "fiontech.ru") document.cookie = `${name}=; Max-Age=0; path=/; domain=fiontech.ru; Secure`;
    }
    beforeAnalytics = null;
    owned = {localStorage: [], sessionStorage: [], cookies: []};
  }

  function stop(clear = false) {
    window[disableKey] = true;
    if (initialized && typeof window.ym === "function") {
      try { window.ym(counter, "destruct"); } catch { /* Keep disabled. */ }
    }
    initialized = false;
    if (script && !started) { script.remove(); script = null; }
    if (clear) clearAnalytics();
    else if (initialized || beforeAnalytics) rememberOwnership();
    activeReceipt = null;
  }

  async function receipt(action, state) {
    if (!fiontechApi || !state?.version) return null;
    try {
      const response = await fetch(fiontechApi + "/analytics-consent", {
        method: "POST", headers: {"Content-Type": "application/json", Accept: "application/json"},
        body: JSON.stringify({action, version: state.version, receipt: state.receipt}),
        credentials: "omit", signal: AbortSignal.timeout(8000),
      });
      return response.ok ? await response.json() : null;
    } catch { return null; }
  }

  function start(state, ticket) {
    if (initialized || (script && !started) || !settings?.analytics || !valid(state) || stored()?.receipt !== state.receipt || ticket !== generation) return;
    const local = location.origin === "http://127.0.0.1:18725" && settings.analytics_mode === "local";
    const real = location.origin === "https://fiontech.ru" && settings.analytics_mode === "real";
    if (!local && !real) return;
    activeReceipt = state.receipt;
    rememberOwnership();
    beforeAnalytics = analyticsNames();
    if (started) { initialize(); return; }
    // Official loader queue, created only after the server and local storage confirm consent.
    window.ym = window.ym || function () { (window.ym.a = window.ym.a || []).push(arguments); };
    window.ym.l = +new Date();
    script = document.createElement("script");
    script.async = true;
    script.referrerPolicy = "no-referrer";
    script.src = local ? "/_test/metrica.js" : "https://mc.yandex.ru/metrika/tag.js?id=" + counter;
    script.onload = initialize;
    script.onerror = () => {
      if (ticket !== generation) return;
      script?.remove(); script = null; window[disableKey] = true;
    };
    document.head.append(script);

    function initialize() {
      if (ticket !== generation) return;
      if (!valid(stored()) || stored()?.receipt !== state.receipt) { stop(true); return; }
      window[disableKey] = false;
      started = initialized = true;
      window.ym(counter, "init", {webvisor: true, clickmap: true, ecommerce: false, trackLinks: true, trackHash: false,
        disableYtm: true, accurateTrackBounce: true, defer: true, sendTitle: false});
      window.ym(counter, "hit", "https://fiontech.ru/", {referer: ""});
      rememberOwnership();
      setTimeout(() => { if (initialized) rememberOwnership(); }, 1000);
    }
  }

  function schedule(state) {
    clearTimeout(timer);
    timer = setTimeout(reconcile, Math.max(0, Math.min(state.expires - Date.now() + 10, 24 * 60 * 60 * 1000)));
  }

  async function reconcile() {
    const state = stored();
    if (valid(state) && state.choice === "accept" && activeReceipt === state.receipt && script) { hide(); return; }
    const ticket = ++generation;
    if (!valid(state) || !write(state)) { stop(true); show(); return; }
    schedule(state);
    if (state.choice === "decline") { stop(true); hide(); return; }
    if (initialized && activeReceipt === state.receipt) { hide(); return; }
    stop();
    const confirmation = await receipt("verify", state);
    if (ticket !== generation) return;
    if (!confirmation?.accepted || stored()?.receipt !== state.receipt) { stop(true); show(); return; }
    hide();
    start(state, ticket);
  }

  opener.addEventListener("click", event => {
    event.preventDefault(); manual = true; message.textContent = ""; show(); decline.focus();
  });
  decline.addEventListener("click", () => {
    const previous = stored();
    ++generation; stop(true); accept.disabled = false;
    const state = {choice: "decline", version: settings?.versions?.analytics || "unavailable", expires: Date.now() + duration};
    write(state); hide();
    if (previous?.choice === "accept" && previous.receipt) receipt("revoke", previous);
  });
  accept.addEventListener("click", async () => {
    if (accept.disabled) return;
    const previous = stored();
    if (valid(previous) && previous.choice === "accept") { await reconcile(); return; }
    const ticket = ++generation;
    message.textContent = "";
    accept.disabled = true;
    const version = settings?.versions?.analytics;
    if (!settings?.analytics || version !== "analytics-r5") {
      message.textContent = "Аналитика сейчас недоступна. Можно отказаться и продолжить просмотр.";
      accept.disabled = false; return;
    }
    const result = await receipt("accept", {version});
    // The server and the device may have different clocks. Respect both deadlines.
    const expires = Number.isFinite(result?.expires) ? Math.min(result.expires, Date.now() + duration) : null;
    const next = {choice: "accept", behaviorReports: true, version, receipt: result?.receipt, expires};
    if (ticket !== generation) { if (result?.accepted) receipt("revoke", next); return; }
    accept.disabled = false;
    if (!result?.accepted || !valid(next)) {
      if (result?.accepted) receipt("revoke", next);
      stop(true); message.textContent = "Не удалось подтвердить согласие на сервере. Аналитика отключена."; return;
    }
    if (!write(next)) {
      receipt("revoke", next);
      stop(true); message.textContent = "Не удалось сохранить выбор в браузере. Аналитика отключена."; return;
    }
    if (previous?.receipt) receipt("revoke", previous);
    hide(); schedule(next); start(next, ticket);
  });
  window.addEventListener("storage", event => {
    if (event.key === key || event.key === null) reconcile();
  });
  window.addEventListener("pageshow", event => { if (event.persisted) reconcile(); });
  window.addEventListener("pagehide", () => { ++generation; stop(); });
  window.visualViewport?.addEventListener("resize", layout);
  new ResizeObserver(layout).observe(panel);
  fiontechSettings.then(value => {
    settings = value;
    reconcile();
    if (location.hash === "#cookie-settings") { manual = true; show(); }
  });
})();
