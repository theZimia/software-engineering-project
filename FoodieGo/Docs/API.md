# FoodieGo REST API

Base URL while developing: `http://localhost:5000` (the React app uses the same address through the Vite proxy).
All endpoints send and receive JSON, except the food create/update endpoints (they receive `multipart/form-data` because of the picture).

**Authentication:** protected endpoints need the header `Authorization: Bearer <token>`. The token is returned by *register* and *login*.

**Error format** (every error looks the same):

```json
{ "message": "Please fix the highlighted fields.", "errors": { "studentId": "Student ID must be exactly 9 digits (example: 241400055)." } }
```
`errors` is optional and only appears for form validation problems.
Status codes: `400` invalid input, `401` not logged in / bad token, `403` not an admin, `404` not found, `409` conflict (duplicate / unavailable), `500` server error.

## Public

| Method | URL | Purpose | Auth |
|---|---|---|---|
| GET | `/api/health` | Checks that the API and MySQL are alive | none |
| GET | `/api/auth/student-rules` | Student-ID format, e-mail domain and password rules (single source of truth for the registration form) | none |
| POST | `/api/auth/register` | Create a **student** account. Body: `fullName, studentId, password, confirmPassword`. The e-mail is generated; the role is always `customer`. Returns `{ token, user }` (201). 409 = duplicate student ID | none |
| POST | `/api/auth/login` | Log in. Body: `studentId, password`. Returns `{ token, user }`. Wrong ID or password both give 401 with the same message | none |
| GET | `/api/categories` | All categories with `foodCount` (number of available foods) | none |
| GET | `/api/foods?search=&category=` | **Available** foods. `search` = part of the name, `category` = category id | none |
| GET | `/api/foods/:id` | One available food | none |

## Logged-in users (student or admin)

| Method | URL | Purpose | Auth |
|---|---|---|---|
| GET | `/api/auth/me` | The logged-in user (used to check a saved token) | login |
| POST | `/api/orders` | **Checkout.** Body: `{ "items": [ { "foodId": 3, "quantity": 2 } ] }`. Prices are read from MySQL, never from the request. Saves the order + items in one transaction and returns the receipt (201). 400 invalid cart, 409 an item is unavailable | login |
| GET | `/api/orders/mine` | The student's own orders, newest first | login |
| GET | `/api/orders/:orderNumber` | One receipt, e.g. `FG-20261214-0042`. Only the owner or an admin; otherwise 404 | login (owner or admin) |

Receipt shape:

```json
{ "order": {
    "orderNumber": "FG-20261214-0042", "status": "pending", "paymentStatus": "unpaid",
    "createdAt": "2026-12-14T09:30:00.000Z",
    "student": { "fullName": "Rafi Ahmed", "studentId": "241400055" },
    "items": [ { "foodName": "Plain Paratha", "quantity": 2, "unitPrice": 25, "subtotal": 50 } ],
    "totalAmount": 50 } }
```

## Admin only (`requireAuth` + `requireAdmin`; students get 403)

| Method | URL | Purpose | Auth |
|---|---|---|---|
| GET | `/api/admin/stats` | Dashboard numbers: total/pending orders, total/available foods, total order value, collected amount | admin |
| GET | `/api/admin/foods?search=&category=` | **All** foods, including unavailable ones | admin |
| POST | `/api/admin/foods` | Add food. Form fields: `name, description, price, categoryId, available, image` (picture optional, JPG/PNG/WEBP, max 2 MB) | admin |
| PUT | `/api/admin/foods/:id` | Edit food (same fields; leave `image` out to keep the old picture) | admin |
| PATCH | `/api/admin/foods/:id/availability` | Body `{ "available": true/false }` - quick show/hide | admin |
| DELETE | `/api/admin/foods/:id` | Delete food. Old receipts keep their copied name and price | admin |
| GET | `/api/admin/orders?status=&search=` | Orders (max 200). `search` matches receipt number or student ID | admin |
| PATCH | `/api/admin/orders/:id` | Body `{ "status": "completed", "paymentStatus": "paid" }` (either field optional) | admin |

Order statuses: `pending, accepted, rejected, preparing, ready_for_pickup, completed, canceled`. Payment statuses: `unpaid, paid`.

## Static files

| URL | Content |
|---|---|
| `/food-images/<file>` | Demo food photos (`backend/public/food-images`) |
| `/uploads/<file>` | Pictures uploaded by the admin (`backend/uploads`) |
