// pages/admin/AdminFoods.jsx
// "Manage Food": see every food (also hidden ones), add, edit, delete, hide/show.
// Everything is saved in MySQL through the /api/admin/foods endpoints.

import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import ConfirmDialog from '../../components/ConfirmDialog.jsx';
import FoodFormDialog from '../../components/FoodFormDialog.jsx';
import FoodImage from '../../components/FoodImage.jsx';
import { EmptyState, ErrorMessage, Loading } from '../../components/StatusMessage.jsx';
import { useApi } from '../../hooks/useApi.js';
import { adminApi, menuApi } from '../../services/api.js';
import { formatPrice } from '../../utils/format.js';

export default function AdminFoods() {
  // Two requests at the same time: all foods (also hidden ones) + the categories for the dropdowns.
  // setData lets us update the list on screen after an edit, without downloading everything again.
  const { data, loading, error, reload, setData } = useApi(async () => {
    const [foodData, categoryData] = await Promise.all([adminApi.listFoods(), menuApi.getCategories()]);
    return { foods: foodData.foods, categories: categoryData.categories };
  }, []);
  const foods = data?.foods ?? [];
  const categories = data?.categories ?? [];

  const [notice, setNotice] = useState(null); // { type: 'success' | 'error', text }

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  // formState: null = closed, { food: null } = "add" form, { food: {...} } = "edit" form
  const [formState, setFormState] = useState(null);
  const [foodToDelete, setFoodToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Small helper: change only the list of foods inside the loaded data.
  const setFoods = (updater) => setData((current) => ({ ...current, foods: updater(current.foods) }));

  // Called by the form after the server saved the food.
  function handleSaved(savedFood, wasEdit) {
    setFoods((current) =>
      wasEdit ? current.map((food) => (food.id === savedFood.id ? savedFood : food)) : [...current, savedFood]
    );
    setFormState(null);
    setNotice({ type: 'success', text: wasEdit ? `"${savedFood.name}" was updated.` : `"${savedFood.name}" was added to the menu.` });
  }

  async function handleToggleAvailability(food) {
    setNotice(null);
    try {
      const data = await adminApi.setAvailability(food.id, !food.available);
      setFoods((current) => current.map((item) => (item.id === food.id ? data.food : item)));
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    }
  }

  async function handleConfirmDelete() {
    setDeleting(true);
    try {
      const data = await adminApi.deleteFood(foodToDelete.id);
      setFoods((current) => current.filter((food) => food.id !== foodToDelete.id));
      setNotice({ type: 'success', text: data.message });
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    } finally {
      setDeleting(false);
      setFoodToDelete(null);
    }
  }

  // The admin list is small, so filtering happens right here in the browser.
  const visibleFoods = foods.filter(
    (food) =>
      food.name.toLowerCase().includes(search.trim().toLowerCase()) &&
      (categoryFilter === '' || String(food.categoryId) === categoryFilter)
  );

  return (
    <>
      <div className="admin-toolbar">
        <input
          type="search"
          className="input"
          placeholder="Search food..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          aria-label="Search food"
        />
        <select className="select" value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)} aria-label="Filter by category">
          <option value="">All categories</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
        <button type="button" className="btn btn-primary" onClick={() => setFormState({ food: null })}>
          <Plus size={18} /> Add food
        </button>
      </div>

      {notice && (
        <div className={`alert ${notice.type === 'success' ? 'alert-success' : 'alert-error'}`} role="status">
          {notice.text}
        </div>
      )}

      {loading && <Loading text="Loading food..." />}
      {error && <ErrorMessage message={error} onRetry={reload} />}

      {!loading && !error && visibleFoods.length === 0 && (
        <EmptyState icon="🍽️" title={foods.length === 0 ? 'No food yet' : 'No food matches your filters'}>
          {foods.length === 0 && <p>Press "Add food" to create the first menu item.</p>}
        </EmptyState>
      )}

      {!loading && !error && visibleFoods.length > 0 && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Photo</th>
                <th>Name</th>
                <th>Category</th>
                <th className="num">Price</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleFoods.map((food) => (
                <tr key={food.id}>
                  <td>
                    <div className="table-photo">
                      <FoodImage image={food.image} alt={food.name} />
                    </div>
                  </td>
                  <td>
                    <strong>{food.name}</strong>
                    {food.description && <div className="table-description">{food.description}</div>}
                  </td>
                  <td>{food.categoryName}</td>
                  <td className="num">{formatPrice(food.price)}</td>
                  <td>
                    {/* Clicking the badge switches the food between available and hidden. */}
                    <button
                      type="button"
                      className={`badge badge-button ${food.available ? 'badge-available' : 'badge-hidden'}`}
                      onClick={() => handleToggleAvailability(food)}
                      title="Click to change availability"
                    >
                      {food.available ? 'Available' : 'Unavailable'}
                    </button>
                  </td>
                  <td>
                    <div className="row-actions">
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => setFormState({ food })}>
                        <Pencil size={14} /> Edit
                      </button>
                      <button type="button" className="btn btn-ghost btn-sm danger-text" onClick={() => setFoodToDelete(food)}>
                        <Trash2 size={14} /> Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {formState && (
        <FoodFormDialog food={formState.food} categories={categories} onClose={() => setFormState(null)} onSaved={handleSaved} />
      )}

      <ConfirmDialog
        open={Boolean(foodToDelete)}
        title="Delete this food?"
        message={`"${foodToDelete?.name}" will be removed from the menu. Old receipts that contain it stay unchanged. If you only want to hide it for now, use the availability switch instead.`}
        confirmText="Yes, delete"
        busy={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setFoodToDelete(null)}
      />
    </>
  );
}
