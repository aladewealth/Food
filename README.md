# Food Types

A minimal food-groups atlas: Rust (Axum) API + HTML/CSS + TypeScript frontend.

## Stack
- `src/main.rs` – Axum server. Serves the JSON API and the `static/` folder.
- `frontend/src/app.ts` – TypeScript UI, compiled to `static/app.js`.
- `static/index.html`, `static/styles.css` – markup and dark minimal styling.

## API
- `GET /api/categories` – all categories
- `GET /api/foods?category=Tubers&q=yam` – filter by category and/or search (name, description, dishes, nutrients)
- `GET /api/foods/:id` – one food (404 if missing)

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

## Extend
Add a food by appending a `Food { ... }` entry to `FOODS` in `src/main.rs`.
New categories appear automatically; give them a colour in `styles.css` as `--<FirstWord>: #hex;`.
For a new food, add `static/images/<id>.jpg` and set `image` in its entry.
Next steps: move data to SQLite (sqlx), add a POST endpoint for admin edits.
