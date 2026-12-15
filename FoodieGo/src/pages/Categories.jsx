// pages/Categories.jsx
// Shows every category as a big photo card. Clicking one opens the menu filtered
// to that category (/menu?category=<id>). Categories come from the API (MySQL).

import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { EmptyState, ErrorMessage, Loading } from '../components/StatusMessage.jsx';
import { useApi } from '../hooks/useApi.js';
import { categoryImageUrl, menuApi } from '../services/api.js';
import '../css folder/Categories.css';

export default function Categories() {
  const { data, loading, error, reload } = useApi(() => menuApi.getCategories(), []);
  // Hide categories that have no available food yet.
  const categories = (data?.categories ?? []).filter((category) => category.foodCount > 0);

  return (
    <main className="categories-page">
      <section className="categories-hero">
        <span className="categories-eyebrow">DISCOVER YOUR FAVORITES</span>
        <h1>
          Explore Our <span>Categories</span>
        </h1>
        <p>From a fresh morning breakfast to delicious evening snacks, find something perfect for every craving.</p>
      </section>

      <section className="categories-container">
        {loading && <Loading text="Loading categories..." />}
        {error && <ErrorMessage message={error} onRetry={reload} />}
        {!loading && !error && categories.length === 0 && (
          <EmptyState title="No categories yet">
            <p>The menu is being prepared. Please check back soon.</p>
          </EmptyState>
        )}

        <div className="categories-grid">
          {categories.map((category, index) => {
            const image = categoryImageUrl(category.image);
            return (
              <Link to={`/menu?category=${category.id}`} className="category-item" key={category.id}>
                <div className="category-item-image">
                  {image ? (
                    <img src={image} alt={category.name} loading="lazy" />
                  ) : (
                    <div className="category-image-placeholder">🍽️</div>
                  )}
                  <span className="category-number">{String(index + 1).padStart(2, '0')}</span>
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
            );
          })}
        </div>
      </section>

      <section className="categories-bottom">
        <h2>Good food starts with a good choice.</h2>
        <p>Discover, choose and enjoy your favorite meals with FoodieGo.</p>
      </section>
    </main>
  );
}
