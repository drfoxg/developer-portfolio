"use strict";

const api = "https://blog.sulfurfun.ru/api/v2/subscription/";
const action = document.body.dataset.action;
const heading = document.getElementById("status");
const description = document.getElementById("description");
const terms = document.getElementById("terms");
const error = document.getElementById("error");
const button = document.querySelector("button");
const token = location.hash.slice(1);
let run = 0;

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
    if (!response.ok) throw new Error("Subscription request failed");
    return response.json();
}

function legalLink(anchor, text) {
    const link = document.createElement("a");
    link.href = "/privacy/#" + anchor;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.setAttribute("aria-describedby", "new-tab-note");
    link.textContent = text;
    return link;
}

function show({title, copy = "", details = [], label, submit, success = false}, focus = false) {
    heading.textContent = title;
    heading.classList.toggle("success", success);
    description.textContent = copy;
    description.hidden = !copy;
    terms.replaceChildren(...details);
    terms.hidden = !details.length;
    error.hidden = true;
    button.hidden = !submit;
    button.disabled = false;
    button.textContent = label || "";
    button.onclick = submit || null;
    if (focus) heading.focus();
}

function invalid(focus) {
    const mail = document.createElement("a");
    mail.href = "mailto:fiontech.ru@yandex.ru";
    mail.textContent = "fiontech.ru@yandex.ru";
    show({
        title: "Не удалось проверить ссылку",
        details: action === "unsubscribe"
            ? ["Чтобы отказаться от рассылки, напишите на ", mail, " с адреса подписки."]
            : ["Запросите новое письмо через форму на главной странице или напишите на ", mail, "."],
    }, focus);
}

const subscribed = {title: "Вы подписаны на рассылку Fiontech", success: true};
const unsubscribed = {title: "Вы отписались от рекламных писем Fiontech", success: true};
const alreadyUnsubscribed = {title: "Вы уже отписались от рекламных писем Fiontech"};

async function check(focus = false) {
    const currentRun = ++run;
    if (!/^[a-f0-9]{64}$/.test(token)) return invalid(focus);
    let data;
    try {
        data = await request("status", {action});
    } catch {
        if (currentRun !== run) return;
        return show({
            title: "Не удалось загрузить статус подписки",
            label: "Повторить",
            submit: () => check(true),
        }, focus);
    }
    if (currentRun !== run) return;

    const submit = (endpoint, fields = {}) => async event => {
        if (event.detail > 1 || button.disabled || currentRun !== run) return;
        button.disabled = true;
        button.setAttribute("aria-busy", "true");
        error.hidden = true;
        try {
            const result = await request(endpoint, fields);
            if (currentRun !== run) return;
            if (!result.accepted || endpoint === "renew") return await check(true);
            show(endpoint === "confirm" ? subscribed : result.changed === false ? alreadyUnsubscribed : unsubscribed, true);
        } catch {
            if (currentRun !== run) return;
            error.textContent = "Не удалось выполнить действие. Попробуйте ещё раз.";
            error.hidden = false;
            button.disabled = false;
            button.focus();
        } finally {
            button.removeAttribute("aria-busy");
        }
    };

    if (action === "unsubscribe") {
        if (data.status === "unsubscribed") return show(alreadyUnsubscribed, focus);
        if (!["active", "pending"].includes(data.status)) return invalid(focus);
        return show({
            title: "Отписаться от рекламных писем Fiontech?",
            copy: "Отказ действует для адреса этой рассылки.",
            label: "Отписаться",
            submit: submit("unsubscribe"),
        }, focus);
    }

    if (data.status === "active") return show(subscribed, focus);
    if (data.step === "permission" && data.mail_version === "mail-data-r7") {
        return show({
            title: data.status === "unsubscribed" ? "Вы отписались от рассылки" : "Подтвердите обработку email",
            copy: data.status === "unsubscribed"
                ? "Рекламные письма Fiontech больше не приходят. Вы можете подписаться снова."
                : "Для оформления подписки нужно подтвердить согласие на обработку адреса.",
            details: ["Нажимая кнопку, я разрешаю Fiontech ", legalLink("marketing-data", "обработать мой email"), " для оформления подписки."],
            label: data.status === "unsubscribed" ? "Подписаться снова" : "Разрешить обработку email",
            submit: submit("renew", {mail_version: data.mail_version}),
        }, focus);
    }
    if (data.step === "advertising" && data.version === "advertising-r7") {
        return show({
            title: "Подтвердите подписку",
            copy: "Fiontech будет присылать вам по электронной почте новости об услугах, акциях и рекламные предложения.",
            details: [legalLink("advertising", "Условия получения рекламы")],
            label: "Согласен получать рекламу по электронной почте",
            submit: submit("confirm", {version: data.version, renewal: data.renewal || undefined}),
        }, focus);
    }
    if (["permission", "advertising"].includes(data.step) || data.version) {
        return show({title: "Условия подписки обновляются", copy: "Попробуйте открыть ссылку позднее."}, focus);
    }
    invalid(focus);
}

check();
window.addEventListener("pageshow", event => {
    if (event.persisted) check();
});
