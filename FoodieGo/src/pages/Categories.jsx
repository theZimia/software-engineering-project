import { useEffect, useState } from "react";
import { useApi } from "../hooks/useApi.js";
import { menuApi } from "../services/api.js";
import "../css-folder/Categories.css";

// Images live in frontend src/assets (Category_img folder).
// The database only stores the image file name / path, for example
// "Category_img/Breakfast/breakfast-card.jpg", and getImage() resolves it from assets.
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

  // Database paths start with "Category_img/", but the glob keys already
  // start with "../assets/Category_img/", so remove the repeated part.
  const cleanPath = path.replace(/^Category_img\//, "");

  return (
    images[`../assets/Category_img/${cleanPath}`] ||
    images[`../assets/${cleanPath}`] ||
    images[`../assets/Category_img/${path}`] ||
    path
  );
};

export default function Categories() {
  // Categories come from the MySQL database through the API:
  // categories table -> GET /api/categories
  const {
    data: categoryData,
    loading: categoriesLoading,
    error: categoriesError,
  } = useApi(() => menuApi.getCategories(), []);

  const categories = categoryData?.categories || [];

  const [selectedCategory, setSelectedCategory] = useState(null);

  // Select the first category as soon as the categories arrive.
  useEffect(() => {
    if (!selectedCategory && categories.length > 0) {
      setSelectedCategory(categories[0].id);
    }
  }, [categories, selectedCategory]);

  // Food items also come from the MySQL database through the API:
  // food_items table -> GET /api/foods?category=<id>
  const {
    data: foodData,
    loading: foodsLoading,
    error: foodsError,
  } = useApi(
    () =>
      selectedCategory
        ? menuApi.getFoods({ category: selectedCategory })
        : Promise.resolve({ foods: [] }),
    [selectedCategory],
  );

  const visibleItems = foodData?.foods || [];
  const selected = categories.find((c) => c.id === selectedCategory);

  return (
    <main className="categories-page">
      {/* Section 1: category cards */}
      <section className="category-section">
        <h1 className="categories-title">Categories</h1>
        <p className="categories-subtitle">
          Choose a category to see its items below.
        </p>

        {categoriesLoading ? (
          <p className="category-items-empty">Loading categories...</p>
        ) : categoriesError ? (
          <p className="category-items-empty">{categoriesError}</p>
        ) : (
          <div className="category-grid">
            {categories.map((category) => (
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
        )}
      </section>

      {/* Section 2: items of the selected category */}
      <section className="category-items-section">
        <h2 className="category-items-title">{selected?.name} Items</h2>

        {foodsLoading ? (
          <p className="category-items-empty">Loading items...</p>
        ) : foodsError ? (
          <p className="category-items-empty">{foodsError}</p>
        ) : visibleItems.length === 0 ? (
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
