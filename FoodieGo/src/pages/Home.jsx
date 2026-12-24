// pages/Home.jsx
// The landing page. The navbar and footer come from the shared layout (App.jsx).
// Category cards are loaded from the database through the API, so they always
// match the real menu.

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useApi } from '../hooks/useApi.js';
import { menuApi } from '../services/api.js';
import '../css-folder/Home.css';

// The four category card images live in src/assets/Category_img.
// Find each one by file name, whichever sub-folder it is in.
const categoryImages = import.meta.glob(
  '../assets/Category_img/**/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}',
  { eager: true, query: '?url', import: 'default' },
);

const getCategoryImage = (fileName) => {
  const key = Object.keys(categoryImages).find((path) => path.endsWith(`/${fileName}`));
  return key ? categoryImages[key] : '';
};

// A small emoji for each category name (new categories fall back to a plate).
const CATEGORY_ICONS = { Breakfast: '🥞', Lunch: '🍛', Snacks: '🍟', Desserts: '🍰', Drinks: '🥤' };

// Hero slideshow: the four category images slide on the right-hand side,
// changing every 10 seconds.
const heroSlides = [
  { name: 'Breakfast', image: getCategoryImage('breakfast-card.jpg') },
  { name: 'Lunch', image: getCategoryImage('lunch-card.jpg') },
  { name: 'Snacks', image: getCategoryImage('snacks-card.jpg') },
  { name: 'Desserts', image: getCategoryImage('dessert-card.jpg') },
];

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

// Popular menu items shown on the home page.
// TODO: replace this sample list with real items from the API when ready.
const popularItems = [
  { id: 1, name: 'Vegetable Pizza 8"', price: 200, rating: 4, image: '/category-images/lunch.jpg', description: 'Loaded with fresh vegetables and cheese.' },
  { id: 2, name: 'Vegetable Pizza 10"', price: 250, rating: 4, image: '/category-images/lunch.jpg', description: 'Bigger size, same cheesy goodness.' },
  { id: 3, name: 'Yummy Chicken & Cheesy Fries', price: 399, rating: 5, image: '/category-images/snacks.jpg', description: 'Crispy fries with chicken and cheese sauce.' },
  { id: 4, name: 'Red Sauce Pasta', price: 230, rating: 4, image: '/category-images/lunch.jpg', description: 'Red Sauce Pasta very delicious and spicy.' },
  { id: 5, name: 'Extra Sauce', price: 30, rating: 4, image: '/category-images/snacks.jpg', description: 'Add extra sauce to any item.' },
  { id: 6, name: 'Chicken Sub Burger', price: 219, rating: 5, image: '/category-images/snacks.jpg', description: 'Crispy chicken with fresh bun and sauce.' },
  { id: 7, name: 'Super Tower Nachos', price: 299, rating: 4, image: '/category-images/snacks.jpg', description: 'Loaded nachos with cheese and toppings.' },
  { id: 8, name: 'Prawn Curry', price: 280, rating: 5, image: '/category-images/lunch.jpg', description: 'Rich and flavourful prawn curry.' },
];

export default function Home() {
  const { user } = useAuth();
  const { data } = useApi(() => menuApi.getCategories(), []);
  const categories = (data?.categories ?? []).filter((category) => category.foodCount > 0);

  // Hero slideshow: move to the next category image every 10 seconds.
  const [slideIndex, setSlideIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIndex((current) => (current + 1) % heroSlides.length);
    }, 10000);

    return () => clearInterval(timer);
  }, []);

  const currentSlide = heroSlides[slideIndex];

  return (
    <main className="home-page">
      <section className="home-hero">
        <div className="home-hero-content">
          <p className="home-eyebrow">Good food. Good mood.</p>
          <h1>
            Your next
            <span> favorite meal</span>
            is just a click away.
          </h1>
          <p className="home-hero-copy">
            Pick your food from the Eastern University canteen, get a receipt on your phone or computer, and pay at the
            cashier. Ordering has never been this easy.
          </p>
          <div className="home-actions">
            <Link className="home-button home-button-primary" to="/menu">
              Order Now <span aria-hidden="true">→</span>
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
            <img
              key={currentSlide.name}
              src={currentSlide.image}
              alt={`Delicious ${currentSlide.name.toLowerCase()}`}
              className="home-food-image home-food-slide"
            />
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

      <section className="home-section home-popular-section">
        <div className="home-popular-heading">
          <p className="home-popular-eyebrow">Crowd Favorites</p>
          <h2>Popular Menu Items</h2>
          <p>Discover our most-loved dishes, crafted to perfection by our expert culinary team.</p>
        </div>

        <div className="home-popular-grid">
          {popularItems.map((item) => (
            <article className="home-popular-card" key={item.id}>
              <div className="home-popular-image">
                <img src={item.image} alt={item.name} />
                <span className="home-popular-badge">Popular</span>
              </div>
              <div className="home-popular-body">
                <div className="home-popular-top">
                  <h3>{item.name}</h3>
                  <strong>৳{item.price}</strong>
                </div>
                <p className="home-popular-rating" aria-label={`${item.rating} out of 5 stars`}>
                  {'★'.repeat(item.rating)}
                  {'☆'.repeat(5 - item.rating)} <span>(0)</span>
                </p>
                <p className="home-popular-description">{item.description}</p>
                <div className="home-popular-actions">
                  <Link className="home-popular-view" to="/menu">View</Link>
                  <Link className="home-popular-add" to="/menu">+ Add</Link>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="home-popular-more">
          <Link className="home-button home-button-primary" to="/menu">
            Explore Full Menu <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </main>
  );
}
