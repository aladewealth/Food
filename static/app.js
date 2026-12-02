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
    const [cats, all] = await Promise.all([
        api("/api/categories"),
        api("/api/foods?category=&q=&page_size=500"),
    ]);
    const counts = new Map();
    for (const f of all)
        counts.set(f.category, (counts.get(f.category) ?? 0) + 1);
    const total = all.length;
    tabs.innerHTML = ["All", ...cats]
        .map((c) => {
        const n = c === "All" ? total : (counts.get(c) ?? 0);
        return `<button class="tab${c === category ? " active" : ""}" data-cat="${esc(c)}">${esc(c)}<small>${n}</small></button>`;
    })
        .join("");
}
async function loadFoods() {
    const params = new URLSearchParams({ category, q: search.value.trim() });
    const foods = await api(`/api/foods?${params}`);
    count.textContent = `${foods.length} ${foods.length === 1 ? "food" : "foods"}`;
    grid.innerHTML = foods.length ? foods.map(card).join("") : `<p class="empty">No foods match “${esc(search.value)}”.</p>`;
}
function card(f) {
    const slug = f.category.toLowerCase().replace(/[^a-z]+/g, "-").replace(/^-|-$/g, "");
    return `<button class="card" data-id="${esc(f.id)}">
    <span class="ph">${f.image ? `<img src="${esc(f.image)}" alt="" loading="lazy" />` : `<span class="ph-fallback tile-${slug}">${esc(f.name.charAt(0))}</span>`}</span>
    <span class="name">${esc(f.name)}</span>
    <span class="meta">${esc(f.origin ? `${f.category} · ${f.origin}` : f.category)}</span>
  </button>`;
}
async function openDetail(id) {
    const f = await api(`/api/foods/${encodeURIComponent(id)}`);
    const slug = f.category.toLowerCase().replace(/[^a-z]+/g, "-").replace(/^-|-$/g, "");
    detail.innerHTML = `
    <button class="close" aria-label="Close">×</button>
    ${f.image
        ? `<img class="d-img" src="${esc(f.image)}" alt="${esc(f.name)}" />`
        : `<div class="d-img ph-fallback tile-${slug}" style="font-size:88px">${esc(f.name.charAt(0))}</div>`}
    <div class="d-body">
      <span class="d-cat">${esc(f.category)}</span>
      <h2 id="detail-title">${esc(f.name)}</h2>
      ${f.origin ? `<p class="d-origin">${esc(f.origin)}</p>` : ""}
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
