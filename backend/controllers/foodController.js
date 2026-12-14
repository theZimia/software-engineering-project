// controllers/foodController.js
// PUBLIC menu endpoints: students browse food without needing admin rights.
// Only foods with availability = 1 are returned here.

import { pool } from '../config/db.js';
import { HttpError } from '../utils/httpError.js';
import { FOOD_SELECT, formatFood } from '../utils/foodSql.js';
import { cleanText, escapeLike, parsePositiveInt } from '../utils/validators.js';

// GET /api/foods?search=para&category=1
export async function listFoods(req, res) {
  // Build the WHERE part step by step. Values go into the `params` array and
  // are passed separately from the SQL text: this is what prevents SQL injection.
  const conditions = ['f.availability = 1'];
  const params = [];

  const search = cleanText(req.query.search).slice(0, 100);
  if (search) {
    conditions.push('f.food_name LIKE ?');
    params.push(`%${escapeLike(search)}%`); // %para% = "contains para"
  }

  if (req.query.category !== undefined && req.query.category !== '') {
    const categoryId = parsePositiveInt(req.query.category);
    if (!categoryId) throw new HttpError(400, 'Invalid category.');
    conditions.push('f.category_id = ?');
    params.push(categoryId);
  }

  const [rows] = await pool.execute(
    `${FOOD_SELECT} WHERE ${conditions.join(' AND ')} ORDER BY c.category_name, f.food_name`,
    params
  );
  res.json({ foods: rows.map(formatFood) });
}

// GET /api/foods/:id
export async function getFood(req, res) {
  const foodId = parsePositiveInt(req.params.id);
  if (!foodId) throw new HttpError(404, 'Food not found.');

  const [rows] = await pool.execute(`${FOOD_SELECT} WHERE f.food_id = ? AND f.availability = 1`, [foodId]);
  if (rows.length === 0) throw new HttpError(404, 'Food not found.');
  res.json({ food: formatFood(rows[0]) });
}

// GET /api/categories  - every category plus how many AVAILABLE foods it has
export async function listCategories(req, res) {
  const [rows] = await pool.execute(
    `SELECT c.category_id   AS id,
            c.category_name AS name,
            c.description   AS description,
            c.image         AS image,
            COUNT(f.food_id) AS foodCount
       FROM categories c
       LEFT JOIN food_items f ON f.category_id = c.category_id AND f.availability = 1
      GROUP BY c.category_id, c.category_name, c.description, c.image
      ORDER BY c.category_id`
  );
  res.json({ categories: rows });
}
