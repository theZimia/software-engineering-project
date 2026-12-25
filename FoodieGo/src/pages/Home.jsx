// pages/Home.jsx
// The landing page. Navbar and footer come from the shared layout (App.jsx).
// Sections: 1) hero with a rotating plate  2) moving dish strip
//           3) categories  4) today's picks  5) how ordering works
// All animation is in Home.css. This file only decides WHAT is shown.

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import FoodCard from '../components/FoodCard.jsx';
import { useApi } from '../hooks/useApi.js';
import { menuApi } from '../services/api.js';
import { getCategoryImage } from '../utils/categoryImages.js';
import '../css-folder/Menu.css'; // food card styles
import '../css-folder/Home.css';

// Dishes shown on the big plate. The photos are served by the backend.
const heroDishes = [
  { name: 'খিচুড়ি', english: 'Khichuri', image: '/food-images/khichuri.jpg' },
  { name: 'মুরগির থালি', english: 'Chicken thali', image: '/food-images/rice-chicken-curry.jpg' },
  { name: 'পরোটা-অমলেট', english: 'Paratha and omelette', image: '/food-images/ruti-omelette-tea.jpg' },
  { name: 'সমুচা-সিঙ্গারা', english: 'Samosa and singara', image: '/food-images/samosa-snacks.jpg' },
];

// Small photos that slide across the page.
const stripDishes = [
  ['পরোটা', 'paratha'], ['ডাল', 'dal'], ['আলু ভাজি', 'alu-bhaji'], ['ডিম ভাজি', 'fried-egg'],
  ['চাওমিন', 'chowmein'], ['সুজির হালুয়া', 'suji-halwa'], ['পুডিং', 'caramel-pudding'], ['জুস', 'fresh-juice'],
];

// The real ordering flow (receipt + cashier, no online payment).
const steps = [
  { title: 'খাবার বেছে নাও', text: 'Browse the menu and add your favourites to the cart.' },
  { title: 'Receipt নাও', text: 'Confirm the order to get a receipt with a unique number.' },
  { title: 'Cashier এ pay করো', text: 'Show or print the receipt, pay and collect your food.' },
];

export default function Home() {
  // Load categories and foods from the database.
  const { data: categoryData } = useApi(() => menuApi.getCategories(), []);
  const { data: foodData, error } = useApi(() => menuApi.getFoods(), []);
  const categories = (categoryData?.categories ?? []).filter((category) => category.foodCount > 0);

  // "Today's picks" = the first food of every category, at most 4.
  const picks = categories
    .map((category) => (foodData?.foods ?? []).find((food) => food.categoryId === category.id))
    .filter(Boolean)
    .slice(0, 4);

  // Which dish is on the plate. It moves to the next one every 4 seconds.
  const [active, setActive] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setActive((current) => (current + 1) % heroDishes.length), 4000);
    return () => clearTimeout(timer); // a click restarts the 4 seconds
  }, [active]);

  const dish = heroDishes[active];

  return (
    <main className="home-page">
      <section className="hero">
        <div className="hero-text">
          <h1>আজ কী খাবে?</h1>
          <p className="hero-lead">
            দেশি স্বাদের খাবার, Eastern University canteen থেকে। Order করো ফোনে, receipt নাও, আর cashier এ pay করো।
          </p>
          <div className="hero-actions">
            <Link className="btn btn-primary hero-button" to="/menu">
              Order now
            </Link>
            <Link className="btn btn-outline hero-button" to="/categories">
              See categories
            </Link>
          </div>
        </div>

        <div className="hero-stage">
          {/* key={active} makes React draw a new <img>, so the spin animation plays again */}
          <div className="hero-plate">
            <img key={active} src={dish.image} alt={dish.english} />
          </div>
          <p className="hero-dish-name" key={dish.name}>
            {dish.name}
          </p>
          <div className="hero-thumbs">
            {heroDishes.map((item, index) => (
              <button
                type="button"
                key={item.english}
                className={index === active ? 'active' : ''}
                onClick={() => setActive(index)}
                aria-label={`Show ${item.english}`}
                aria-pressed={index === active}
              >
                <img src={item.image} alt="" />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* The list is written twice so the sliding loop has no gap. */}
      <div className="dish-strip" aria-hidden="true">
        <div className="dish-track">
          {[...stripDishes, ...stripDishes].map(([name, file], index) => (
            <span className="dish-pill" key={index}>
              <img src={`/food-images/${file}.jpg`} alt="" />
              {name}
            </span>
          ))}
        </div>
      </div>

      {error && <p className="home-section home-error">{error}</p>}

      {categories.length > 0 && (
        <section className="home-section">
          <h2>কী খেতে মন চাইছে?</h2>
          <div className="home-categories">
            {categories.map((category) => (
              <Link className="home-category" to={`/menu?category=${category.id}`} key={category.id}>
                <img src={getCategoryImage(category.image)} alt="" />
                <span>
                  <strong>{category.name}</strong>
                  <small>
                    {category.foodCount} {category.foodCount === 1 ? 'item' : 'items'}
                  </small>
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {picks.length > 0 && (
        <section className="home-section">
          <div className="home-heading">
            <h2>আজকের পছন্দ</h2>
            <Link to="/menu">View full menu</Link>
          </div>
          <div className="food-grid">
            {picks.map((food) => (
              <FoodCard key={food.id} food={food} />
            ))}
          </div>
        </section>
      )}

      <section className="home-section">
        <h2>Order করবে যেভাবে</h2>
        <ol className="home-steps">
          {steps.map((step) => (
            <li key={step.title}>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
