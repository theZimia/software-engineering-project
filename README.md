# FoodieGo - University Food Ordering System

FoodieGo is a food ordering website for **Eastern University** students.
A student chooses food from the canteen menu, checks out, and gets a **receipt** (with a unique receipt number) on the phone or computer. The student **prints the receipt or shows it on the phone**, takes it to the **cashier**, and the cashier checks the order and collects the money.

> **This is NOT an online payment system.** No payment gateway is used. Money is collected in person at the cashier.

## Team Members

| No. | Name | Student ID |
|:---:|---|---|
| 1 | Ahmed Musa Al Galib | 241400046 |
| 2 | Umme Salma Zimia | 241400055 |
| 3 | Tamanna Ahmed Tasin | 241400033 |

## Features

**Students**
- Register with Full name, Student ID and password (the university-style e-mail `<studentId>@easternuni.edu.bd` is generated automatically) and log in with Student ID + password.
- Browse the menu, search food by name, filter by category.
- Shopping cart: add, remove, increase / decrease quantity, subtotals, total, empty-cart message.
- Checkout confirmation, then a receipt: unique receipt number, student name and ID, date and time, items, quantities, unit prices, subtotals, grand total, status **Pending**.
- **Print receipt** button (`window.print()` with dedicated print CSS) and a phone-friendly receipt layout.
- "My Orders" history.

**Admin / cashier**
- Dashboard: total orders, pending orders, food items, total order value, amount collected (all calculated by MySQL).
- Manage Food: add, edit, delete (with confirmation), change name / description / price / category / picture, mark available or unavailable.
- Orders: search by receipt number or student ID, open any receipt, change status, mark **paid & completed** after collecting the money.

**Security**
- Passwords are hashed with **bcrypt**; login uses **JWT**.
- Every input is validated again on the **server**; SQL uses parameters (no SQL injection).
- Prices and availability are re-read from MySQL when an order is saved; the browser never sends prices.
- The order and its items are saved in **one database transaction**.
- Admin API routes are protected on the server (`requireAuth` + `requireAdmin`), not only hidden in React.
- Nobody can choose the admin role while registering. The admin is created with a seed script.

## Technology

| Part | Technology |
|---|---|
| Frontend | React (JavaScript / JSX), React Router, Vite, plain CSS, lucide-react icons |
| Backend | Node.js, Express |
| Database | MySQL / MariaDB (XAMPP + phpMyAdmin) through `mysql2` |
| Auth | `bcrypt` (password hashing) + `jsonwebtoken` (JWT) |
| Uploads | `multer` (food pictures) |
| API style | REST + JSON, called from React with `fetch` |

## Project Structure

```text
software-engineering-project/        (the Git repository)
├── README.md                        <- you are here
├── CHANGES.md                       <- what changed in this version (for the Pull Request review)
├── FoodieGo/                        <- React + Vite frontend (stays in its original place)
│   ├── public/                      static files (favicon, category photos)
│   ├── src/
│   │   ├── components/              reusable parts (Navbar, Footer, FoodCard, Receipt, ...)
│   │   ├── context/                 AuthContext (login state), CartContext (shopping cart)
│   │   ├── hooks/                   useApi (shared "load data from the API" hook)
│   │   ├── pages/                   one file per page (+ pages/admin/)
│   │   ├── services/api.js          the ONLY file that talks to the backend
│   │   ├── utils/format.js          price / date formatting
│   │   ├── css folder/              stylesheets (global.css = shared styles)
│   │   ├── App.jsx                  routes (which URL shows which page)
│   │   └── main.jsx
│   ├── Docs/                        API.md, database.md, backend.md, frontend.md, code-walkthrough.md
│   └── vite.config.js               includes the dev proxy to the backend
├── backend/                         <- Express REST API
│   ├── config/                      db.js, env.js, studentRules.js, orderRules.js, paths.js
│   ├── controllers/                 the logic of every endpoint
│   ├── middleware/                  auth.js (JWT + admin check), upload.js, errorHandler.js
│   ├── routes/                      URL -> controller wiring
│   ├── utils/                       small helpers (money, validators, errors)
│   ├── scripts/                     seedAdmin.js, hashOldPasswords.js
│   ├── tests/api.test.js            automated API tests
│   ├── public/food-images/          demo food photos
│   ├── uploads/                     photos uploaded by the admin
│   ├── app.js  server.js
│   └── .env.example
└── database/
    ├── schema.sql                   creates the database + tables (clean install)
    ├── seed.sql                     demo categories + demo food
    └── upgrade_old_dump.sql         upgrades the OLD team database without losing data
```

## Prerequisites

