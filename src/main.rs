use axum::{
    extract::{Path, Query},
    http::StatusCode,
    routing::get,
    Json, Router,
};
use serde::{Deserialize, Serialize};
use tower_http::services::ServeDir;

#[derive(Serialize, Clone)]
struct Food {
    id: &'static str,
    image: &'static str,
    name: &'static str,
    category: &'static str,
    description: &'static str,
    nutrients: &'static [&'static str],
    examples: &'static [&'static str],
}

const FOODS: &[Food] = &[
    Food { id: "rice", image: "/images/rice.jpg", name: "Rice", category: "Grains", description: "A staple cereal grain eaten by over half the world, boiled, fried or cooked into jollof.", nutrients: &["Carbohydrates", "B vitamins", "Manganese"], examples: &["Jollof rice", "Fried rice", "Ofada rice"] },
    Food { id: "maize", image: "/images/maize.jpg", name: "Maize", category: "Grains", description: "Corn, eaten fresh, roasted, or ground into flour and pap.", nutrients: &["Carbohydrates", "Fibre", "Vitamin B6"], examples: &["Roasted corn", "Pap (ogi)", "Tortillas"] },
    Food { id: "wheat", image: "/images/wheat.jpg", name: "Wheat", category: "Grains", description: "Milled into flour for bread, pasta and pastries.", nutrients: &["Carbohydrates", "Protein", "Fibre"], examples: &["Bread", "Spaghetti", "Semolina"] },
    Food { id: "yam", image: "/images/yam.jpg", name: "Yam", category: "Tubers", description: "A starchy tuber central to West African cooking, boiled, fried or pounded.", nutrients: &["Carbohydrates", "Potassium", "Vitamin C"], examples: &["Pounded yam", "Yam porridge", "Dodo-style fried yam"] },
    Food { id: "cassava", image: "/images/cassava.jpg", name: "Cassava", category: "Tubers", description: "A hardy root processed into garri, fufu and tapioca.", nutrients: &["Carbohydrates", "Vitamin C"], examples: &["Garri", "Fufu", "Tapioca"] },
    Food { id: "potato", image: "/images/potato.jpg", name: "Potato", category: "Tubers", description: "A versatile tuber, baked, mashed or fried.", nutrients: &["Carbohydrates", "Potassium", "Vitamin C"], examples: &["Chips", "Mashed potato", "Sweet potato"] },
    Food { id: "beans", image: "/images/beans.jpg", name: "Beans", category: "Legumes", description: "Protein-rich seeds that power moi moi, akara and ewa agoyin.", nutrients: &["Protein", "Fibre", "Iron", "Folate"], examples: &["Moi moi", "Akara", "Ewa agoyin"] },
    Food { id: "lentils", image: "/images/lentils.jpg", name: "Lentils", category: "Legumes", description: "Quick-cooking pulses common in stews and dals.", nutrients: &["Protein", "Fibre", "Iron"], examples: &["Dal", "Lentil soup"] },
    Food { id: "groundnut", image: "/images/groundnut.jpg", name: "Groundnut", category: "Legumes", description: "Peanuts, eaten roasted, as paste, or in soups and kuli-kuli.", nutrients: &["Protein", "Healthy fats", "Vitamin E"], examples: &["Kuli-kuli", "Peanut butter", "Groundnut soup"] },
    Food { id: "chicken", image: "/images/chicken.jpg", name: "Chicken", category: "Proteins", description: "The most widely eaten meat, grilled, fried or stewed.", nutrients: &["Protein", "Niacin", "Selenium"], examples: &["Peppered chicken", "Suya-style chicken", "Chicken stew"] },
    Food { id: "beef", image: "/images/beef.jpg", name: "Beef", category: "Proteins", description: "Red meat used in suya, stews and soups.", nutrients: &["Protein", "Iron", "Zinc", "Vitamin B12"], examples: &["Suya", "Beef stew", "Asun-style beef"] },
    Food { id: "fish", image: "/images/fish.jpg", name: "Fish", category: "Proteins", description: "Fresh, smoked or dried, a key protein in coastal and riverine diets.", nutrients: &["Protein", "Omega-3", "Vitamin D"], examples: &["Pepper soup", "Grilled tilapia", "Smoked catfish"] },
    Food { id: "eggs", image: "/images/eggs.jpg", name: "Eggs", category: "Proteins", description: "Cheap, complete protein that cooks in minutes.", nutrients: &["Protein", "Choline", "Vitamin B12"], examples: &["Boiled egg", "Omelette", "Egg sauce"] },
    Food { id: "spinach", image: "/images/spinach.jpg", name: "Spinach", category: "Vegetables", description: "Leafy green cooked into efo riro and stews.", nutrients: &["Iron", "Vitamin K", "Folate"], examples: &["Efo riro", "Sautéed greens"] },
    Food { id: "okra", image: "/images/okra.jpg", name: "Okra", category: "Vegetables", description: "A pod vegetable that thickens soups.", nutrients: &["Fibre", "Vitamin C", "Vitamin K"], examples: &["Okra soup", "Gumbo"] },
    Food { id: "tomato", image: "/images/tomato.jpg", name: "Tomato", category: "Vegetables", description: "The base of countless stews and sauces.", nutrients: &["Vitamin C", "Lycopene", "Potassium"], examples: &["Tomato stew", "Salads"] },
    Food { id: "carrot", image: "/images/carrot.jpg", name: "Carrot", category: "Vegetables", description: "A sweet root vegetable eaten raw or cooked.", nutrients: &["Vitamin A", "Fibre"], examples: &["Salads", "Fried rice"] },
    Food { id: "plantain", image: "/images/plantain.jpg", name: "Plantain", category: "Fruits", description: "A cooking banana, fried ripe as dodo or eaten unripe boiled.", nutrients: &["Carbohydrates", "Potassium", "Vitamin A"], examples: &["Dodo", "Plantain chips", "Boli"] },
    Food { id: "mango", image: "/images/mango.jpg", name: "Mango", category: "Fruits", description: "A sweet tropical fruit at its best in the dry season.", nutrients: &["Vitamin C", "Vitamin A", "Fibre"], examples: &["Fresh mango", "Smoothies"] },
    Food { id: "orange", image: "/images/orange.jpg", name: "Orange", category: "Fruits", description: "A citrus fruit eaten fresh or juiced.", nutrients: &["Vitamin C", "Fibre", "Folate"], examples: &["Fresh orange", "Orange juice"] },
    Food { id: "milk", image: "/images/milk.jpg", name: "Milk", category: "Dairy", description: "Liquid dairy for drinking, tea and cereal.", nutrients: &["Calcium", "Protein", "Vitamin D"], examples: &["Tea with milk", "Fura da nono"] },
    Food { id: "yoghurt", image: "/images/yoghurt.jpg", name: "Yoghurt", category: "Dairy", description: "Fermented milk with live cultures.", nutrients: &["Protein", "Calcium", "Probiotics"], examples: &["Plain yoghurt", "Fura da nono"] },
    Food { id: "cheese", image: "/images/cheese.jpg", name: "Cheese", category: "Dairy", description: "Concentrated dairy, from soft wara to hard aged cheeses.", nutrients: &["Calcium", "Protein", "Fat"], examples: &["Wara", "Cheddar"] },
    Food { id: "palm-oil", image: "/images/palm-oil.jpg", name: "Palm Oil", category: "Fats & Oils", description: "Red oil that gives many West African soups their colour.", nutrients: &["Vitamin A", "Vitamin E", "Fat"], examples: &["Banga soup", "Ofe akwu", "Stews"] },
    Food { id: "egusi", image: "/images/egusi.jpg", name: "Egusi", category: "Nuts & Seeds", description: "Ground melon seeds that thicken one of Nigeria's best-loved soups.", nutrients: &["Protein", "Healthy fats", "Magnesium"], examples: &["Egusi soup"] },
    Food { id: "cashew", image: "/images/cashew.jpg", name: "Cashew", category: "Nuts & Seeds", description: "A rich nut eaten roasted as a snack.", nutrients: &["Healthy fats", "Magnesium", "Zinc"], examples: &["Roasted cashews"] },
];

