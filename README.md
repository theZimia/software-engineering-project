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

**Home, Menu and Categories**
- Animated home page: rotating dish plate, sliding dish strip, category photos and "আজকের পছন্দ" (today's picks) loaded from the database.
- Bangla canteen menu with 16 dishes in 5 categories (Breakfast, Lunch, Snacks, Desserts, Drinks).
- Light / dark mode and phone layout. Animations stop if the device asks for reduced motion.

**Students**
- Register with full name and student ID (`241400001` to `241400060`). The e-mail `<studentId>@easternuni.edu.bd` is generated automatically and the password is the student ID.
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
software-engineering-project/
├── README.md
├── FoodieGo/                 React + Vite frontend
│   ├── src/
│   │   ├── pages/            one file per page (+ pages/admin/)
│   │   ├── components/       Navbar, Footer, FoodCard, Receipt, ...
│   │   ├── css-folder/       stylesheets (global.css = shared colours)
│   │   ├── context/          login, cart, theme
│   │   ├── services/api.js   the only file that talks to the backend
│   │   ├── utils/            price/date formatting, category photos
│   │   └── App.jsx           routes
│   └── Docs/
├── backend/                  Express REST API
│   ├── controllers/  routes/  middleware/  config/
│   ├── public/food-images/   menu photos
│   └── uploads/              photos uploaded by the admin
└── database/
    ├── foodiego_db.sql       full database, including the Bangla menu
    └── add_bangla_menu.sql   adds only the menu to an existing database
```

## Prerequisites

- [Node.js](https://nodejs.org/) 18 or newer (includes npm)
- [XAMPP](https://www.apachefriends.org/) (MySQL/MariaDB + phpMyAdmin)
- [Git](https://git-scm.com/) and VS Code (recommended)

## 1. Database setup (XAMPP + phpMyAdmin)

1. In the XAMPP Control Panel start **MySQL** and **Apache**, then open <http://localhost/phpmyadmin>.
2. **New setup:** create a database named `foodiego_db`, select it, click **Import**, choose `database/foodiego_db.sql`.
3. **You already have `foodiego_db`:** select it, click **Import**, choose `database/add_bangla_menu.sql`. Your users and orders stay, and running it twice adds no duplicates.

## 2. Backend setup

```bash
cd backend
npm install
```

Create the settings file. Copy `.env.example` to a new file called `.env`
(Windows: `copy .env.example .env`   |   macOS/Linux: `cp .env.example .env`) and fill it in:

| Variable | Meaning |
|---|---|
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | Use your own MySQL port and password. XAMPP default: port `3306`, user `root`, empty password |
| `JWT_SECRET` | A long random text. Generate one: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `CLIENT_URL` | The website address, normally `http://localhost:5173` |

**Never commit `.env` to GitHub** (it is already in `.gitignore`).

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

## Login accounts

- **Admin:** `241400033`, `241400046` or `241400055` followed by `@easternuni.edu.bd`, password `admin`. `npm run seed:admin` resets these three accounts.
- **Student:** register with an ID from `241400001` to `241400060`. The password is the ID.

## How to test (manual checklist)

1. **Home:** text and plate animate in, the plate changes every 4 seconds, clicking a small photo changes the dish, the dish strip slides and pauses on hover.
2. **Menu:** 16 dishes with photos, search `khichuri` shows 2, each category button filters.
3. **Categories:** 5 cards; clicking one shows its dishes.
4. **Register** with a free ID such as `241400059`. ID `123` is rejected, and so is registering the same ID twice.
5. **Cart:** add, increase, decrease, remove. Refresh the page and the cart stays.
6. **Checkout:** confirm, check the receipt number and total, press **Print receipt** (only the receipt appears in the preview).
7. **My Orders:** the new order is listed.
8. **Student opens `/admin`:** "Access denied".
9. **Admin > Manage Food:** add a dish with a photo, edit its price, hide it (it leaves the menu), delete it.
10. **Admin > Orders:** search the student ID, mark paid and completed; dashboard and Sale Insights numbers change.
11. **Dark mode** and a **phone-width window:** text stays readable, no sideways scrolling.

**Code checks**

```bash
cd FoodieGo && npm run lint && npm run build
```

`backend/tests/api.test.js` is out of date (it uses student IDs that the current rules reject), so `npm test` fails.

## Demonstration-level student ID check

We do **not** have access to the university's student database, an e-mail verification service or OTP. FoodieGo therefore only checks that a student ID **has the right format** (currently `241400001` to `241400060`). The generated e-mail address is **not proof of enrolment**. To change the format, edit one place: `backend/config/studentRules.js` (the registration form reads the rule from the API).

## Documentation

- [API endpoints](FoodieGo/Docs/API.md)
- [Database design](FoodieGo/Docs/database.md)
- [Backend notes](FoodieGo/Docs/backend.md)
- [Frontend notes](FoodieGo/Docs/frontend.md)
- [Code walkthrough for the teacher demonstration](FoodieGo/Docs/code-walkthrough.md)

## Known limitations

- Student IDs are format-checked only (see above).
- The login token is kept in `localStorage` (simple, but a cookie with `HttpOnly` would be safer against XSS).
- There is no login attempt limit, password reset, e-mail or OTP.
- Admin cannot add new categories from the website (categories come from SQL); the admin can add, edit and delete food.
- Prices are shown in Bangladeshi Taka (৳). The sample prices are only demo values.
- A new category needs a `...-card.jpg` photo in `FoodieGo/src/assets/Category_img/`.
- The password equals the student ID and the admin password is `admin`. This is for the class demo only.

## Working with Git

Create your own feature branch, commit there, push that branch and open a Pull Request into `main`. Do not push directly to `main`. If the database structure changes, update the `.sql` files in `database/` in the same Pull Request.

---

**Project:** FoodieGo
**Course:** Software Engineering Laboratory (SWE Lab)
**Project type:** Academic mini project
