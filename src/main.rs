use axum::{
    extract::{Path, Query},
    http::StatusCode,
    routing::get,
    Json, Router,
};
use serde::{Deserialize, Serialize};
use std::sync::OnceLock;
use tower_http::services::ServeDir;

#[derive(Serialize, Clone, Deserialize)]
struct Food {
    id: String,
    name: String,
    #[serde(default)]
    aliases: Vec<String>,
    category: String,
    description: String,
    nutrients: Vec<String>,
    examples: Vec<String>,
    origin: String,
    #[serde(default)]
    image: Option<String>,
}

#[derive(Deserialize)]
struct FoodQuery {
    category: Option<String>,
    q: Option<String>,
    page: Option<usize>,
    page_size: Option<usize>,
}

fn foods() -> &'static Vec<Food> {
    static FOODS: OnceLock<Vec<Food>> = OnceLock::new();
    FOODS.get_or_init(|| {
        serde_json::from_str(include_str!("../data/foods.json"))
            .expect("data/foods.json must be valid")
    })
}

fn matches(f: &Food, q: &str) -> bool {
    let q = q.to_lowercase();
    q.is_empty()
        || f.name.to_lowercase().contains(&q)
        || f.aliases.iter().any(|a| a.to_lowercase().contains(&q))
        || f.description.to_lowercase().contains(&q)
        || f.origin.to_lowercase().contains(&q)
        || f.examples.iter().any(|e| e.to_lowercase().contains(&q))
        || f.nutrients.iter().any(|n| n.to_lowercase().contains(&q))
}

async fn list_foods(Query(params): Query<FoodQuery>) -> Json<Vec<Food>> {
    let mut found: Vec<Food> = foods()
        .iter()
        .filter(|f| match &params.category {
            Some(c) if !c.is_empty() && c != "All" => f.category.eq_ignore_ascii_case(c),
            _ => true,
        })
        .filter(|f| matches(f, params.q.as_deref().unwrap_or_default()))
        .cloned()
        .collect();
    if let (Some(page), Some(size)) = (params.page, params.page_size) {
        if size > 0 {
            found = found
                .into_iter()
                .skip(page.saturating_sub(1) * size)
                .take(size)
                .collect();
        }
    }
    Json(found)
}

async fn get_food(Path(id): Path<String>) -> Result<Json<Food>, StatusCode> {
    foods()
        .iter()
        .find(|f| f.id == id)
        .cloned()
        .map(Json)
        .ok_or(StatusCode::NOT_FOUND)
}

async fn list_categories() -> Json<Vec<String>> {
    let mut cats: Vec<String> = Vec::new();
    for f in foods() {
        if !cats.contains(&f.category) {
            cats.push(f.category.clone());
        }
    }
    Json(cats)
}

#[tokio::main]
async fn main() {
    let app = Router::new()
        .route("/api/foods", get(list_foods))
        .route("/api/foods/:id", get(get_food))
        .route("/api/categories", get(list_categories))
        .fallback_service(ServeDir::new("static"));

    let addr = std::env::var("ADDR").unwrap_or_else(|_| "0.0.0.0:3000".to_string());
    let listener = tokio::net::TcpListener::bind(&addr).await.unwrap();
    println!(
        "Food Types running on http://{addr} with {} foods",
        foods().len()
    );
    axum::serve(listener, app).await.unwrap();
}
