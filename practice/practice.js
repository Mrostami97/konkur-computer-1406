"use strict";

const $ = selector => document.querySelector(selector);
const subjects = Array.from(document.querySelectorAll(".subject"));
const storageKey = "kunkurcomputer.practice.1277.v1";
const years = ["1405", "1404"];
const states = ["بدون علامت", "حل شد", "مرور"];
const fa = n => Number(n).toLocaleString("fa-IR", { useGrouping: false });
const papers = { 1405: {}, 1404: {} };
let current = years[0];

function noStorage() {
  $(".storage").textContent = "ذخیره در این مرورگر در دسترس نیست. پیش از خروج، فایل CSV را بگیر.";
}
try {
  const saved = JSON.parse(localStorage.getItem(storageKey) || "{}");
  for (const year of years) {
    for (const [q, state] of Object.entries(saved?.[year] || {})) {
      if (/^\d+$/.test(q) && (state === 1 || state === 2)) papers[year][q] = state;
    }
  }
} catch { noStorage(); }

const entries = [];
for (const section of subjects) {
  const subject = section.querySelector("h2").textContent;
  const container = document.createElement("div");
  container.className = "numbers";
  for (let q = Number(section.dataset.first); q <= Number(section.dataset.last); q++) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = fa(q);
    button.addEventListener("click", () => {
      const paper = papers[current];
      const next = ((paper[q] || 0) + 1) % states.length;
      if (next) paper[q] = next;
      else delete paper[q];
      try { localStorage.setItem(storageKey, JSON.stringify(papers)); }
      catch { noStorage(); }
      update();
      if (button.hidden) {
        const following = entries.find(item => !item.button.hidden && item.q > q);
        (following?.button || entries.find(item => !item.button.hidden)?.button || $("#review")).focus();
      }
    });
    container.append(button);
    entries.push({ q, subject, button });
  }
  section.append(container);
}

function update() {
  const paper = papers[current];
  const review = $("#review").checked;
  const counts = [0, 0, 0];
  for (const { q, button, subject } of entries) {
    const state = paper[q] || 0;
    counts[state]++;
    button.dataset.state = state;
    button.hidden = review && state !== 2;
    button.setAttribute("aria-label", subject + "، سؤال " + fa(q) + " سال " + fa(current) + "، " + states[state]);
  }
  for (const section of subjects) {
    section.hidden = !section.querySelector(".numbers button:not([hidden])");
    for (const a of section.querySelectorAll("[data-year]")) a.classList.toggle("chosen", a.dataset.year === current);
  }
  $("#empty").hidden = !review || counts[2] > 0;
  $("#empty").textContent = "برای این سال سؤالی در فهرست مرور نمانده است. برای دیدن همهٔ سؤال‌ها، تیک «فقط مرورها» را بردار.";
  for (const button of document.querySelectorAll("[data-paper]")) {
    button.setAttribute("aria-pressed", String(current === button.dataset.paper));
  }
  $(".stats").textContent = "سال " + fa(current) + "   ·   " + fa(counts[1]) + " حل شد   ·   " + fa(counts[2]) + " مرور   ·   " + fa(counts[0]) + " بدون علامت";
  $(".meter i:first-child").style.width = counts[1] / entries.length * 100 + "%";
  $(".meter i:last-child").style.width = counts[2] / entries.length * 100 + "%";
}

for (const button of document.querySelectorAll("[data-paper]")) {
  button.addEventListener("click", () => { current = button.dataset.paper; update(); });
}
$("#review").addEventListener("change", update);
$("#print").addEventListener("click", () => window.print());
$("#export").addEventListener("click", () => {
  const rows = [["سال", "درس", "شماره سؤال", "وضعیت"]];
  for (const year of years) {
    for (const { q, subject } of entries) rows.push([year, subject, q, states[papers[year][q] || 0]]);
  }
  const csv = rows.map(row => row.map(cell => '"' + String(cell).replaceAll('"', '""') + '"').join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "practice-1277-1404-1405.csv";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
});

update();
$(".controls").hidden = false;
$(".progress").hidden = false;
