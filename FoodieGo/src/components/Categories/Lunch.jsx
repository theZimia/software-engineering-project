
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
    emoji: "🍚",
    name: "Chicken Biryani",
    description: "Delicious aromatic rice served with tender chicken.",
  },
  {
    emoji: "🍔",
    name: "Chicken Burger",
    description: "Juicy chicken burger with fresh vegetables and sauce.",
  },
  {
    emoji: "🍕",
    name: "Pizza",
    description: "Freshly baked pizza topped with cheese and vegetables.",
  },
  {
    emoji: "🍝",
    name: "Pasta",
    description: "Creamy pasta prepared with delicious seasoning.",
  },
];

function Lunch() {
  return (
    <main className="food-category-page">
      <section className="food-category-hero">
        <p className="food-category-eyebrow">FOODIEGO MENU</p>
        <h1>Lunch</h1>
        <p>Enjoy satisfying and delicious meals for your afternoon.</p>
      </section>

      <nav className="food-category-tabs">
        {categories.map((category) => (
          <Link
            key={category.path}
            to={category.path}
            className={`food-category-tab ${
              category.name === "Lunch" ? "active" : ""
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

export default Lunch;
