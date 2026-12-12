
import React from "react";
import { Link } from "react-router-dom";
import "../../css folder/Breakfast.css";

const categories = [
  { name: "Breakfast", path: "/breakfast" },
  { name: "Lunch", path: "/lunch" },
  { name: "Snacks", path: "/snacks" },
  { name: "Desserts", path: "/desserts" },
];

const items = [
  { emoji: "🥞", name: "Pancakes", description: "Fluffy pancakes served with a sweet topping." },
  { emoji: "🍳", name: "Eggs & Toast", description: "A classic breakfast with eggs and toasted bread." },
  { emoji: "🥪", name: "Breakfast Sandwich", description: "A filling sandwich for busy mornings." },
  { emoji: "🥣", name: "Oatmeal Bowl", description: "A comforting bowl with oats and fresh fruit." },
];

function Breakfast() {
  return (
    <main className="food-category-page">
      <section className="food-category-hero">
        <p className="food-category-eyebrow">FOODIEGO MENU</p>
        <h1>Breakfast</h1>
        <p>Make your morning brighter with a fresh and delicious start.</p>
      </section>

      <nav className="food-category-tabs">
        {categories.map((category) => (
          <Link
            key={category.path}
            to={category.path}
            className={`food-category-tab ${
              category.name === "Breakfast" ? "active" : ""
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

export default Breakfast;
