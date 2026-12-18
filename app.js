const tools = {
  post: {kicker:"КОНТЕНТ-МАСТЕР", title:"Создать пост", desc:"Подготовьте публикацию, которая расскажет о вашей услуге и поможет получить запись.", prompt:"Напиши готовый пост для соцсетей beauty-мастера."},
  story: {kicker:"ИДЕИ ДЛЯ STORIES", title:"Создать идею для сторис", desc:"Получите короткий сценарий серии сторис, который вовлекает аудиторию.", prompt:"Создай серию из 3–5 сторис для beauty-мастера с текстом каждого кадра и призывом к действию."},
  promo: {kicker:"ПРОДВИЖЕНИЕ", title:"Придумать акцию", desc:"Сформулируйте привлекательное предложение без необоснованных обещаний.", prompt:"Придумай честную и привлекательную акцию для beauty-услуги."},
  calendar: {kicker:"ПЛАНИРОВАНИЕ", title:"Контент-план на неделю", desc:"Сбалансируйте полезный, продающий и личный контент.", prompt:"Составь практичный контент-план на 7 дней для beauty-мастера."},
  reply: {kicker:"ОБЩЕНИЕ С КЛИЕНТАМИ", title:"Ответить клиенту", desc:"Подготовьте вежливый, заботливый и профессиональный ответ.", prompt:"Составь тактичный ответ клиенту beauty-мастера."}
};
let activeTool = "post";
let lastResult = "";
const $ = id => document.getElementById(id);
const form = $("generator-form");
const resultCard = $("result-card");
const historyKey = "bizpilot_history_v1";

document.querySelectorAll(".nav-item").forEach(btn => btn.addEventListener("click", () => {
  activeTool = btn.dataset.tool;
  document.querySelectorAll(".nav-item").forEach(x => x.classList.toggle("active", x === btn));
  $("tool-kicker").textContent = tools[activeTool].kicker;
  $("tool-title").textContent = tools[activeTool].title;
  $("tool-description").textContent = tools[activeTool].desc;
  resultCard.hidden = true;
}));

function getPayload() {
  return {
    tool: activeTool,
    business: $("business").value.trim(),
    service: $("service").value.trim(),
    audience: $("audience").value,
    goal: $("goal").value,
    tone: $("tone").value,
    platform: $("platform").value,
    details: $("details").value.trim()
  };
}
function fallback(payload) {
  const who = payload.business || "Ваш мастер";
  const service = payload.service || "beauty-услуга";
  const details = payload.details ? "\n\nВажные детали: " + payload.details : "";
  const end = "\n\nЧтобы записаться, напишите в личные сообщения.\n" + who;
  const templates = {
    post: `✨ Красота начинается с заботы о себе!\n\nПриглашаю вас на ${service.toLowerCase()}. Для меня важно, чтобы вы чувствовали себя комфортно, а результат радовал каждый день.\n\nКому подойдёт: ${payload.audience.toLowerCase()}.\n${details}${end}`,
    story: `СЦЕНАРИЙ ИЗ 4 СТОРИС\n\n1. Вопрос: «Когда вы в последний раз устраивали время для себя?»\n2. Покажите процесс или рабочее место.\n3. Расскажите об услуге: ${service}.\n4. Призыв: «Напишите мне, чтобы подобрать время».\n${details}`,
    promo: `ИДЕЯ ПРЕДЛОЖЕНИЯ\n\nПредложите бонус к записи на ${service.toLowerCase()} в выбранные вами даты. Например, небольшой уходовый комплимент или дополнительную услугу.\n\nВажно: заранее укажите срок действия, ограничения и реальную выгоду.\n${details}${end}`,
    calendar: `КОНТЕНТ-ПЛАН НА 7 ДНЕЙ\n\nПн — знакомство с мастером и подходом.\nВт — полезный совет по уходу.\nСр — результат работы с разрешения клиента.\nЧт — ответ на частый вопрос.\nПт — рассказ об услуге ${service.toLowerCase()}.\nСб — отзыв клиента с его согласия.\nВс — расписание и свободные окна.\n\nЦель: ${payload.goal}.`,
    reply: `Здравствуйте! Спасибо, что написали и интересуетесь услугой «${service}» ❤️\n\nБуду рада ответить на ваши вопросы и помочь подобрать удобное время. Подскажите, пожалуйста, что для вас сейчас самое важное при выборе процедуры?\n\nС заботой, ${who}.`
  };
  return templates[payload.tool] || templates.post;
}
function showToast(message) {
  const toast = $("toast"); toast.textContent = message; toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2300);
}
function getHistory() { try { return JSON.parse(localStorage.getItem(historyKey) || "[]"); } catch { return []; } }
function saveHistory(text, payload) {
  const items = [{text, title:tools[payload.tool].title, date:new Date().toLocaleString("ru-RU")}, ...getHistory()].slice(0,8);
  localStorage.setItem(historyKey, JSON.stringify(items)); renderHistory();
}
function renderHistory() {
  const items = getHistory(); $("history-section").hidden = !items.length;
  $("history-list").innerHTML = "";
  items.forEach((item, index) => {
    const row = document.createElement("div"); row.className = "history-item";
    const label = document.createElement("span"); label.textContent = `${item.title} · ${item.date}`;
    const open = document.createElement("button"); open.textContent = "Открыть"; open.type = "button";
    open.addEventListener("click", () => displayResult(item.text, item.title));
    row.append(label, open); $("history-list").append(row);
  });
}
function displayResult(text, title) {
  lastResult = text; $("result-title").textContent = title || "Готовый материал";
  $("result-text").textContent = text; resultCard.hidden = false;
  resultCard.scrollIntoView({behavior:"smooth", block:"nearest"});
}
async function generate() {
  const payload = getPayload();
  if (!payload.service) { showToast("Укажите услугу, которую вы предлагаете."); $("service").focus(); return; }
  const button = $("generate-btn"); button.disabled = true; button.textContent = "Создаём материал…";
  try {
    const response = await fetch("/api/generate", {
      method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(payload)
    });
    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.error || `Ошибка сервера (${response.status})`);
    }
    const data = await response.json();
    if (!data.text) throw new Error("Сервис не вернул текст.");
    displayResult(data.text, tools[activeTool].title); saveHistory(data.text, payload);
    showToast(data.mode === "demo" ? "Демо-режим: подключите API-ключ для ИИ." : "Материал создан с помощью ИИ.");
  } catch (error) {
    // When the project is opened as a local file or API is not deployed, provide a transparent demo fallback.
    const text = fallback(payload);
    displayResult(text, tools[activeTool].title); saveHistory(text, payload);
    showToast("Показан шаблонный результат. Для ИИ запустите серверную функцию.");
    console.warn("BizPilot API:", error.message);
  } finally {
    button.disabled = false; button.innerHTML = "<span>✦</span> Создать материал";
  }
}
form.addEventListener("submit", e => { e.preventDefault(); generate(); });
$("regenerate-btn").addEventListener("click", generate);
$("copy-btn").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(lastResult); showToast("Текст скопирован."); }
  catch { showToast("Не удалось скопировать. Выделите текст вручную."); }
});
$("clear-history").addEventListener("click", () => { localStorage.removeItem(historyKey); renderHistory(); showToast("История очищена."); });
renderHistory();
