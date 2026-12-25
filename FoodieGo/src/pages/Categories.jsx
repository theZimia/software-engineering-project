// pages/Categories.jsx
// Top: one photo card per category. Bottom: the food of the chosen category.
// The chosen category is kept in the URL (/categories?category=2).

import { useSearchParams } from 'react-router-dom';
import FoodCard from '../components/FoodCard.jsx';
import { EmptyState, ErrorMessage, Loading } from '../components/StatusMessage.jsx';
import { useApi } from '../hooks/useApi.js';
import { menuApi } from '../services/api.js';
import { getCategoryImage } from '../utils/categoryImages.js';
import '../css-folder/Menu.css'; // food card styles
import '../css-folder/Categories.css';

export default function Categories() {
  const [searchParams, setSearchParams] = useSearchParams();

  // GET /api/categories and GET /api/foods (all food once, then filtered here)
  const categoryRequest = useApi(() => menuApi.getCategories(), []);
  const foodRequest = useApi(() => menuApi.getFoods(), []);

  const categories = categoryRequest.data?.categories ?? [];
  const selected = categories.find((c) => String(c.id) === searchParams.get('category')) || categories[0];
  const items = (foodRequest.data?.foods ?? []).filter((food) => food.categoryId === selected?.id);

  const loading = categoryRequest.loading || foodRequest.loading;
  const error = categoryRequest.error || foodRequest.error;

  function retry() {
    categoryRequest.reload();
    foodRequest.reload();
  }

  return (
    <main className="page">
      <div className="page-header">
        <h1>Categories</h1>
        <p>সকালের নাস্তা থেকে মিষ্টিমুখ, category বেছে নাও।</p>
      </div>

      {loading && <Loading text="Loading categories..." />}
      {error && <ErrorMessage message={error} onRetry={retry} />}

      {!loading && !error && (
        <>
          <div className="category-grid">
            {categories.map((category) => (
              <button
                key={category.id}
                type="button"
                className={`category-card${category.id === selected?.id ? ' active' : ''}`}
                aria-pressed={category.id === selected?.id}
                onClick={() => setSearchParams({ category: category.id }, { replace: true })}
              >
                <img src={getCategoryImage(category.image)} alt="" />
                <span className="category-card-text">
                  <strong>{category.name}</strong>
                  <small>{category.description}</small>
                </span>
              </button>
            ))}
          </div>

          <h2 className="category-items-title">{selected?.name}</h2>
          {items.length === 0 ? (
            <EmptyState icon="🍽️" title="No items in this category yet" />
          ) : (
            <div className="food-grid">
              {items.map((food) => (
                <FoodCard key={food.id} food={food} />
              ))}
            </div>
          )}
        </>
      )}
    </main>
  );
}
