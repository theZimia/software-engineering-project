// pages/Home.jsx
// The landing page. The navbar and footer come from the shared layout (App.jsx).
// Category cards are loaded from the database through the API, so they always
// match the real menu.

import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useApi } from '../hooks/useApi.js';
import { menuApi } from '../services/api.js';
import '../css folder/Home.css';

// A small emoji for each category name (new categories fall back to a plate).
const CATEGORY_ICONS = { Breakfast: '🥞', Lunch: '🍛', Snacks: '🍟', Desserts: '🍰', Drinks: '🥤' };

// "How ordering works" - the real FoodieGo flow (receipt + cashier, no online payment).
const steps = [
  {
    icon: '1',
    title: 'Choose your food',
    description: 'Browse the canteen menu, search by name and add your favourites to the cart.',
  },
  {
    icon: '2',
    title: 'Get your receipt',
    description: 'Confirm your order and a receipt with a unique number appears on your phone or computer.',
  },
  {
    icon: '3',
    title: 'Pay at the cashier',
    description: 'Show or print the receipt. The cashier checks your order and collects the money.',
  },
];

export default function Home() {
  const { user } = useAuth();
  // Load the categories once when the page opens. If it fails the section is simply hidden:
  // the rest of the home page does not depend on it.
  const { data } = useApi(() => menuApi.getCategories(), []);
  const categories = (data?.categories ?? []).filter((category) => category.foodCount > 0);

  return (
    <main className="home-page">
      <section className="home-hero">
        <div className="home-hero-content">
          <p className="home-eyebrow">Good food. Good mood.</p>
          <h1>
            Your next
            <span> favorite meal</span>
            <br />
            is just a click away.
          </h1>
          <p className="home-hero-copy">
            Pick your food from the Eastern University canteen, get a receipt on your phone or computer, and pay at the
            cashier. Ordering has never been this easy.
          </p>
          <div className="home-actions">
            <Link className="home-button home-button-primary" to="/menu">
              Explore the menu <span aria-hidden="true">→</span>
            </Link>
            {user ? (
              <Link className="home-button home-button-secondary" to={user.role === 'admin' ? '/admin' : '/my-orders'}>
                {user.role === 'admin' ? 'Open admin panel' : 'My orders'}
              </Link>
            ) : (
              <Link className="home-button home-button-secondary" to="/register">
                Create an account
              </Link>
            )}
          </div>
        </div>

        <div className="home-hero-art" aria-label="Delicious food from the canteen">
          <div className="home-art-glow" />
          <div className="home-food-bowl">
            <img src="/category-images/desserts.jpg" alt="Delicious desserts" className="home-food-image" />
          </div>
          <div className="home-floating-card home-rating-card">
            <span className="home-card-icon">৳</span>
            <span>
              <strong>Pay at cashier</strong>
              <small>No online payment</small>
            </span>
          </div>
          <div className="home-floating-card home-delivery-card">
            <span className="home-card-icon">🧾</span>
            <span>
              <strong>Print receipt</strong>
              <small>or show it on your phone</small>
            </span>
          </div>
        </div>
      </section>

      {categories.length > 0 && (
        <section className="home-section home-category-section">
          <div className="home-section-heading">
            <div>
              <p className="home-eyebrow">What are you craving?</p>
              <h2>Browse by category</h2>
            </div>
            <Link className="home-text-link" to="/menu">
              View all <span aria-hidden="true">→</span>
            </Link>
          </div>

          <div className="home-category-grid">
            {categories.map((category) => (
              <Link className="home-category-card" to={`/menu?category=${category.id}`} key={category.id}>
                <span className="home-category-icon">{CATEGORY_ICONS[category.name] || '🍽️'}</span>
                <strong>{category.name}</strong>
                <small>
                  {category.foodCount} {category.foodCount === 1 ? 'item' : 'items'}
                </small>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="home-section home-benefits-section">
        <div className="home-section-heading home-benefits-heading">
          <div>
            <p className="home-eyebrow">How it works</p>
            <h2>From menu to meal in three steps</h2>
          </div>
          <p>A simple way for students to order, without waiting in a long line.</p>
        </div>
        <div className="home-benefits-grid">
          {steps.map((step) => (
            <article className="home-benefit" key={step.title}>
              <span className="home-benefit-icon" aria-hidden="true">
                {step.icon}
              </span>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
