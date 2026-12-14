# Database design (MySQL / MariaDB)

Database name: `foodiego_db`. SQL files live in the top-level `database/` folder:

| File | When to use it |
|---|---|
| `database/schema.sql` | Clean install: creates the database and all tables. Safe to run again (nothing is dropped) |
| `database/seed.sql` | Demo categories and 18 demo foods. Safe to run again (existing rows are skipped) |
| `database/upgrade_old_dump.sql` | You already imported the old `FoodieGo/src/Database/foodiego_db.sql`: upgrades it in place, keeps all rows |

Admin accounts are **not** created in SQL. Use `npm run seed:admin` in the `backend` folder so no password ever lives in Git.

## Tables and relationships

```text
categories 1 ───< food_items 1 ───< order_items >─── 1 orders >─── 1 users
```

### users
| Column | Notes |
|---|---|
| `user_id` | primary key |
| `full_name`, `phone` | phone is optional and not used by the current screens |
| `email` | UNIQUE. Generated as `<student_id>@easternuni.edu.bd` for students |
| `student_id` | UNIQUE. The **login identifier**. Duplicate IDs are rejected by this key |
| `password_hash` | bcrypt hash (renamed from `password` in the old dump) |
| `role` | `customer` (student) or `admin`. Registration always writes `customer` |
| `created_at` | |

### categories
`category_id`, `category_name` (UNIQUE), `description`, `image` (file name inside `FoodieGo/public/category-images/`).

### food_items  (called `foods` in the old planning notes)
| Column | Notes |
|---|---|
| `food_id` | primary key |
| `category_id` | FK -> `categories` |
| `food_name`, `description` | `UNIQUE (category_id, food_name)` stops duplicate dishes in one category |
| `price` | `DECIMAL(10,2)`, `CHECK (price > 0)` |
| `image` | web path: `/food-images/x.jpg` (demo) or `/uploads/x.jpg` (admin upload) or `NULL` |
| `availability` | `1` = shown to students, `0` = hidden / sold out |
| `created_at`, `updated_at` | |

Index `(availability, category_id)` speeds up the menu query.

### orders  (one row = one receipt)
| Column | Notes |
|---|---|
| `order_id` | primary key |
| `user_id` | FK -> `users` |
| `order_number` | UNIQUE receipt number, format `FG-YYYYMMDD-<order_id padded to 4>` |
| `total_amount` | calculated by the server from `food_items.price` |
| `order_status` | `pending` (initial), `accepted`, `rejected`, `preparing`, `ready_for_pickup`, `completed`, `canceled` |
| `payment_status` | `unpaid` (initial) / `paid` - set by the cashier |
| `pickup_time` | kept from the old schema, not used now |
| `created_at` | order date and time on the receipt |

Indexes: `user_id`, `order_status`, `created_at`.

### order_items  (the lines on the receipt)
`order_item_id`, `order_id` (FK, `ON DELETE CASCADE`), `food_id` (FK, `ON DELETE SET NULL`), `food_name`, `quantity` (`CHECK > 0`), `unit_price`, `subtotal`.
`food_name`, `unit_price` and `subtotal` are **copied** at order time. So an old receipt stays correct when the admin renames, re-prices or deletes the food.

## How an order is saved (transaction)

```text
BEGIN
  SELECT prices + availability of the cart foods        -- the real prices
  INSERT INTO orders ...                                -- total from the database prices
  UPDATE orders SET order_number = 'FG-...'             -- needs the new order_id
  INSERT INTO order_items ...                           -- all lines
COMMIT                                                  -- on any error: ROLLBACK, nothing is saved
```

## Design decisions (differences from the old notes)

- The real SQL dump used the table name **`food_items`** (not `foods`) and has **no `branch`** column; `Docs/database.md` and `plan2.md` described a different design (delivery, riders, branches). We kept the real table names so teammates' databases still match. If branches are needed later, add a nullable `branch` column to `food_items`.
- Money columns are `DECIMAL`, and the server adds prices in whole paisa to avoid floating-point errors.
- Dates are stored and exchanged in UTC and displayed in the viewer's own time zone.
- The old dump contained plain-text passwords and real e-mail addresses/phone numbers of team members. The new seed contains no personal data. Run `npm run hash-passwords` once if you keep the old accounts.
