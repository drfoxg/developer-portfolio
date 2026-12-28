"use strict";

const api = "https://blog.sulfurfun.ru/api/v2/subscription/";
const action = document.body.dataset.action;
const statusText = document.getElementById("status");
const terms = document.getElementById("terms");
const button = document.querySelector("button");
const token = location.hash.slice(1);
const invalid = "Ссылка недействительна. Запросите новую через форму на главной странице.";
const unavailable = "Не удалось проверить подписку. Обновите страницу и попробуйте снова.";

async function request(endpoint, data) {
    const response = await fetch(api + endpoint, {
        method: "POST",
        headers: {"Content-Type": "application/json", Accept: "application/json"},
        credentials: "omit",
        cache: "no-store",
        body: JSON.stringify({token, ...data}),
        signal: AbortSignal.timeout(12000),
    });
    if (response.status === 422) return {status: "invalid"};
    if (!response.ok) throw new Error();
    return response.json();
}

function show(text, success = false) {
    terms.hidden = button.hidden = true;
    statusText.classList.toggle("success", success);
    statusText.textContent = text;
}

async function documentContent(name, hash) {
    const response = await fetch("/consent/" + name + "/", {cache: "no-store"});
    if (!response.ok) throw new Error();
    const bytes = await response.arrayBuffer();
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    const actual = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, "0")).join("");
    if (actual !== hash) throw new Error();
    const page = new DOMParser().parseFromString(new TextDecoder().decode(bytes), "text/html");
    return page.querySelector("main");
}

async function check() {
    if (!/^[a-f0-9]{64}$/.test(token)) return show(invalid);
    const data = await request("status", {action});
    if (action === "unsubscribe" && data.status === "unsubscribed") return show("Вы отписались от рассылки");
    if (action === "confirm" && data.status === "active") return show("Вы подписались на рассылку", true);
    let permission;
    if (action === "confirm" && data.sha256) {
        const advertising = await documentContent("advertising", data.sha256);
        terms.replaceChildren(...advertising.children);
        if (data.renew) {
            await documentContent("mail-data", data.mail_sha256);
            const label = document.createElement("label");
            permission = document.createElement("input");
            permission.type = "checkbox";
            const link = document.createElement("a");
            link.href = "/consent/mail-data/";
            link.target = "_blank";
            link.rel = "noopener";
            link.textContent = "согласие на обработку email для рассылки";
            label.append(permission, " Даю ", link, ".");
            terms.append(label);
            permission.onchange = () => { button.disabled = !permission.checked; };
        }
        terms.hidden = false;
        statusText.textContent = data.status === "unsubscribed" ? "Вы отписались. Хотите подписаться снова?" : "";
        button.textContent = "Согласен получать рекламу";
    } else if (action === "unsubscribe" && data.status === "active") {
        statusText.textContent = "Отписаться от писем Fiontech?";
        button.textContent = "Отписаться";
    } else return show(invalid);
    button.hidden = false;
    button.disabled = !!permission;
    button.onclick = async () => {
        button.disabled = true;
        try {
            const result = await request(action, {
                version: data.version,
                mail_version: permission?.checked ? data.mail_version : undefined,
            });
            if (!result.accepted) return await check();
            if (action === "confirm") show("Вы подписались на рассылку", true);
            else show("Вы отписались от рассылки");
        } catch {
            show(unavailable);
        }
    };
}

check().catch(() => show(unavailable));
window.addEventListener("pageshow", event => {
    if (event.persisted) check().catch(() => show(unavailable));
});
