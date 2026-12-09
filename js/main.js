"use strict";

// DOM: змінюємо стиль усіх інформаційних блоків.
document.querySelectorAll(".feature-card").forEach((card) => {
    card.style.backgroundColor = "#EAF8F1";
});

const main = document.querySelector("main");
if (main) {
    const hint = document.createElement("p");
    hint.className = "keyboard-hint";
    hint.textContent = "Клавіші ↑ та ↓ змінюють розмір тексту поза полями форми.";
    main.append(hint);
}

const dateElement = document.querySelector("#current-date");
if (dateElement) {
    const now = new Date();
    dateElement.dateTime = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    dateElement.textContent = now.toLocaleDateString("uk-UA");
}

const moreButton = document.querySelector("#more-toggle");
const moreContent = document.querySelector("#more-content");
if (moreButton && moreContent) {
    moreButton.hidden = false;
    moreContent.hidden = true;
    moreButton.addEventListener("click", () => {
        moreContent.hidden = !moreContent.hidden;
        moreButton.setAttribute("aria-expanded", String(!moreContent.hidden));
        moreButton.textContent = moreContent.hidden ? "Показати більше" : "Показати менше";
    });
}

const themeButton = document.querySelector("#theme-toggle");
if (themeButton) {
    themeButton.hidden = false;
    themeButton.addEventListener("click", () => {
        const active = document.body.classList.toggle("alternate-background");
        themeButton.setAttribute("aria-pressed", String(active));
        themeButton.textContent = active ? "Повернути фон" : "Змінити фон";
    });
}

document.querySelectorAll("nav a").forEach((link) => {
    link.addEventListener("mouseenter", () => link.classList.add("menu-hover"));
    link.addEventListener("mouseleave", () => link.classList.remove("menu-hover"));
});

let fontSize = parseFloat(getComputedStyle(document.documentElement).fontSize);
document.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
    if (event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return;
    if (event.target.closest("input, select, textarea, button, [contenteditable]")) return;
    event.preventDefault();
    fontSize = Math.min(24, Math.max(14, fontSize + (event.key === "ArrowUp" ? 1 : -1)));
    document.documentElement.style.fontSize = `${fontSize}px`;
});

const form = document.querySelector("#expense-form");
if (form) {
    // Якщо JS недоступний, зберігається стандартна HTML5-перевірка.
    form.noValidate = true;
    const names = ["description", "amount", "date", "category", "payer"];
    const status = document.querySelector("#form-status");
    const result = document.querySelector("#form-result");

    function showError(name, message) {
        const field = form.elements.namedItem(name);
        const error = document.querySelector(`#${name}-error`);
        field.classList.toggle("is-invalid", Boolean(message));
        field.setAttribute("aria-invalid", String(Boolean(message)));
        error.textContent = message;
        error.classList.toggle("is-visible", Boolean(message));
    }

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        const data = Object.fromEntries(names.map((name) => [name, form.elements.namedItem(name).value.trim()]));
        const errors = {};
        if (Array.from(data.description).length < 3) errors.description = "Опис має містити щонайменше 3 символи.";
        if (!/^\d+(?:\.\d{1,2})?$/.test(data.amount) || !Number.isFinite(Number(data.amount)) || Number(data.amount) < 0.01) {
            errors.amount = "Введіть додатну суму від 0,01 грн, не більше двох знаків після коми.";
        }
        if (!/^\d{4}-\d{2}-\d{2}$/.test(data.date) || !form.elements.namedItem("date").validity.valid) errors.date = "Виберіть коректну дату витрати.";
        if (!["food", "housing", "transport", "other"].includes(data.category)) errors.category = "Виберіть категорію.";
        if (!["anastasiia", "oleksandra", "karyna"].includes(data.payer)) errors.payer = "Виберіть учасницю.";

        names.forEach((name) => showError(name, errors[name] || ""));
        result.replaceChildren();
        result.hidden = true;
        if (Object.keys(errors).length) {
            status.className = "status-error";
            status.textContent = "Перевірте позначені поля.";
            form.elements.namedItem(Object.keys(errors)[0]).focus();
            return;
        }

        const categoryText = form.elements.namedItem("category").selectedOptions[0].textContent;
        const payerText = form.elements.namedItem("payer").selectedOptions[0].textContent;
        const rows = [
            ["Опис", data.description],
            ["Сума", `${Number(data.amount).toFixed(2)} грн`],
            ["Дата", data.date.split("-").reverse().join(".")],
            ["Категорія", categoryText],
            ["Сплатила", payerText]
        ];
        rows.forEach(([label, value]) => {
            const paragraph = document.createElement("p");
            paragraph.textContent = `${label}: ${value}`;
            result.append(paragraph);
        });
        result.hidden = false;
        form.reset();
        status.className = "status-success";
        status.textContent = "Форма успішно надіслана!";
    });
}
