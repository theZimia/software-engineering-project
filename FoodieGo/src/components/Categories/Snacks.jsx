
import React from "react";
import { Link } from "react-router-dom";
import "../../css-folder/Breakfast.css";

const categories = [
  { name: "Breakfast", path: "/breakfast" },
  { name: "Lunch", path: "/lunch" },
  { name: "Snacks", path: "/snacks" },
  { name: "Desserts", path: "/desserts" },
];

const items = [
  {
    emoji: "🍟",
    name: "French Fries",
    description: "Crispy golden potato fries served with dipping sauce.",
  },
  {
    emoji: "🍗",
    name: "Chicken Wings",
    description: "Crispy chicken wings with delicious spicy seasoning.",
  },
  {
    emoji: "🥪",
    name: "Sandwich",
    description: "Fresh sandwich filled with vegetables and cheese.",
  },
  {
    emoji: "🍿",
    name: "Popcorn",
    description: "Light and crunchy popcorn for your snack time.",
  },
];

function Snacks() {
  return (
    <main className="food-category-page">
      <section className="food-category-hero">
        <p className="food-category-eyebrow">FOODIEGO MENU</p>
        <h1>Snacks</h1>
        <p>Enjoy delicious little bites whenever you feel hungry.</p>
      </section>

      <nav className="food-category-tabs">
        {categories.map((category) => (
          <Link
            key={category.path}
            to={category.path}
            className={`food-category-tab ${
              category.name === "Snacks" ? "active" : ""
            }`}
          >
            {category.name}
          </Link>
        ))}
      </nav>

      <section className="food-items-grid">
        {items.map((item) => (
          <article className="food-item-card" key={item.name}>
            <div className="food-item-visual">
              <span>{item.emoji}</span>
            </div>

            <div className="food-item-info">
              <h2>{item.name}</h2>
              <p>{item.description}</p>
            </div>
          </article>
        ))}
      </section>

      <div className="food-category-footer">
        <Link to="/">← Back to Home</Link>
        <Link to="/pages">View all categories →</Link>
      </div>
    </main>
  );
}

export default Snacks;
