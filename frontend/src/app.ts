interface Food {
  id: string;
  image: string | null;
  name: string;
  category: string;
  description: string;
  origin: string;
  nutrients: string[];
  examples: string[];
}

const $ = <T extends HTMLElement>(sel: string) => document.querySelector(sel) as T;
const grid = $<HTMLElement>("#grid");
const tabs = $<HTMLElement>("#categories");
const search = $<HTMLInputElement>("#search");
const count = $<HTMLElement>("#count");
const detail = $<HTMLDialogElement>("#detail");

let category = "All";
let timer: number | undefined;

const esc = (s: string): string =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const items = (xs: string[]): string => `<ul class="list">${xs.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;

async function api<T>(path: string): Promise<T> {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`${res.status} ${path}`);
  return res.json() as Promise<T>;
}

async function loadCategories(): Promise<void> {
  const cats = await api<string[]>("/api/categories");
  tabs.innerHTML = ["All", ...cats]
    .map((c) => `<button class="tab${c === category ? " active" : ""}" data-cat="${esc(c)}">${esc(c)}</button>`)
    .join("");
}

async function loadFoods(): Promise<void> {
  const params = new URLSearchParams({ category, q: search.value.trim() });
  const foods = await api<Food[]>(`/api/foods?${params}`);
  count.textContent = `${foods.length} ${foods.length === 1 ? "food" : "foods"}`;
  grid.innerHTML = foods.length ? foods.map(card).join("") : `<p class="empty">No foods match “${esc(search.value)}”.</p>`;
}

function card(f: Food): string {
  return `<button class="card" data-id="${esc(f.id)}">
    <span class="ph">${f.image ? `<img src="${esc(f.image)}" alt="" loading="lazy" />` : `<span class="ph-fallback">${esc(f.name.charAt(0))}</span>`}</span>
    <span class="name">${esc(f.name)}</span>
    <span class="meta">${esc(f.category)}</span>
  </button>`;
}

async function openDetail(id: string): Promise<void> {
  const f = await api<Food>(`/api/foods/${encodeURIComponent(id)}`);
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
  const btn = (e.target as HTMLElement).closest<HTMLButtonElement>(".tab");
  if (!btn) return;
  category = btn.dataset.cat ?? "All";
  tabs.querySelectorAll(".tab").forEach((t) => t.classList.toggle("active", t === btn));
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
  const t = e.target as HTMLElement;
  if (t === detail || t.closest(".close")) detail.close();
});

void loadCategories().then(loadFoods);
