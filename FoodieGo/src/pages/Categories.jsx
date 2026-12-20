import { useMemo, useState } from "react";
import "../css-folder/Categories.css";

// Images live in frontend src/assets (Category_img folder).
// The database only stores the image file name / path, for example
// "breakfast/paratha-egg.jpg", and getImage() resolves it from assets.
const images = import.meta.glob(
  "../assets/Category_img/**/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}",
  {
    eager: true,
    query: "?url",
    import: "default",
  },
);

const getImage = (path) => {
  if (!path) return "";
  return (
    images[`../assets/Category_img/${path}`] ||
    images[`../assets/${path}`] ||
    path
  );
};

// Sample data. Later this will come from the MySQL database through the API:
// categories table -> CATEGORIES, food_items table -> FOOD_ITEMS.
const CATEGORIES = [
  {
    id: "breakfast",
    name: "BreakFast",
    description: "Morning items to start the day",
    image: "breakfast/breakfast.jpg",
  },
  {
    id: "lunch",
    name: "Lunch",
    description: "Rice, curry and full meals",
    image: "lunch/lunch.jpg",
  },
  {
    id: "desserts",
    name: "Desserts",
    description: "Sweet items after the meal",
    image: "desserts/desserts.jpg",
  },
  {
    id: "snacks",
    name: "Snacks",
    description: "Light items for any time",
    image: "snacks/snacks.jpg",
  },
];

const FOOD_ITEMS = [
  // BreakFast
  { id: 1, categoryId: "breakfast", name: "Paratha & Egg", description: "Paratha with fried egg", price: 60, image: "breakfast/paratha-egg.jpg", available: true },
  { id: 2, categoryId: "breakfast", name: "Khichuri", description: "Hot khichuri with egg", price: 80, image: "breakfast/khichuri.jpg", available: true },
  { id: 3, categoryId: "breakfast", name: "Tea", description: "Milk tea", price: 20, image: "breakfast/tea.jpg", available: true },

  // Lunch
  { id: 4, categoryId: "lunch", name: "Chicken Biryani", description: "Chicken biryani with salad", price: 180, image: "lunch/chicken-biryani.jpg", available: true },
  { id: 5, categoryId: "lunch", name: "Rice & Chicken Curry", description: "Steamed rice with chicken curry", price: 150, image: "lunch/rice-chicken.jpg", available: true },
  { id: 6, categoryId: "lunch", name: "Chicken Burger", description: "Crispy chicken burger", price: 180, image: "lunch/chicken_burger.jpg", available: true },

  // Desserts
  { id: 7, categoryId: "desserts", name: "Chocolate Cake", description: "Delicious chocolate cake", price: 120, image: "desserts/chocolate_cake.jpg", available: true },
  { id: 8, categoryId: "desserts", name: "Chocolate Milkshake", description: "Creamy chocolate shake", price: 180, image: "desserts/milkshake.jpg", available: true },

  // Snacks
  { id: 9, categoryId: "snacks", name: "French Fries", description: "Crispy potato fries", price: 100, image: "snacks/fries.jpg", available: true },
  { id: 10, categoryId: "snacks", name: "Club Sandwich", description: "Chicken club sandwich", price: 200, image: "snacks/club_sandwich.jpg", available: true },
  { id: 11, categoryId: "snacks", name: "Cold Coffee", description: "Chilled coffee", price: 150, image: "snacks/cold_coffee.jpg", available: true },
];

export default function Categories() {
  const [selectedCategory, setSelectedCategory] = useState("breakfast");

  const selected = CATEGORIES.find((c) => c.id === selectedCategory);

  const visibleItems = useMemo(
    () => FOOD_ITEMS.filter((item) => item.categoryId === selectedCategory),
    [selectedCategory],
  );

  return (
    <main className="categories-page">
      {/* Section 1: category cards */}
      <section className="category-section">
        <h1 className="categories-title">Categories</h1>
        <p className="categories-subtitle">
          Choose a category to see its items below.
        </p>

        <div className="category-grid">
          {CATEGORIES.map((category) => (
            <button
              key={category.id}
              type="button"
              className={
                category.id === selectedCategory
                  ? "category-card active"
                  : "category-card"
              }
              onClick={() => setSelectedCategory(category.id)}
            >
              <img
                className="category-card-image"
                src={getImage(category.image)}
                alt={category.name}
              />
              <span className="category-card-name">{category.name}</span>
              <span className="category-card-description">
                {category.description}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Section 2: items of the selected category */}
      <section className="category-items-section">
        <h2 className="category-items-title">{selected?.name} Items</h2>

        {visibleItems.length === 0 ? (
          <p className="category-items-empty">
            No items in this category yet.
          </p>
        ) : (
          <div className="food-grid">
            {visibleItems.map((item) => (
              <article key={item.id} className="food-card">
                <img
                  className="food-card-image"
                  src={getImage(item.image)}
                  alt={item.name}
                />
                <div className="food-card-body">
                  <h3 className="food-card-name">{item.name}</h3>
                  <p className="food-card-description">{item.description}</p>
                  <div className="food-card-footer">
                    <span className="food-card-price">Tk {item.price}</span>
                    <span
                      className={
                        item.available
                          ? "food-card-status available"
                          : "food-card-status unavailable"
                      }
                    >
                      {item.available ? "Available" : "Unavailable"}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
