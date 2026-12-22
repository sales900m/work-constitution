"use strict";

/* بوابة الدخول: مقارنة بصمة SHA-256 فقط */
const GATE_HASH = "a72bacd5147d0423b0c55846bd672d409b4c4d3bcbf50fdde1d200525b36303f";
const SESSION_KEY = "work-constitution-unlocked";

async function sha256Hex(text) {
  const data = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function unlock() {
  document.body.classList.remove("locked");
  initReveal();
}

const gateForm = document.getElementById("gate-form");
const gatePass = document.getElementById("gate-pass");
const gateError = document.getElementById("gate-error");

if (sessionStorage.getItem(SESSION_KEY) === "1") {
  unlock();
} else {
  gatePass.focus();
}

gateForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const value = gatePass.value;
  if (!value) return;
  const hash = await sha256Hex(value);
  if (hash === GATE_HASH) {
    sessionStorage.setItem(SESSION_KEY, "1");
    gateError.hidden = true;
    unlock();
  } else {
    gateError.hidden = false;
    const card = document.querySelector(".gate-card");
    card.classList.remove("shake");
    void card.offsetWidth;
    card.classList.add("shake");
    gatePass.select();
  }
});

/* بحث وتصفية البنود */
const searchInput = document.getElementById("clause-search");
const chips = [...document.querySelectorAll(".chip")];
const clauses = [...document.querySelectorAll(".clause")];
const resultCount = document.getElementById("result-count");
const emptyState = document.getElementById("empty-state");
const resetBtn = document.getElementById("reset-filters");
let activeFilter = "الكل";

function normalize(text) {
  return text
    .replace(/[ً-ٰٟ]/g, "")
    .replace(/[إأآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .toLowerCase()
    .trim();
}

function clauseCountText(visible, total) {
  if (visible === total) return "عرض البنود السبعة عشر كاملة";
  if (visible === 0) return "لا بنود مطابقة للبحث أو التصنيف";
  if (visible === 1) return "عرض بند واحد من أصل " + total + " بندًا";
  if (visible === 2) return "عرض بندين من أصل " + total + " بندًا";
  if (visible >= 3 && visible <= 10) return "عرض " + visible + " بنود من أصل " + total + " بندًا";
  return "عرض " + visible + " بندًا من أصل " + total + " بندًا";
}

function setActiveChip(filter) {
  chips.forEach((c) => {
    const isActive = c.dataset.filter === filter;
    c.classList.toggle("active", isActive);
    c.setAttribute("aria-pressed", String(isActive));
  });
}

function applyFilters() {
  const query = normalize(searchInput.value);
  let visible = 0;
  for (const clause of clauses) {
    const cats = (clause.dataset.cat || "").split(" ");
    const catOk = activeFilter === "الكل" || cats.includes(activeFilter);
    const textOk = !query || normalize(clause.textContent).includes(query);
    const show = catOk && textOk;
    clause.hidden = !show;
    if (show) visible += 1;
  }
  resultCount.textContent = clauseCountText(visible, clauses.length);
  emptyState.hidden = visible !== 0;
}

searchInput.addEventListener("input", applyFilters);

for (const chip of chips) {
  chip.addEventListener("click", () => {
    activeFilter = chip.dataset.filter;
    setActiveChip(activeFilter);
    applyFilters();
  });
}

resetBtn.addEventListener("click", () => {
  searchInput.value = "";
  activeFilter = "الكل";
  setActiveChip(activeFilter);
  applyFilters();
  searchInput.focus();
});

setActiveChip(activeFilter);
applyFilters();

/* ظهور تدريجي عند التمرير */
let revealInitialized = false;
function initReveal() {
  if (revealInitialized) return;
  revealInitialized = true;
  const targets = document.querySelectorAll(
    ".pre-card, .gate-step, .clause, .ref-card, .sub-card, .ops-card, .drive-card"
  );
  if (!("IntersectionObserver" in window)) return;
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          observer.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.08 }
  );
  targets.forEach((el) => {
    el.classList.add("reveal");
    observer.observe(el);
  });
}

if (!document.body.classList.contains("locked")) {
  initReveal();
}
