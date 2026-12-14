// utils/foodSql.js
// The SELECT part that every "list foods" query shares, plus a formatter.
// The "AS" aliases rename database columns (food_name) to the names the
// React app uses (name), so the frontend never has to know column names.

export const FOOD_SELECT = `
  SELECT f.food_id        AS id,
         f.food_name      AS name,
         f.description    AS description,
         f.price          AS price,
         f.image          AS image,
         f.availability   AS available,
         f.category_id    AS categoryId,
         c.category_name  AS categoryName
    FROM food_items f
    JOIN categories c ON c.category_id = f.category_id`;

// MySQL stores true/false as 1/0 (TINYINT). The API sends a real boolean.
export function formatFood(row) {
  return { ...row, available: Boolean(row.available) };
}
