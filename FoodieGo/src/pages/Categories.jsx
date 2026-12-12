
import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import "../css folder/Categories.css";

const images = import.meta.glob(
  "../assets/Category_img/**/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}",
  {
    eager: true,
    query: "?url",
    import: "default",
  }
);

const getCategoryImage = (folder) => {
  const match = Object.entries(images).find(([path]) =>
    path.toLowerCase().includes(
      `/category_img/${folder.toLowerCase()}/`
    )
  );

  return match ? match[1] : "";
};

const categories = [
  {
    id: 1,
    name: "Breakfast",
    slug: "breakfast",
    description: "Start your day with delicious and fresh breakfast.",
    image: getCategoryImage("Breakfast"),
    number: "01",
  },
  {
    id: 2,
    name: "Lunch",
    slug: "lunch",
    description: "Enjoy satisfying meals made for your afternoon.",
    image: getCategoryImage("Lunch"),
    number: "02",
  },
  {
    id: 3,
    name: "Desserts",
    slug: "desserts",
    description: "Treat yourself with something sweet and special.",
    image: getCategoryImage("Desserts"),
    number: "03",
  },
  {
    id: 4,
    name: "Snacks",
    slug: "snacks",
    description: "Delicious little bites for every moment.",
    image: getCategoryImage("Snacks"),
    number: "04",
  },
];

export default function Categories() {
  return (
    <main className="categories-page">

      <section className="categories-hero">
        <span className="categories-eyebrow">
          DISCOVER YOUR FAVORITES
        </span>

        <h1>
          Explore Our <span>Categories</span>
        </h1>

        <p>
          From a fresh morning breakfast to delicious evening
          snacks, find something perfect for every craving.
        </p>
      </section>

      <section className="categories-container">
        <div className="categories-grid">

          {categories.map((category) => (
            <Link
              to={`/menu?category=${category.slug}`}
              className="category-item"
              key={category.id}
            >
              <div className="category-item-image">

                {category.image ? (
                  <img
                    src={category.image}
                    alt={category.name}
                  />
                ) : (
                  <div className="category-image-placeholder">
                    Image not found
                  </div>
                )}

                <span className="category-number">
                  {category.number}
                </span>

                <div className="category-overlay"></div>
              </div>

              <div className="category-item-content">
                <div>
                  <h2>{category.name}</h2>
                  <p>{category.description}</p>
                </div>

                <span className="category-arrow">
                  <ArrowRight size={20} />
                </span>
              </div>
            </Link>
          ))}

        </div>
      </section>

      <section className="categories-bottom">
        <h2>Good food starts with a good choice.</h2>
        <p>
          Discover, choose and enjoy your favorite meals with FoodieGo.
        </p>
      </section>

    </main>
  );
}
