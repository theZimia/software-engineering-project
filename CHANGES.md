# CHANGES - FoodieGo full-stack version

This file is meant for reviewing the Pull Request: what the project looked like, what was changed and why, and exactly which files were added, modified and removed.

## 1. Audit of the uploaded project

**What worked**
- The React + Vite app built and ran. Good designs already existed: the Home page (hero, category cards), the Categories page (photo cards), the Login card, the logo and the orange branding.
- The SQL dump had useful tables: `users`, `categories`, `food_items`, `orders`, `order_items` (with `order_number`, `order_status`, `payment_status`).

**What was incomplete or broken**
- **There was no backend at all** (no Express, no API, no mysql2/bcrypt/JWT). `Docs/backend.md` even said "PHP".
- 13 source files were **empty (0 bytes)**: `Navbar.jsx`, `Cart.jsx`, `Checkout.jsx`, `Menu.jsx`, `MyOrders.jsx`, `Register.jsx`, three category components and four category stylesheets.
- `Login.jsx` only ran `alert("Login button clicked!")` (fake login), asked for an e-mail, and had "Remember me" / "Forgot password" that did nothing. Its CSS referenced a missing background file (`/foodiego-login-bg.png`).
- `Home.jsx` had broken links (`/about`, `/blog`, `/menu`, `/register` did not exist), a text bug ("is just **Link** click away"), invented claims ("2,000+ happy food lovers", "4.9 rating", "25 min delivery"), and hardcoded categories (Burgers, Pizza...) that did not match the database. `Breakfast.jsx` showed hardcoded emoji food (not from MySQL).
- Only 7 routes existed; the navbar existed only inside the Home page; no 404 page.
- **Images:** the food photos weigh about 44 MB in total (`snacks3.jpg` alone is 16 MB, 8000 x 5850 px) and a 2048 px / 1.5 MB favicon with a wrong path in `index.html`.
- **Database problems:** all passwords were stored as **plain text** (including the three admin accounts), real e-mail addresses and phone numbers of the team were committed, `orders` had no `created_at` (a receipt needs the date and time), the sample food (Burger/Pizza) did not match the website categories (Breakfast/Lunch/Snacks/Desserts), and the notes in `Docs/` described tables/columns (`foods`, `branch`, delivery, riders) that do not exist in the real dump.
- The README said "frontend only" and linked to `Docs/` at the wrong level.

## 2. Decisions

| Topic | Decision | Why |
|---|---|---|
| Structure | Kept `FoodieGo/` (frontend) where it is; added `backend/` and `database/` next to it | This is the structure recommended in your own README, and Git does not have to move every frontend file |
| Table name | Kept **`food_items`** (not `foods`) | That is the name in the real dump and in your teammates' local databases |
| `branch` | **Not added** | It only exists in the planning notes, not in the SQL or the code, and the cashier-receipt flow has no delivery. Easy to add later as a nullable column |
| `users.password` | Renamed to `password_hash` | It now holds only bcrypt hashes |
| Old data | `upgrade_old_dump.sql` keeps every row; `hash-passwords` converts old plain-text passwords | You asked not to discard data |
| Hardcoded category pages | Removed `Breakfast/Lunch/Snacks/Desserts` components and replaced them with one dynamic `Menu` page | The data must come from MySQL |
| Extra admin page | Added an **Orders** page for the cashier | Without it, orders would stay "Pending" forever and the dashboard would be meaningless |
| Navbar | Moved out of `Home.jsx` into a shared component with the same look | One navbar and footer for every page |
| Login for admin | Same login page; the admin ID is created by `npm run seed:admin` | No public admin registration |
| Student ID rule | One place: `backend/config/studentRules.js`; the React form reads it from the API | You asked for a single place |

## 3. New dependencies

Frontend: **none** (`package.json` is unchanged).

Backend (`backend/package.json`):
| Package | Why |
|---|---|
| `express` | The web server / REST API |
| `mysql2` | Talks to MySQL (promises + prepared statements) |
| `bcrypt` | Hashes passwords |
| `jsonwebtoken` | Creates and verifies login tokens (JWT) |
| `dotenv` | Reads `backend/.env` |
| `cors` | Allows only our website to call the API from a browser |
| `multer` | Receives uploaded food pictures |

## 4. Files