- [Node.js](https://nodejs.org/) 18 or newer (includes npm)
- [XAMPP](https://www.apachefriends.org/) (MySQL/MariaDB + phpMyAdmin)
- [Git](https://git-scm.com/) and VS Code (recommended)

## 1. Database setup (XAMPP + phpMyAdmin)

1. Open the **XAMPP Control Panel** and **Start** `MySQL` (and `Apache`, which phpMyAdmin needs).
2. Open <http://localhost/phpmyadmin>.

### Option A - new database (most people)

1. Click the **Import** tab at the top (do not select a database first).
2. Choose `database/schema.sql` -> **Import**. It creates the database `foodiego_db` and all tables.
3. Click **Import** again, choose `database/seed.sql` -> **Import**. This adds the demo categories and 18 demo foods.

### Option B - you already imported the OLD `foodiego_db.sql`

Your data is kept. Do **not** run `schema.sql`.

1. Select the `foodiego_db` database -> **SQL** tab -> paste the contents of `database/upgrade_old_dump.sql` -> **Go** (run it once).
2. (Optional) import `database/seed.sql` for the demo canteen menu.
3. The old dump stored passwords as plain text. After the backend is set up (step 2 below) run `npm run hash-passwords` inside `backend/` to convert them to bcrypt hashes.

> To start again from zero: in phpMyAdmin drop the `foodiego_db` database and repeat Option A.
> Each team member uses a separate local database. Everybody must use the same SQL files.

## 2. Backend setup

```bash
cd backend
npm install
```

Create the settings file. Copy `.env.example` to a new file called `.env`
(Windows: `copy .env.example .env`   |   macOS/Linux: `cp .env.example .env`) and fill it in:

| Variable | Meaning |
|---|---|
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | MySQL connection. XAMPP default: `localhost`, `3306`, `root`, *(empty password)*, `foodiego_db` |
| `JWT_SECRET` | A long random text. Generate one: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `CLIENT_URL` | The website address, normally `http://localhost:5173` |
| `ADMIN_STUDENT_ID`, `ADMIN_NAME`, `ADMIN_PASSWORD` | Used only to create the admin (next step) |

**Never commit `.env` to GitHub** (it is already in `.gitignore`).

Create the **admin account** (safe seed, there is no public admin signup):

```bash
npm run seed:admin
```

Start the API:

```bash
npm run dev        # restarts automatically when you edit a file
# or: npm start
```

You should see `MySQL connected` and `FoodieGo API running on http://localhost:5000`.
Quick check in the browser: <http://localhost:5000/api/health>

## 3. Frontend setup

Open a **second terminal**:

```bash
cd FoodieGo
npm install
npm run dev
```

Open <http://localhost:5173/>. While developing, Vite forwards `/api`, `/uploads` and `/food-images` to the backend on port 5000 (see `FoodieGo/vite.config.js`), so no extra configuration is needed.
(If the backend is hosted somewhere else, copy `FoodieGo/.env.example` to `.env` and set `VITE_API_URL`.)

## How to log in as the admin

On the normal login page use the `ADMIN_STUDENT_ID` (default `admin`) and the `ADMIN_PASSWORD` you wrote in `backend/.env`. After login an **Admin Panel** link appears in the navbar.
To change the admin password: edit `ADMIN_PASSWORD` in `.env` and run `npm run seed:admin` again.

## How to test (manual checklist)

**Registration and login**
1. Click **Register**. Enter a name, a 9-digit student ID such as `241400055`, a password with letters and numbers, and confirm it. The generated e-mail `241400055@easternuni.edu.bd` is shown automatically.
2. Try an ID like `123` or different passwords - you get error messages. After a successful registration you are logged in.
3. Log out, then try to register the same ID again - it is rejected. Try a wrong password at login - it is rejected.

**Ordering and receipt**
4. Open **Menu**, search `tea`, filter by a category, add food, change quantities in the **Cart**.
5. **Proceed to checkout** -> **Confirm order & get receipt**.
6. The receipt page shows the receipt number (e.g. `FG-20261214-0001`), your name and ID, items, quantities, prices, total and status *Pending*.
7. Press **Print receipt**. In the print preview only the receipt must appear (no navbar, footer or buttons). On a phone, open the same page - the receipt is laid out for a small screen.

**Admin**
8. Log in as admin -> **Manage Food**: add a food with a picture, edit its price, switch it unavailable, delete it (a confirmation box appears).
9. **Orders**: search the student ID, open the receipt, press **Mark paid & completed**. The dashboard numbers update.
10. Log in as a normal student and open `/admin` - you see "Access denied" (and the API itself answers 403).

**Automated checks**

```bash
cd backend  && npm test          # 39 API tests against your real MySQL (needs database + seed imported)
cd FoodieGo && npm run lint      # code check
cd FoodieGo && npm run build     # production build
```
The backend test creates temporary test users/foods and removes them again; it never touches real students.

## Demonstration-level student ID check

We do **not** have access to the university's student database, an e-mail verification service or OTP. FoodieGo therefore only checks that a student ID **has the right format** (default: exactly 9 digits). The generated e-mail address is **not proof of enrolment**. To change the format, edit one place: `backend/config/studentRules.js` (the registration form reads the rule from the API).

## Documentation

- [API endpoints](FoodieGo/Docs/API.md)
- [Database design](FoodieGo/Docs/database.md)
- [Backend notes](FoodieGo/Docs/backend.md)
- [Frontend notes](FoodieGo/Docs/frontend.md)
- [Code walkthrough for the teacher demonstration](FoodieGo/Docs/code-walkthrough.md)
- [What changed in this version](CHANGES.md)

## Known limitations

- Student IDs are format-checked only (see above).
- The login token is kept in `localStorage` (simple, but a cookie with `HttpOnly` would be safer against XSS).
- There is no login attempt limit, password reset, e-mail or OTP.
- Admin cannot add new categories from the website (categories come from SQL); the admin can add, edit and delete food.
- Prices are shown in Bangladeshi Taka (৳). The sample prices are only demo values.
- Only the five demo categories have cover photos; categories from the old dump (Burger, Pizza...) show a plate icon.

## Working with Git

Create your own feature branch, commit there, push that branch and open a Pull Request into `main`. Do not push directly to `main`. If the database structure changes, update the `.sql` files in `database/` in the same Pull Request.

---

**Project:** FoodieGo
**Course:** Software Engineering Laboratory (SWE Lab)
**Project type:** Academic mini project
