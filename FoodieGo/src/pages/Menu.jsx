// pages/Menu.jsx
// Browse the food: search by name + filter by category.
//
// The chosen category lives in the URL (/menu?category=3), so a link or the browser's
// Back button restores it. Whenever the category or search text changes we ask the API:
//   GET /api/foods?category=3&search=tea
// MySQL does the filtering, not the browser.

import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import FoodCard from '../components/FoodCard.jsx';
import { EmptyState, ErrorMessage, Loading } from '../components/StatusMessage.jsx';
import { useApi } from '../hooks/useApi.js';
import { menuApi } from '../services/api.js';
import '../css-folder/Menu.css';

export default function Menu() {
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryId = searchParams.get('category') || ''; // '' means "All"

  // What the student is typing, and the same text after they paused for 0.3 s.
  // The pause ("debounce") prevents one API call for every single keystroke.
  const [searchText, setSearchText] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  // 1) Categories (for the filter buttons) - loaded once. The foods list works without them.
  const { data: categoryData } = useApi(() => menuApi.getCategories(), []);
  const categories = (categoryData?.categories ?? []).filter((category) => category.foodCount > 0);

  // 2) Debounce the search text.
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchText.trim()), 300);
    return () => clearTimeout(timer); // typing again cancels the previous timer
  }, [searchText]);

  // 3) Load foods again whenever the category or the (debounced) search text changes.
  const {
    data: foodData,
    loading,
    error,
    reload,
  } = useApi(() => menuApi.getFoods({ category: categoryId, search: debouncedSearch }), [categoryId, debouncedSearch]);
  const foods = foodData?.foods ?? [];

  function chooseCategory(id) {
    setSearchParams(id ? { category: id } : {}); // updates the URL
  }

  const hasFilters = categoryId || debouncedSearch;

  return (
    <main className="page">
      <div className="menu-banner">
        <h1>দেশি খাবারের Menu</h1>
        <p>Fresh Bangla food from the Eastern University canteen. Add what you like and check out for your receipt.</p>
      </div>

      <div className="menu-toolbar">
        <div className="menu-search">
          <Search size={18} aria-hidden="true" />
          <input
            type="search"
            className="input"
            placeholder="Search food by name..."
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
            aria-label="Search food by name"
            maxLength={100}
          />
        </div>

        <div className="menu-chips" role="group" aria-label="Filter by category">
          <button type="button" className={`chip${categoryId === '' ? ' chip-active' : ''}`} onClick={() => chooseCategory('')}>
            All
          </button>
          {categories.map((category) => (
            <button
              type="button"
              key={category.id}
              className={`chip${categoryId === String(category.id) ? ' chip-active' : ''}`}
              onClick={() => chooseCategory(category.id)}
            >
              {category.name}
            </button>
          ))}
        </div>
      </div>

      {loading && <Loading text="Loading the menu..." />}
      {error && <ErrorMessage message={error} onRetry={reload} />}

      {!loading && !error && foods.length === 0 && (
        <EmptyState icon="🔍" title={hasFilters ? 'No food matches your search' : 'The menu is empty right now'}>
          {hasFilters ? (
            <>
              <p>Try a different word or category.</p>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  setSearchText('');
                  chooseCategory('');
                }}
              >
                Clear filters
              </button>
            </>
          ) : (
            <p>Please check back soon.</p>
          )}
        </EmptyState>
      )}

      {!loading && !error && foods.length > 0 && (
        <>
          <p className="text-muted menu-count" aria-live="polite">
            Showing {foods.length} {foods.length === 1 ? 'item' : 'items'}
          </p>
          <div className="food-grid">
            {foods.map((food) => (
              <FoodCard key={food.id} food={food} />
            ))}
          </div>
        </>
      )}
    </main>
  );
}
