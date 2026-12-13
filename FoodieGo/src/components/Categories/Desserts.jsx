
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
    emoji: "🍰",
    name: "Chocolate Cake",
    description: "Rich and soft chocolate cake with creamy frosting.",
  },
  {
    emoji: "🍦",
    name: "Ice Cream",
    description: "Cold and creamy ice cream with delicious flavors.",
  },
  {
    emoji: "🍩",
    name: "Donuts",
    description: "Freshly prepared sweet donuts with tasty toppings.",
  },
  {
    emoji: "🍮",
    name: "Caramel Pudding",
    description: "Smooth and creamy pudding topped with caramel.",
  },
];

function Desserts() {
  return (
    <main className="food-category-page">
      <section className="food-category-hero">
        <p className="food-category-eyebrow">FOODIEGO MENU</p>
        <h1>Desserts</h1>
        <p>Treat yourself with something sweet and special.</p>
      </section>

      <nav className="food-category-tabs">
        {categories.map((category) => (
          <Link
            key={category.path}
            to={category.path}
            className={`food-category-tab ${
              category.name === "Desserts" ? "active" : ""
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

export default Desserts;
