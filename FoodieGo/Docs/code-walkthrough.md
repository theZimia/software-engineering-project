# Code walkthrough - answers for the teacher demonstration

Short answers to questions a teacher may ask, with the file to open.

| Question | Answer and file |
|---|---|
| Where is the password protected? | `backend/controllers/authController.js` - `bcrypt.hash` on register, `bcrypt.compare` on login. Only `password_hash` is stored. |
| How does login stay active? | The API returns a **JWT**; React keeps it in `localStorage` (`frontend/src/services/api.js`) and sends it as `Authorization: Bearer ...`. |
| How is the admin page protected? | Twice: `ProtectedRoute adminOnly` in React (for the screen) and `requireAuth` + `requireAdmin` on the server (`backend/middleware/auth.js`, `routes/adminRoutes.js`) which is the real protection. |
| Can a student make himself admin? | No. `register` always inserts role `customer` and ignores any role sent. The admin is created by `npm run seed:admin`. |
| How do I change the student ID format? | Only `backend/config/studentRules.js` (`STUDENT_ID_PATTERN`). The React form downloads the rule from `/api/auth/student-rules`. |
| Why is the email generated? | We have no university database or OTP. The email `<id>@easternuni.edu.bd` is only a label, **not proof of enrolment** (also written in the README and on the register page). |
| Can the browser fake a price? | No. `POST /api/orders` receives only `foodId` and `quantity`; `orderController.js` reads prices from MySQL. |
| What is the transaction for? | `orderController.createOrder`: `beginTransaction` -> insert order -> insert items -> `commit`; any error -> `rollback`, so no order without items. |
| Where is the receipt number made? | `buildOrderNumber` in `orderController.js`: `FG-` + date + padded order id. |
| How does printing work? | `window.print()` in `OrderReceipt.jsx`, print styles in `Receipt.css` (`@media print`), `.no-print` hides navbar/footer/buttons. |
| What happens when the admin deletes a food? | The row is deleted; `order_items.food_id` becomes NULL (`ON DELETE SET NULL`) and the receipt lines keep the copied name/price. |
| How is a food picture uploaded? | `FoodFormDialog.jsx` builds a `FormData`; `middleware/upload.js` (multer) saves it in `backend/uploads`; MySQL stores `/uploads/<file>`. |
| How does search work? | `GET /api/foods?search=tea` -> `foodController.listFoods` -> `WHERE food_name LIKE ?` with a parameter (no SQL injection). |
| How do I add a new column to food? | 1) `ALTER TABLE food_items` in `database/` SQL, 2) add it to `foodSql.js` and `adminFoodController.js`, 3) add an input in `FoodFormDialog.jsx`. |
| Where is the cart stored? | In React state (`CartContext.jsx`) and `localStorage` key `foodiego_cart`. |
