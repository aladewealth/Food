# Food Types

The encyclopedia of food: a Rust (Axum) API + HTML/CSS + TypeScript frontend covering 195 foods across 12 categories, from grains and tubers to herbs, sweeteners and beverages.

## Stack
- `data/foods.json` – the whole dataset: one file, one entry per food. Add a food by appending an object; no code changes.
- `src/main.rs` – Axum server. Loads the dataset at startup, serves the JSON API and the `static/` folder.
- `frontend/src/app.ts` – TypeScript UI, compiled to `static/app.js`.
- `static/index.html`, `static/styles.css` – markup and dark minimal styling.

## API
- `GET /api/categories` – all categories
- `GET /api/foods` – all foods
- `GET /api/foods?category=Tubers&q=yam` – filter by category and/or search across name, aliases, origin, description, dishes and nutrients
- `GET /api/foods?page=2&page_size=50` – paginate
- `GET /api/foods/:id` – one food (404 if missing)

## Food entry
```json
{ "id": "zobo", "name": "Zobo", "aliases": ["hibiscus tea"], "category": "Beverages",
  "description": "...", "nutrients": ["Vitamin C"], "examples": ["Chilled zobo"],
  "origin": "West Africa", "image": null }
```
`image` is `null` unless a photo exists at `static/images/<id>.jpg`; the UI shows a letter tile instead.

## Run
```bash
# 1. build the frontend (needs Node)
cd frontend && npm install && npm run build && cd ..

# 2. run the server (needs Rust)
cargo run --release
# open http://localhost:3000   (set ADDR=127.0.0.1:8080 to change)
```

## Images
Photos live in `static/images/<id>.jpg` (640px, from Wikimedia Commons). Credits and licences are in `CREDITS.md`.

## Roadmap
Move data to SQLite (sqlx) for per-record editing, add a POST endpoint for admin edits, then per-category pages and cross-linked "used in" dishes.
