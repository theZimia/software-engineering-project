# Backend notes (Node.js + Express + MySQL)

> The old note said "PHP". The backend is **Node.js with Express** (JavaScript, ES modules).

## What happens when the browser calls the API

```text
browser  ->  server.js/app.js  ->  routes/*.js  ->  middleware (auth)  ->  controllers/*.js  ->  MySQL (config/db.js)
                                                                              |
browser  <-  JSON response  <------------------------- errorHandler.js <------+  (any error ends here)
```

| Folder / file | Responsibility |
|---|---|
| `server.js` | Starts the server, checks `.env` and the MySQL connection first |
| `app.js` | Builds the Express app: CORS, JSON body, picture folders, routes, error handler |
| `config/env.js` | Reads `.env` into one `env` object |
| `config/db.js` | The MySQL **connection pool** (`mysql2`) |
| `config/studentRules.js` | **Student-ID format, e-mail domain, password rules (the one place to change them)** |
| `config/orderRules.js` | Max quantity, allowed status values |
| `routes/` | Which URL + HTTP method goes to which controller function, and which middleware protects it |
| `middleware/auth.js` | `requireAuth` (valid JWT -> loads user) and `requireAdmin` (role must be admin) |
| `middleware/upload.js` | multer: accepts only JPG/PNG/WEBP up to 2 MB, random file names |
| `middleware/errorHandler.js` | Turns every error into `{ message, errors }` JSON; hides internal details |
| `controllers/authController.js` | register, login, me |
| `controllers/foodController.js` | public menu: foods, one food, categories |
| `controllers/orderController.js` | checkout (transaction), my orders, receipt |
| `controllers/adminController.js` | dashboard stats, order list, order status |
| `controllers/adminFoodController.js` | admin food CRUD + availability + picture handling |
| `utils/` | `money.js` (whole-paisa maths), `validators.js`, `httpError.js`, `foodSql.js` |
| `scripts/seedAdmin.js` | `npm run seed:admin` creates / resets the admin |
| `scripts/hashOldPasswords.js` | `npm run hash-passwords` converts old plain-text passwords |
| `tests/api.test.js` | `npm test` |

## Authentication and authorization in 6 steps

1. `POST /api/auth/register`: validate input -> generate e-mail -> `bcrypt.hash(password)` -> `INSERT` with role `customer`.
2. `POST /api/auth/login`: find the user by `student_id` -> `bcrypt.compare(typedPassword, storedHash)` -> create a **JWT** that contains only the user id.
3. The browser stores the token and sends `Authorization: Bearer <token>` with every request.
4. `requireAuth` verifies the signature and expiry, then **reloads the user from MySQL** (so the role is always current).
5. `requireAdmin` checks `req.user.role === 'admin'` (otherwise 403). `routes/adminRoutes.js` applies both with one line, so every admin route is protected.
6. React's `ProtectedRoute` only improves the user experience; the real security is steps 4-5.

## Why the checkout is safe

- The request contains only `{ foodId, quantity }`. Prices are read from `food_items` inside the transaction.
- Quantities must be whole numbers from 1 to 20; unavailable or deleted foods are refused (409 / 400).
- If saving any line fails, `ROLLBACK` removes the order, so no half-saved order exists (tested with a temporary MySQL trigger in `tests/api.test.js`).
- The receipt is built **after** `COMMIT`.

## Commands

```bash
npm install          # once
npm run dev          # start with auto-restart
npm start            # start normally
npm run seed:admin   # create/reset the admin
npm run hash-passwords
npm test             # API tests (needs MySQL + database/schema.sql + database/seed.sql)
```
