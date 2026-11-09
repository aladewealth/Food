interface Food {
  id: string;
  image: string;
  name: string;
  category: string;
  description: string;
  nutrients: string[];
  examples: string[];
}

const $ = <T extends HTMLElement>(sel: string) => document.querySelector(sel) as T;
const grid = $<HTMLElement>("#grid");
const chips = $<HTMLElement>("#categories");
const search = $<HTMLInputElement>("#search");
const count = $<HTMLElement>("#count");
const detail = $<HTMLDialogElement>("#detail");

let category = "All";
let timer: number | undefined;

const accent = (cat: string): string => `var(--${cat.split(" ")[0]})`;

const esc = (s: string): string =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

async function api<T>(path: string): Promise<T> {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`${res.status} ${path}`);
  return res.json() as Promise<T>;
}

async function loadCategories(): Promise<void> {
  const cats = await api<string[]>("/api/categories");
  chips.innerHTML = ["All", ...cats]
    .map((c) => `<button class="chip${c === category ? " active" : ""}" data-cat="${esc(c)}">${esc(c)}</button>`)
    .join("");
}

async function loadFoods(): Promise<void> {
  const params = new URLSearchParams({ category, q: search.value.trim() });
  const foods = await api<Food[]>(`/api/foods?${params}`);
  count.textContent = `${foods.length} food${foods.length === 1 ? "" : "s"}`;
  grid.innerHTML = foods.length
    ? foods.map(card).join("")
    : `<p class="empty">Nothing matches that yet.</p>`;
}

function card(f: Food): string {
  return `<article class="card" data-id="${f.id}" style="--accent:${accent(f.category)}">
    <img class="thumb" src="${esc(f.image)}" alt="${esc(f.name)}" loading="lazy" />
    <span class="tag">${esc(f.category)}</span>
    <h2>${esc(f.name)}</h2>
    <p>${esc(f.description)}</p>
    <div class="pills">${f.nutrients.map((n) => `<span class="pill">${esc(n)}</span>`).join("")}</div>
  </article>`;
}

async function openDetail(id: string): Promise<void> {
  const f = await api<Food>(`/api/foods/${encodeURIComponent(id)}`);
  detail.innerHTML = `
    <img class="hero-img" src="${esc(f.image)}" alt="${esc(f.name)}" />
    <span class="tag" style="--accent:${accent(f.category)};color:var(--accent)">${esc(f.category)}</span>
    <h2 style="font-size:32px;margin-top:6px">${esc(f.name)}</h2>
    <p style="color:var(--muted)">${esc(f.description)}</p>
    <h3>Key nutrients</h3>
    <div class="pills">${f.nutrients.map((n) => `<span class="pill">${esc(n)}</span>`).join("")}</div>
    <h3>Try it as</h3>
    <div class="pills">${f.examples.map((e) => `<span class="pill">${esc(e)}</span>`).join("")}</div>
    <button id="close">Close</button>`;
  detail.showModal();
  $<HTMLButtonElement>("#close").onclick = () => detail.close();
}

chips.addEventListener("click", (e) => {
  const btn = (e.target as HTMLElement).closest<HTMLButtonElement>(".chip");
  if (!btn) return;
  category = btn.dataset.cat ?? "All";
  chips.querySelectorAll(".chip").forEach((c) => c.classList.toggle("active", c === btn));
  void loadFoods();
});

search.addEventListener("input", () => {
  window.clearTimeout(timer);
  timer = window.setTimeout(() => void loadFoods(), 150);
});

grid.addEventListener("click", (e) => {
  const el = (e.target as HTMLElement).closest<HTMLElement>(".card");
  if (el?.dataset.id) void openDetail(el.dataset.id);
});

detail.addEventListener("click", (e) => {
  if (e.target === detail) detail.close();
});

void loadCategories().then(loadFoods);