#[derive(Deserialize)]
struct FoodQuery {
    category: Option<String>,
    q: Option<String>,
}

async fn list_foods(Query(params): Query<FoodQuery>) -> Json<Vec<Food>> {
    let q = params.q.unwrap_or_default().to_lowercase();
    let foods = FOODS
        .iter()
        .filter(|f| match &params.category {
            Some(c) if !c.is_empty() && c != "All" => f.category.eq_ignore_ascii_case(c),
            _ => true,
        })
        .filter(|f| {
            q.is_empty()
                || f.name.to_lowercase().contains(&q)
                || f.description.to_lowercase().contains(&q)
                || f.examples.iter().any(|e| e.to_lowercase().contains(&q))
                || f.nutrients.iter().any(|n| n.to_lowercase().contains(&q))
        })
        .cloned()
        .collect();
    Json(foods)
}

async fn get_food(Path(id): Path<String>) -> Result<Json<Food>, StatusCode> {
    FOODS
        .iter()
        .find(|f| f.id == id)
        .cloned()
        .map(Json)
        .ok_or(StatusCode::NOT_FOUND)
}

async fn list_categories() -> Json<Vec<&'static str>> {
    let mut cats: Vec<&'static str> = Vec::new();
    for f in FOODS {
        if !cats.contains(&f.category) {
            cats.push(f.category);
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
    println!("Food Types running on http://{addr}");
    axum::serve(listener, app).await.unwrap();
}