### Added (67)
- `.gitignore`
- `FoodieGo/.env.example`
- `FoodieGo/Docs/API.md`
- `FoodieGo/Docs/code-walkthrough.md`
- `FoodieGo/public/favicon-128.png`
- `FoodieGo/src/components/ConfirmDialog.jsx`
- `FoodieGo/src/components/FoodCard.jsx`
- `FoodieGo/src/components/FoodFormDialog.jsx`
- `FoodieGo/src/components/FoodImage.jsx`
- `FoodieGo/src/components/Footer.jsx`
- `FoodieGo/src/components/ProtectedRoute.jsx`
- `FoodieGo/src/components/Receipt.jsx`
- `FoodieGo/src/components/StatusMessage.jsx`
- `FoodieGo/src/context/AuthContext.jsx`
- `FoodieGo/src/context/CartContext.jsx`
- `FoodieGo/src/css folder/Admin.css`
- `FoodieGo/src/css folder/Cart.css`
- `FoodieGo/src/css folder/Footer.css`
- `FoodieGo/src/css folder/Menu.css`
- `FoodieGo/src/css folder/Navbar.css`
- `FoodieGo/src/css folder/Receipt.css`
- `FoodieGo/src/css folder/global.css`
- `FoodieGo/src/hooks/useApi.js`
- `FoodieGo/src/pages/NotFound.jsx`
- `FoodieGo/src/pages/OrderReceipt.jsx`
- `FoodieGo/src/pages/admin/AdminDashboard.jsx`
- `FoodieGo/src/pages/admin/AdminFoods.jsx`
- `FoodieGo/src/pages/admin/AdminLayout.jsx`
- `FoodieGo/src/pages/admin/AdminOrders.jsx`
- `FoodieGo/src/services/api.js`
- `FoodieGo/src/utils/format.js`
- `backend/.env.example`
- `backend/.gitignore`
- `backend/app.js`
- `backend/config/db.js`
- `backend/config/env.js`
- `backend/config/orderRules.js`
- `backend/config/paths.js`
- `backend/config/studentRules.js`
- `backend/controllers/adminController.js`
- `backend/controllers/adminFoodController.js`
- `backend/controllers/authController.js`
- `backend/controllers/foodController.js`
- `backend/controllers/orderController.js`
- `backend/middleware/auth.js`
- `backend/middleware/errorHandler.js`
- `backend/middleware/upload.js`
- `backend/package-lock.json`
- `backend/package.json`
- `backend/routes/adminRoutes.js`
- `backend/routes/authRoutes.js`
- `backend/routes/foodRoutes.js`
- `backend/routes/orderRoutes.js`
- `backend/scripts/hashOldPasswords.js`
- `backend/scripts/seedAdmin.js`
- `backend/server.js`
- `backend/tests/api.test.js`
- `backend/uploads/.gitkeep`
- `backend/utils/foodSql.js`
- `backend/utils/httpError.js`
- `backend/utils/money.js`
- `backend/utils/validators.js`
- `database/schema.sql`
- `database/seed.sql`
- `database/upgrade_old_dump.sql`
- `FoodieGo/public/category-images/` (5 optimized photos)
- `backend/public/food-images/` (16 optimized photos)
- `CHANGES.md` (this file)

### Modified (21)
- `FoodieGo/.gitignore`
- `FoodieGo/Docs/backend.md`
- `FoodieGo/Docs/database.md`
- `FoodieGo/Docs/frontend.md`
- `FoodieGo/index.html`
- `FoodieGo/src/App.jsx`
- `FoodieGo/src/components/Navbar.jsx`
- `FoodieGo/src/css folder/Categories.css`
- `FoodieGo/src/css folder/Home.css`
- `FoodieGo/src/css folder/Login.css`
- `FoodieGo/src/main.jsx`
- `FoodieGo/src/pages/Cart.jsx`
- `FoodieGo/src/pages/Categories.jsx`
- `FoodieGo/src/pages/Checkout.jsx`
- `FoodieGo/src/pages/Home.jsx`
- `FoodieGo/src/pages/Login.jsx`
- `FoodieGo/src/pages/Menu.jsx`
- `FoodieGo/src/pages/MyOrders.jsx`
- `FoodieGo/src/pages/Register.jsx`
- `FoodieGo/vite.config.js`
- `README.md`

### Removed (8) - replaced by the dynamic Menu page
- `FoodieGo/src/components/Categories/Breakfast.jsx`
- `FoodieGo/src/components/Categories/Desserts.jsx`
- `FoodieGo/src/components/Categories/Lunch.jsx`
- `FoodieGo/src/components/Categories/Snacks.jsx`
- `FoodieGo/src/css folder/Breakfast.css`
- `FoodieGo/src/css folder/Desserts.css`
- `FoodieGo/src/css folder/Lunch.css`
- `FoodieGo/src/css folder/Snacks.css`

### Deliberately left untouched
`FoodieGo/package.json`, `package-lock.json`, `.oxlintrc.json`, all images in `src/assets/` (the large original photos are now unused; you may compress or delete them later to make the repository smaller), `FoodieGo/src/Database/foodiego_db.sql` (the old dump; it is superseded by `database/`, and it still contains plain-text passwords and personal contact data, so consider deleting it from the repository after everyone has upgraded), `Docs/cheatnote.md`, `Docs/plan2.md` (old delivery-based plan, now outdated).

## 5. How to apply this on your own branch

1. `git checkout main` -> `git pull` -> `git checkout -b feature/full-stack-foodiego`
2. Copy the files of this version over your project folder (replace when asked) and delete the files listed under "Removed".
3. `git status` and review the changes, then commit on your feature branch.
4. Push the **feature branch** and open a Pull Request into `main` for the team to review.
5. Follow the README to set up the database, backend and frontend on your own computer.
