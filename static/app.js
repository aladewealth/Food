"use strict";
const $ = (sel) => document.querySelector(sel);
const grid = $("#grid");
const tabs = $("#categories");
const search = $("#search");
const count = $("#count");
const detail = $("#detail");
let category = "All";
let timer;
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const items = (xs) => `<ul class="list">${xs.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;
async function api(path) {
    const res = await fetch(path);
    if (!res.ok)
        throw new Error(`${res.status} ${path}`);
    return res.json();
}
async function loadCategories() {
    const cats = await api("/api/categories");
    tabs.innerHTML = ["All", ...cats]
        .map((c) => `<button class="tab${c === category ? " active" : ""}" data-cat="${esc(c)}">${esc(c)}</button>`)
        .join("");
}
async function loadFoods() {
    const params = new URLSearchParams({ category, q: search.value.trim() });
    const foods = await api(`/api/foods?${params}`);
    count.textContent = `${foods.length} ${foods.length === 1 ? "food" : "foods"}`;
    grid.innerHTML = foods.length ? foods.map(card).join("") : `<p class="empty">No foods match “${esc(search.value)}”.</p>`;
}
function card(f) {
    return `<button class="card" data-id="${esc(f.id)}">
    <span class="ph">${f.image ? `<img src="${esc(f.image)}" alt="" loading="lazy" />` : `<span class="ph-fallback">${esc(f.name.charAt(0))}</span>`}</span>
    <span class="name">${esc(f.name)}</span>
    <span class="meta">${esc(f.category)}</span>
  </button>`;
}
async function openDetail(id) {
    const f = await api(`/api/foods/${encodeURIComponent(id)}`);
    detail.innerHTML = `
    <button class="close" aria-label="Close">×</button>
    ${f.image ? `<img class="d-img" src="${esc(f.image)}" alt="${esc(f.name)}" />` : ""}
    <div class="d-body">
      <span class="d-cat">${esc(f.category)}${f.origin ? ` · ${esc(f.origin)}` : ""}</span>
      <h2 id="detail-title">${esc(f.name)}</h2>
      <p>${esc(f.description)}</p>
      <h3>Key nutrients</h3>${items(f.nutrients)}
      <h3>Found in</h3>${items(f.examples)}
    </div>`;
    detail.showModal();
}
tabs.addEventListener("click", (e) => {
    const btn = e.target.closest(".tab");
    if (!btn)
        return;
    category = btn.dataset.cat ?? "All";
    tabs.querySelectorAll(".tab").forEach((t) => t.classList.toggle("active", t === btn));
    void loadFoods();
});
search.addEventListener("input", () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => void loadFoods(), 150);
});
grid.addEventListener("click", (e) => {
    const el = e.target.closest(".card");
    if (el?.dataset.id)
        void openDetail(el.dataset.id);
});
detail.addEventListener("click", (e) => {
    const t = e.target;
    if (t === detail || t.closest(".close"))
        detail.close();
});
void loadCategories().then(loadFoods);
