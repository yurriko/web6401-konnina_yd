"use strict";

const SNACKS_API_URL = "http://localhost:8000/api/snacks";
const UPDATE_INTERVAL_MS = 5 * 60 * 1000;
const tableBody = document.getElementById("snacks-body");
const dataStatus = document.getElementById("snacks-status");
const refreshButton = document.getElementById("refresh-snacks");
let loading = false;

function addCell(row, value, alignment) {
  const cell = document.createElement("td");
  cell.className = alignment;
  cell.textContent = String(value);
  row.appendChild(cell);
  return cell;
}

function renderSnacks(snacks) {
  tableBody.replaceChildren();
  for (const snack of snacks) {
    const row = document.createElement("tr");
    const nameCell = addCell(row, snack.name, "left");
    if (snack.url === "olivier.html") {
      nameCell.textContent = "";
      const link = document.createElement("a");
      link.href = "olivier.html";
      link.textContent = snack.name;
      nameCell.appendChild(link);
    }
    addCell(row, snack.ingredients, "left");
    addCell(row, snack.minutes, "right");
    addCell(row, snack.portions, "center");
    tableBody.appendChild(row);
  }
}

async function loadSnacks() {
  if (loading) return;
  loading = true;
  refreshButton.disabled = true;
  dataStatus.textContent = "Обновляем список закусок…";
  dataStatus.className = "data-status";

  try {
    const response = await fetch(SNACKS_API_URL, { cache: "no-store" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const result = await response.json();
    // mock-json-server возвращает объект вида { data: [...] }.
    if (!Array.isArray(result.data)) throw new Error("Некорректный формат ответа сервера");
    renderSnacks(result.data);
    dataStatus.textContent = `Загружено ${result.data.length} блюд. Обновлено: ${new Date().toLocaleTimeString("ru-RU")}.`;
    dataStatus.classList.add("data-status--success");
  } catch (error) {
    console.error("Ошибка GET:", error);
    dataStatus.textContent = "Не удалось загрузить закуски. Проверь mock-сервер и нажми «Обновить сейчас».";
    dataStatus.classList.add("data-status--error");
    if (!tableBody.children.length || tableBody.querySelector('td[colspan="4"]')) {
      tableBody.innerHTML = '<tr><td colspan="4">Данные временно недоступны</td></tr>';
    }
  } finally {
    loading = false;
    refreshButton.disabled = false;
  }
}

refreshButton.addEventListener("click", loadSnacks);
loadSnacks();
setInterval(loadSnacks, UPDATE_INTERVAL_MS);
