// controllers/adminFoodController.js
// Admin "Manage food": list, add, edit, delete and hide/show food.
// All routes using these functions require an admin login (routes/adminRoutes.js).

import { pool } from '../config/db.js';
import { UPLOADS_URL_PREFIX } from '../config/paths.js';
import { deleteUploadedFile } from '../middleware/upload.js';
import { FOOD_SELECT, formatFood } from '../utils/foodSql.js';
import { HttpError } from '../utils/httpError.js';
import { cleanText, escapeLike, parseBoolean, parsePositiveInt, parsePrice } from '../utils/validators.js';

// Reads one food by id (also unavailable ones). Returns the formatted food or null.
async function findFood(foodId) {
  const [rows] = await pool.execute(`${FOOD_SELECT} WHERE f.food_id = ?`, [foodId]);
  return rows.length > 0 ? formatFood(rows[0]) : null;
}

// Validates the form fields of "add food" / "edit food".
// Returns clean values or throws a 400 error that lists every wrong field.
async function validateFoodForm(body) {
  const errors = {};

  const name = cleanText(body.name);
  if (name.length < 2 || name.length > 150) errors.name = 'Name must be 2-150 characters.';

  const description = cleanText(body.description);
  if (description.length > 1000) errors.description = 'Description can be at most 1000 characters.';

  const price = parsePrice(body.price);
  if (price === null) errors.price = 'Enter a price greater than 0 (up to 2 decimals, e.g. 120 or 99.50).';

  // The chosen category must really exist in the database.
  const categoryId = parsePositiveInt(body.categoryId);
  if (!categoryId) {
    errors.categoryId = 'Please choose a category.';
  } else {
    const [categories] = await pool.execute('SELECT category_id FROM categories WHERE category_id = ?', [categoryId]);
    if (categories.length === 0) errors.categoryId = 'This category does not exist.';
  }

  // Unticked checkboxes may be missing from form data entirely -> default to "available".
  const available = body.available === undefined ? true : parseBoolean(body.available);
  if (available === null) errors.available = 'Availability must be true or false.';

  if (Object.keys(errors).length > 0) {
    throw new HttpError(400, 'Please fix the highlighted fields.', errors);
  }
  return { name, description: description || null, price, categoryId, available };
}

// Runs a database action; if MySQL says "duplicate" (same dish already in that category)
// we turn it into a friendly error. Also deletes a just-uploaded picture if the save failed.
async function saveOrCleanUp(req, action) {
  try {
    return await action();
  } catch (error) {
    if (req.file) deleteUploadedFile(UPLOADS_URL_PREFIX + req.file.filename);
    if (error.code === 'ER_DUP_ENTRY') {
      throw new HttpError(409, 'This food already exists in that category.', {
        name: 'This food already exists in that category.',
      });
    }
    throw error;
  }
}

// GET /api/admin/foods?search=&category=   -> ALL foods, including unavailable ones
export async function listAllFoods(req, res) {
  const conditions = ['1 = 1'];
  const params = [];

  const search = cleanText(req.query.search).slice(0, 100);
  if (search) {
    conditions.push('f.food_name LIKE ?');
    params.push(`%${escapeLike(search)}%`);
  }
  const categoryId = parsePositiveInt(req.query.category);
  if (categoryId) {
    conditions.push('f.category_id = ?');
    params.push(categoryId);
  }

  const [rows] = await pool.execute(
    `${FOOD_SELECT} WHERE ${conditions.join(' AND ')} ORDER BY c.category_name, f.food_name`,
    params
  );
  res.json({ foods: rows.map(formatFood) });
}

// POST /api/admin/foods   (multipart form: name, description, price, categoryId, available, image)
export async function createFood(req, res) {
  let values;
  try {
    values = await validateFoodForm(req.body);
  } catch (error) {
    if (req.file) deleteUploadedFile(UPLOADS_URL_PREFIX + req.file.filename); // don't keep the picture of a rejected form
    throw error;
  }

  const imagePath = req.file ? UPLOADS_URL_PREFIX + req.file.filename : null;

  const [result] = await saveOrCleanUp(req, () =>
    pool.execute(
      `INSERT INTO food_items (category_id, food_name, description, price, image, availability)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [values.categoryId, values.name, values.description, values.price, imagePath, values.available ? 1 : 0]
    )
  );

  res.status(201).json({ food: await findFood(result.insertId) });
}

// PUT /api/admin/foods/:id   (same form as "add"; the image is optional - omit it to keep the old one)
export async function updateFood(req, res) {
  const foodId = parsePositiveInt(req.params.id);
  const existing = foodId ? await findFood(foodId) : null;
  if (!existing) {
    if (req.file) deleteUploadedFile(UPLOADS_URL_PREFIX + req.file.filename);
    throw new HttpError(404, 'Food not found.');
  }

  let values;
  try {
    values = await validateFoodForm(req.body);
  } catch (error) {
    if (req.file) deleteUploadedFile(UPLOADS_URL_PREFIX + req.file.filename);
    throw error;
  }

  const imagePath = req.file ? UPLOADS_URL_PREFIX + req.file.filename : existing.image;

  await saveOrCleanUp(req, () =>
    pool.execute(
      `UPDATE food_items
          SET category_id = ?, food_name = ?, description = ?, price = ?, image = ?, availability = ?
        WHERE food_id = ?`,
      [values.categoryId, values.name, values.description, values.price, imagePath, values.available ? 1 : 0, foodId]
    )
  );

  // A new picture replaced the old one: remove the old FILE from disk (demo photos are never deleted).
  if (req.file && existing.image !== imagePath) deleteUploadedFile(existing.image);

  res.json({ food: await findFood(foodId) });
}

// PATCH /api/admin/foods/:id/availability   body: { available: true | false }
// The quick on/off switch in the food table.
export async function setAvailability(req, res) {
  const foodId = parsePositiveInt(req.params.id);
  const available = parseBoolean(req.body.available);
  if (!foodId) throw new HttpError(404, 'Food not found.');
  if (available === null) throw new HttpError(400, 'Availability must be true or false.');

  const [result] = await pool.execute('UPDATE food_items SET availability = ? WHERE food_id = ?', [
    available ? 1 : 0,
    foodId,
  ]);
  if (result.affectedRows === 0) throw new HttpError(404, 'Food not found.');

  res.json({ food: await findFood(foodId) });
}

// DELETE /api/admin/foods/:id
// Old receipts are safe: order_items keeps its own copy of the name and price, and the
// database sets order_items.food_id to NULL (ON DELETE SET NULL).
export async function deleteFood(req, res) {
  const foodId = parsePositiveInt(req.params.id);
  const existing = foodId ? await findFood(foodId) : null;
  if (!existing) throw new HttpError(404, 'Food not found.');

  await pool.execute('DELETE FROM food_items WHERE food_id = ?', [foodId]);
  deleteUploadedFile(existing.image); // remove the picture file too (only if it was an upload)

  res.json({ message: `"${existing.name}" was deleted.` });
}
