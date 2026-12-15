// components/FoodFormDialog.jsx
// The "Add food" / "Edit food" pop-up form of the admin panel.
//
//   <FoodFormDialog food={null} ... />      -> empty form, creates a new food
//   <FoodFormDialog food={someFood} ... />  -> filled form, updates that food
//
// The form is sent as FormData (multipart) because it can contain a picture file.
// The server validates everything again (backend/controllers/adminFoodController.js).

import { useEffect, useState } from 'react';
import { adminApi } from '../services/api.js';
import FoodImage from './FoodImage.jsx';

const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // same 2 MB limit as the server
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export default function FoodFormDialog({ food, categories, onClose, onSaved }) {
  const isEditing = Boolean(food);

  const [values, setValues] = useState({
    name: food?.name ?? '',
    description: food?.description ?? '',
    price: food ? String(food.price) : '',
    categoryId: food ? String(food.categoryId) : '',
    available: food ? food.available : true,
  });
  const [imageFile, setImageFile] = useState(null); // the NEW picture chosen by the admin
  const [previewUrl, setPreviewUrl] = useState(''); // temporary browser URL to preview it
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  // Free the temporary preview URL when it is replaced or the dialog closes.
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  // Escape closes the dialog.
  useEffect(() => {
    function handleKey(event) {
      if (event.key === 'Escape' && !saving) onClose();
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose, saving]);

  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    setValues((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  }

  function handleImageChange(event) {
    const file = event.target.files[0];
    if (!file) return;

    if (!IMAGE_TYPES.includes(file.type)) {
      setErrors((current) => ({ ...current, image: 'Please choose a JPG, PNG or WEBP picture.' }));
      event.target.value = '';
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setErrors((current) => ({ ...current, image: 'The picture is too large. Maximum size is 2 MB.' }));
      event.target.value = '';
      return;
    }
    setErrors((current) => ({ ...current, image: undefined }));
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  // Quick checks in the browser (the server repeats them).
  function validate() {
    const found = {};
    const name = values.name.trim();
    if (name.length < 2 || name.length > 150) found.name = 'Name must be 2-150 characters.';
    if (values.description.length > 1000) found.description = 'Description can be at most 1000 characters.';
    if (!/^\d{1,7}(\.\d{1,2})?$/.test(values.price.trim()) || Number(values.price) <= 0) {
      found.price = 'Enter a price greater than 0 (up to 2 decimals).';
    }
    if (!values.categoryId) found.categoryId = 'Please choose a category.';
    return found;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError('');

    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    // FormData = a "form" we build in code. It can carry text fields AND the picture file.
    const formData = new FormData();
    formData.append('name', values.name.trim());
    formData.append('description', values.description.trim());
    formData.append('price', values.price.trim());
    formData.append('categoryId', values.categoryId);
    formData.append('available', String(values.available));
    if (imageFile) formData.append('image', imageFile); // no file = the old picture stays

    setSaving(true);
    try {
      const data = isEditing ? await adminApi.updateFood(food.id, formData) : await adminApi.createFood(formData);
      onSaved(data.food, isEditing);
    } catch (err) {
      setErrors(err.fieldErrors);
      setFormError(err.message);
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop no-print">
      <div className="modal modal-wide" role="dialog" aria-modal="true" aria-labelledby="food-form-title">
        <h2 id="food-form-title">{isEditing ? `Edit "${food.name}"` : 'Add new food'}</h2>

        {formError && (
          <div className="alert alert-error" role="alert">
            {formError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="food-name">Name</label>
            <input
              id="food-name"
              name="name"
              className={`input${errors.name ? ' input-error' : ''}`}
              value={values.name}
              onChange={handleChange}
              maxLength={150}
              autoFocus
            />
            {errors.name && <span className="field-error">{errors.name}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="food-description">Description</label>
            <textarea
              id="food-description"
              name="description"
              className={`textarea${errors.description ? ' input-error' : ''}`}
              value={values.description}
              onChange={handleChange}
              maxLength={1000}
            />
            {errors.description && <span className="field-error">{errors.description}</span>}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="food-price">Price (৳)</label>
              <input
                id="food-price"
                name="price"
                className={`input${errors.price ? ' input-error' : ''}`}
                value={values.price}
                onChange={handleChange}
                inputMode="decimal"
                placeholder="e.g. 120"
              />
              {errors.price && <span className="field-error">{errors.price}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="food-category">Category</label>
              <select
                id="food-category"
                name="categoryId"
                className={`select${errors.categoryId ? ' input-error' : ''}`}
                value={values.categoryId}
                onChange={handleChange}
              >
                <option value="">Choose...</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
              {errors.categoryId && <span className="field-error">{errors.categoryId}</span>}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="food-image">Picture {isEditing && '(leave empty to keep the current one)'}</label>
            <div className="image-picker">
              <div className="image-picker-preview">
                {previewUrl ? <img src={previewUrl} alt="Preview of the new picture" /> : <FoodImage image={food?.image} alt={values.name || 'Food'} />}
              </div>
              <input
                id="food-image"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
              />
            </div>
            <span className="form-hint">JPG, PNG or WEBP, up to 2 MB.</span>
            {errors.image && <span className="field-error">{errors.image}</span>}
          </div>

          <label className="checkbox-row">
            <input type="checkbox" name="available" checked={values.available} onChange={handleChange} />
            <span>Available to students (untick to hide it as sold out)</span>
          </label>

          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : isEditing ? 'Save changes' : 'Add food'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
