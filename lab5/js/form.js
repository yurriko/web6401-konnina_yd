"use strict";

// Адрес учебного сервера из задания (ajoelp/mock-json-server)
const API_URL = "http://localhost:8000/api/registration";

class GuestRegistration {
  constructor(name, email, count, plan, wishes, consent) {
    this.name = name;
    this.email = email;
    this.count = count;
    this.plan = plan;
    this.wishes = wishes;
    this.consent = consent;
  }

  print() {
    console.log(
      "===== Новогодняя анкета гостя =====\n" +
      `Имя: ${this.name}\n` +
      `Почта: ${this.email}\n` +
      `Гостей: ${this.count}\n` +
      `Развлечение: ${this.plan}\n` +
      `Пожелания: ${this.wishes || "нет"}\n` +
      `Согласие: ${this.consent ? "да" : "нет"}\n` +
      "=================================="
    );
  }
}

const form = document.getElementById("guest-form");
const status = document.getElementById("form-status");
const button = form.querySelector('button[type="submit"]');

// Подсказка появляется при вводе и потере фокуса
const rules = {
  name: (element) => element.value.trim().length >= 2 ? "" : "Укажи имя (минимум 2 символа)",
  email: (element) => element.validity.valid && element.value.trim() ? "" : "Введи корректный email",
  count: (element) => element.value && element.validity.valid && Number.isInteger(Number(element.value)) ? "" : "Укажи число гостей от 1 до 50",
  plan: (element) => element.value ? "" : "Выбери развлечение",
  wishes: (element) => element.validity.valid ? "" : "Максимум 500 символов",
  consent: (element) => element.checked ? "" : "Необходимо согласие на обработку данных"
};

const fields = ["name", "email", "count", "plan", "wishes", "consent"];

function checkField(name) {
  const element = form.elements.namedItem(name);
  const hint = document.getElementById(`${element.id}-hint`);
  const error = rules[name](element);
  hint.textContent = error || (name === "wishes" ? "" : "Верно");
  hint.classList.toggle("field-hint--error", Boolean(error));
  hint.classList.toggle("field-hint--success", !error && name !== "wishes");
  element.setAttribute("aria-invalid", String(Boolean(error)));
  return !error;
}

for (const name of fields) {
  const element = form.elements.namedItem(name);
  const eventName = name === "consent" || name === "plan" ? "change" : "input";
  element.addEventListener(eventName, () => checkField(name));
  element.addEventListener("blur", () => checkField(name));
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  status.textContent = "";
  status.className = "form-status";

  // Проверяем все поля перед отправкой, даже если пользователь их не трогал.
  const valid = fields.map(checkField).every(Boolean);
  if (!valid) {
    status.textContent = "Исправь ошибки в форме перед отправкой.";
    status.classList.add("form-status--error");
    const firstInvalid = fields.find((name) => form.elements.namedItem(name).getAttribute("aria-invalid") === "true");
    if (firstInvalid) form.elements.namedItem(firstInvalid).focus();
    return;
  }

  const booking = new GuestRegistration(
    form.elements.namedItem("name").value.trim(),
    form.elements.namedItem("email").value.trim(),
    Number(form.elements.namedItem("count").value),
    form.elements.namedItem("plan").value,
    form.elements.namedItem("wishes").value.trim(),
    form.elements.namedItem("consent").checked
  );
  booking.print();

  button.disabled = true;
  status.textContent = "Отправляем анкету…";

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(booking)
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    // Сервер возвращает заранее заданный JSON, а не сохраняет заявку.
    status.textContent = "POST-запрос выполнен. Mock-сервер вернул успешный ответ.";
    status.classList.add("form-status--success");
    form.reset();
    for (const name of fields) {
      const element = form.elements.namedItem(name);
      element.removeAttribute("aria-invalid");
      const hint = document.getElementById(`${element.id}-hint`);
      hint.textContent = "";
      hint.className = "field-hint";
    }
  } catch (error) {
    console.error("Ошибка POST:", error);
    status.textContent = "Не удалось отправить анкету. Проверь, что mock-сервер запущен, и попробуй снова.";
    status.classList.add("form-status--error");
  } finally {
    button.disabled = false;
  }
});
