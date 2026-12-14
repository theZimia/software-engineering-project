// tests/api.test.js     Run with:  npm test
// ------------------------------------------------------------------
// Automated end-to-end tests of the REST API against the REAL MySQL database.
// Requirements: MySQL is running, database/schema.sql + database/seed.sql are imported.
// The test starts its own temporary server, creates a few test users (student IDs
// 999000001, 999000002 and a test admin) and deletes everything it created at the end.
// It never touches your real students or admin.
// ------------------------------------------------------------------

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';
import bcrypt from 'bcrypt';

// The secret is only needed so the server can sign tokens during the test.
process.env.JWT_SECRET ||= 'test-only-secret-not-for-real-use-123456';

// Imported AFTER setting the secret (static imports would run before it).
const { default: app } = await import('../app.js');
const { pool } = await import('../config/db.js');
const { UPLOADS_DIR } = await import('../config/paths.js');

const STUDENT_A = '999000001';
const STUDENT_B = '999000002';
const TEST_ADMIN_ID = 'test-admin-999';
const PASSWORD = 'Passw0rd1';
const TEST_FOOD_PREFIX = 'ZZ Test';

// 1x1 transparent PNG, used to test picture uploads
const TINY_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
  'base64'
);

let server;
let baseUrl;
let tokenA;
let tokenB;
let adminToken;

// Small helper: calls the API and returns { status, data }.
async function api(method, url, { token, body, form } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  let payload;
  if (form) {
    payload = form; // fetch sets the multipart header itself
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }
  const response = await fetch(baseUrl + url, { method, headers, body: payload });
  const text = await response.text();
  let data = null;
  try {
    data = JSON.parse(text);
  } catch {
    /* not JSON */
  }
  return { status: response.status, data };
}

async function foodByName(name) {
  const [rows] = await pool.execute('SELECT food_id, price, availability FROM food_items WHERE food_name = ?', [name]);
  return rows[0];
}

// Removes everything this test file may have created (also from an earlier crashed run).
async function cleanUp() {
  const ids = [STUDENT_A, STUDENT_B, TEST_ADMIN_ID];
  await pool.query(
    'DELETE FROM orders WHERE user_id IN (SELECT user_id FROM (SELECT user_id FROM users WHERE student_id IN (?)) t)',
    [ids]
  );
  await pool.query('DELETE FROM users WHERE student_id IN (?)', [ids]);
  await pool.execute('DELETE FROM food_items WHERE food_name LIKE ?', [`${TEST_FOOD_PREFIX}%`]);
  await pool.query('DROP TRIGGER IF EXISTS trg_foodiego_test_fail');
}

before(async () => {
  await cleanUp();
  server = app.listen(0); // port 0 = pick any free port
  baseUrl = `http://127.0.0.1:${server.address().port}`;

  // A temporary admin is inserted straight into the database (there is no public admin signup).
  const hash = await bcrypt.hash(PASSWORD, 4);
  await pool.execute(
    "INSERT INTO users (full_name, email, student_id, password_hash, role) VALUES ('Test Admin', 'test-admin@foodiego.local', ?, ?, 'admin')",
    [TEST_ADMIN_ID, hash]
  );
});

after(async () => {
  await cleanUp();
  await new Promise((resolve) => server.close(resolve));
  await pool.end();
});

describe('health and public data', () => {
  it('reports that the API and MySQL are alive', async () => {
    const { status, data } = await api('GET', '/api/health');
    assert.equal(status, 200);
    assert.equal(data.database, 'connected');
  });

  it('shares the student-ID rules from the single config file', async () => {
    const { status, data } = await api('GET', '/api/auth/student-rules');
    assert.equal(status, 200);
    assert.equal(new RegExp(data.studentIdPattern).test('241400055'), true);
    assert.equal(new RegExp(data.studentIdPattern).test('12345'), false);
    assert.equal(data.emailDomain, 'easternuni.edu.bd');
  });

  it('lists categories with the number of available foods', async () => {
    const { data } = await api('GET', '/api/categories');
    const names = data.categories.map((category) => category.name);
    assert.ok(names.includes('Breakfast') && names.includes('Lunch'));
    assert.ok(data.categories.every((category) => typeof category.foodCount === 'number'));
  });
});

describe('food browsing', () => {
  it('returns only available foods', async () => {
    const { data } = await api('GET', '/api/foods');
    assert.ok(data.foods.length > 0);
    assert.ok(data.foods.every((food) => food.available === true));
    assert.ok(!data.foods.some((food) => food.name === 'Cold Coffee'), 'unavailable food must be hidden');
  });

  it('searches by name (case-insensitive)', async () => {
    const { data } = await api('GET', '/api/foods?search=PARATHA');
    assert.ok(data.foods.length >= 1);
    assert.ok(data.foods.every((food) => food.name.toLowerCase().includes('paratha')));
  });

  it('treats % in a search as plain text, not a wildcard', async () => {
    const { data } = await api('GET', '/api/foods?search=%25');
    assert.equal(data.foods.length, 0);
  });

  it('filters by category', async () => {
    const { data: categories } = await api('GET', '/api/categories');
    const lunch = categories.categories.find((category) => category.name === 'Lunch');
    const { data } = await api('GET', `/api/foods?category=${lunch.id}`);
    assert.ok(data.foods.length >= 1);
    assert.ok(data.foods.every((food) => food.categoryName === 'Lunch'));
  });

  it('rejects an invalid category value', async () => {
    const { status } = await api('GET', '/api/foods?category=abc');
    assert.equal(status, 400);
  });
});

describe('student registration and login', () => {
  it('rejects a badly formatted student ID and mismatched passwords', async () => {
    const { status, data } = await api('POST', '/api/auth/register', {
      body: { fullName: 'T', studentId: '123', password: PASSWORD, confirmPassword: 'different1' },
    });
    assert.equal(status, 400);
    assert.ok(data.errors.fullName && data.errors.studentId && data.errors.confirmPassword);
  });

  it('rejects weak passwords', async () => {
    const { status, data } = await api('POST', '/api/auth/register', {
      body: { fullName: 'Test Student', studentId: STUDENT_A, password: 'abcdefgh', confirmPassword: 'abcdefgh' },
    });
    assert.equal(status, 400);
    assert.ok(data.errors.password);
  });

  it('registers a student: email is generated, role is customer, no password in the response', async () => {
    const { status, data } = await api('POST', '/api/auth/register', {
      body: { fullName: 'Test Student A', studentId: STUDENT_A, password: PASSWORD, confirmPassword: PASSWORD },
    });
    assert.equal(status, 201);
    assert.equal(data.user.email, `${STUDENT_A}@easternuni.edu.bd`);
    assert.equal(data.user.role, 'customer');
    assert.ok(data.token);
    assert.ok(!JSON.stringify(data).includes('password'), 'response must not contain password fields');
    tokenA = data.token;
  });

  it('stores a bcrypt hash, never the plain password', async () => {
    const [rows] = await pool.execute('SELECT password_hash FROM users WHERE student_id = ?', [STUDENT_A]);
    assert.ok(rows[0].password_hash.startsWith('$2'));
    assert.notEqual(rows[0].password_hash, PASSWORD);
  });

  it('rejects a duplicate student ID', async () => {
    const { status, data } = await api('POST', '/api/auth/register', {
      body: { fullName: 'Someone Else', studentId: STUDENT_A, password: PASSWORD, confirmPassword: PASSWORD },
    });
    assert.equal(status, 409);
    assert.ok(data.errors.studentId);
  });

  it('ignores a role sent in the registration body (no self-made admins)', async () => {
    const { status, data } = await api('POST', '/api/auth/register', {
      body: { fullName: 'Test Student B', studentId: STUDENT_B, password: PASSWORD, confirmPassword: PASSWORD, role: 'admin' },
    });
    assert.equal(status, 201);
    assert.equal(data.user.role, 'customer');
    tokenB = data.token;
  });

  it('logs in with valid credentials', async () => {
    const { status, data } = await api('POST', '/api/auth/login', { body: { studentId: STUDENT_A, password: PASSWORD } });
    assert.equal(status, 200);
    assert.equal(data.user.studentId, STUDENT_A);
    assert.ok(!('password_hash' in data.user));
  });

  it('rejects a wrong password and an unknown ID with the same message', async () => {
    const wrongPassword = await api('POST', '/api/auth/login', { body: { studentId: STUDENT_A, password: 'WrongPass1' } });
    const unknownId = await api('POST', '/api/auth/login', { body: { studentId: '000000000', password: PASSWORD } });
    assert.equal(wrongPassword.status, 401);
    assert.equal(unknownId.status, 401);
    assert.equal(wrongPassword.data.message, unknownId.data.message);
  });

  it('protects /api/auth/me', async () => {
    assert.equal((await api('GET', '/api/auth/me')).status, 401);
    assert.equal((await api('GET', '/api/auth/me', { token: 'garbage.token.value' })).status, 401);
    const { status, data } = await api('GET', '/api/auth/me', { token: tokenA });
    assert.equal(status, 200);
    assert.equal(data.user.studentId, STUDENT_A);
  });
});

describe('checkout and receipts', () => {
  let receiptNumber;

  it('requires login to place an order', async () => {
    const { status } = await api('POST', '/api/orders', { body: { items: [{ foodId: 1, quantity: 1 }] } });
    assert.equal(status, 401);
  });

  it('rejects an empty cart and invalid quantities', async () => {
    const paratha = await foodByName('Plain Paratha');
    assert.equal((await api('POST', '/api/orders', { token: tokenA, body: { items: [] } })).status, 400);
    for (const quantity of [0, -1, 1.5, 21, 'abc', null]) {
      const { status } = await api('POST', '/api/orders', {
        token: tokenA,
        body: { items: [{ foodId: paratha.food_id, quantity }] },
      });
      assert.equal(status, 400, `quantity ${quantity} should be rejected`);
    }
  });

  it('calculates the total from DATABASE prices and ignores prices sent by the browser', async () => {
    const paratha = await foodByName('Plain Paratha'); // 25.00
    const dal = await foodByName('Dal Soup'); // 40.00
    const { status, data } = await api('POST', '/api/orders', {
      token: tokenA,
      body: {
        total: 1, // forged
        items: [
          { foodId: paratha.food_id, quantity: 2, price: 1 }, // forged price
          { foodId: dal.food_id, quantity: 1, price: 1 },
        ],
      },
    });
    assert.equal(status, 201);
    const expected = 2 * paratha.price + dal.price;
    assert.equal(data.order.totalAmount, expected);
    assert.equal(data.order.status, 'pending');
    assert.equal(data.order.paymentStatus, 'unpaid');
    assert.match(data.order.orderNumber, /^FG-\d{8}-\d{4}$/);
    assert.equal(data.order.student.studentId, STUDENT_A);
    assert.equal(data.order.items.length, 2);
    assert.equal(data.order.items[0].subtotal, 2 * paratha.price);
    receiptNumber = data.order.orderNumber;
  });

  it('saved the order and its items in MySQL', async () => {
    const [orders] = await pool.execute('SELECT order_id, total_amount FROM orders WHERE order_number = ?', [receiptNumber]);
    assert.equal(orders.length, 1);
    const [items] = await pool.execute('SELECT COUNT(*) AS n FROM order_items WHERE order_id = ?', [orders[0].order_id]);
    assert.equal(items[0].n, 2);
  });

  it('merges the same food sent twice into one line', async () => {
    const paratha = await foodByName('Plain Paratha');
    const { data } = await api('POST', '/api/orders', {
      token: tokenA,
      body: { items: [{ foodId: paratha.food_id, quantity: 1 }, { foodId: paratha.food_id, quantity: 2 }] },
    });
    assert.equal(data.order.items.length, 1);
    assert.equal(data.order.items[0].quantity, 3);
  });

  it('refuses unavailable and non-existing foods without saving anything', async () => {
    const [before] = await pool.execute('SELECT COUNT(*) AS n FROM orders');
    const coffee = await foodByName('Cold Coffee'); // seeded as unavailable
    const paratha = await foodByName('Plain Paratha');

    const unavailable = await api('POST', '/api/orders', {
      token: tokenA,
      body: { items: [{ foodId: paratha.food_id, quantity: 1 }, { foodId: coffee.food_id, quantity: 1 }] },
    });
    assert.equal(unavailable.status, 409);
    assert.match(unavailable.data.message, /Cold Coffee/);

    const missing = await api('POST', '/api/orders', {
      token: tokenA,
      body: { items: [{ foodId: paratha.food_id, quantity: 1 }, { foodId: 99999999, quantity: 1 }] },
    });
    assert.equal(missing.status, 400);

    const [after] = await pool.execute('SELECT COUNT(*) AS n FROM orders');
    assert.equal(after[0].n, before[0].n, 'no partial order may be saved');
  });

  it('rolls the whole order back when saving an order line fails (transaction)', async () => {
    // We install a temporary trigger that makes the order_items INSERT fail for one special food.
    // The orders row is inserted FIRST, so this proves the transaction really undoes it.
    const [categoryRows] = await pool.execute('SELECT category_id FROM categories LIMIT 1');
    await pool.execute('INSERT INTO food_items (category_id, food_name, price) VALUES (?, ?, 10)', [
      categoryRows[0].category_id,
      `${TEST_FOOD_PREFIX} Rollback`,
    ]);
    await pool.query('DROP TRIGGER IF EXISTS trg_foodiego_test_fail');
    await pool.query(`CREATE TRIGGER trg_foodiego_test_fail BEFORE INSERT ON order_items FOR EACH ROW
      BEGIN
        IF NEW.food_name = '${TEST_FOOD_PREFIX} Rollback' THEN
          SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'forced failure for the rollback test';
        END IF;
      END`);

    const food = await foodByName(`${TEST_FOOD_PREFIX} Rollback`);
    const [ordersBefore] = await pool.execute('SELECT COUNT(*) AS n FROM orders');
    const { status } = await api('POST', '/api/orders', {
      token: tokenA,
      body: { items: [{ foodId: food.food_id, quantity: 1 }] },
    });
    const [ordersAfter] = await pool.execute('SELECT COUNT(*) AS n FROM orders');
    await pool.query('DROP TRIGGER IF EXISTS trg_foodiego_test_fail');

    assert.equal(status, 500);
    assert.equal(ordersAfter[0].n, ordersBefore[0].n, 'the orders row must have been rolled back');
  });

  it('lets the owner open a receipt but hides it from other students', async () => {
    const own = await api('GET', `/api/orders/${receiptNumber}`, { token: tokenA });
    assert.equal(own.status, 200);
    assert.equal(own.data.order.orderNumber, receiptNumber);
    assert.ok(!('ownerId' in own.data.order));

    const stranger = await api('GET', `/api/orders/${receiptNumber}`, { token: tokenB });
    assert.equal(stranger.status, 404);
    assert.equal((await api('GET', `/api/orders/${receiptNumber}`)).status, 401);
  });

  it('lists only my own orders', async () => {
    const mine = await api('GET', '/api/orders/mine', { token: tokenA });
    assert.ok(mine.data.orders.length >= 2);
    const others = await api('GET', '/api/orders/mine', { token: tokenB });
    assert.equal(others.data.orders.length, 0);
  });
});

describe('admin protection', () => {
  const adminUrls = [
    ['GET', '/api/admin/stats'],
    ['GET', '/api/admin/foods'],
    ['GET', '/api/admin/orders'],
    ['POST', '/api/admin/foods'],
    ['DELETE', '/api/admin/foods/1'],
    ['PATCH', '/api/admin/orders/1'],
  ];

  it('rejects requests without a token (401)', async () => {
    for (const [method, url] of adminUrls) {
      assert.equal((await api(method, url)).status, 401, `${method} ${url}`);
    }
  });

  it('rejects ordinary student accounts (403)', async () => {
    for (const [method, url] of adminUrls) {
      assert.equal((await api(method, url, { token: tokenA })).status, 403, `${method} ${url}`);
    }
  });

  it('lets the admin log in', async () => {
    const { status, data } = await api('POST', '/api/auth/login', { body: { studentId: TEST_ADMIN_ID, password: PASSWORD } });
    assert.equal(status, 200);
    assert.equal(data.user.role, 'admin');
    adminToken = data.token;
  });
});

describe('admin dashboard and food management', () => {
  let createdFood;
  let categoryId;

  it('shows statistics that match the database', async () => {
    const { status, data } = await api('GET', '/api/admin/stats', { token: adminToken });
    assert.equal(status, 200);
    const [[orders]] = await pool.query('SELECT COUNT(*) AS n FROM orders');
    const [[pending]] = await pool.query("SELECT COUNT(*) AS n FROM orders WHERE order_status = 'pending'");
    const [[foods]] = await pool.query('SELECT COUNT(*) AS n FROM food_items');
    assert.equal(data.stats.totalOrders, orders.n);
    assert.equal(data.stats.pendingOrders, pending.n);
    assert.equal(data.stats.totalFoods, foods.n);
  });

  it('validates the add-food form', async () => {
    const form = new FormData();
    form.append('name', 'x');
    form.append('price', '-5');
    form.append('categoryId', '99999');
    const { status, data } = await api('POST', '/api/admin/foods', { token: adminToken, form });
    assert.equal(status, 400);
    assert.ok(data.errors.name && data.errors.price && data.errors.categoryId);
  });

  it('adds a food with a picture', async () => {
    const { data: categories } = await api('GET', '/api/categories');
    categoryId = categories.categories[0].id;

    const form = new FormData();
    form.append('name', `${TEST_FOOD_PREFIX} Burger`);
    form.append('description', 'Created by the automated test');
    form.append('price', '99.50');
    form.append('categoryId', String(categoryId));
    form.append('available', 'true');
    form.append('image', new Blob([TINY_PNG], { type: 'image/png' }), 'tiny.png');

    const { status, data } = await api('POST', '/api/admin/foods', { token: adminToken, form });
    assert.equal(status, 201);
    assert.equal(data.food.price, 99.5);
    assert.match(data.food.image, /^\/uploads\/[0-9a-f]{32}\.png$/);
    assert.ok(fs.existsSync(path.join(UPLOADS_DIR, path.basename(data.food.image))), 'picture file saved');
    createdFood = data.food;

    // it is visible to students right away
    const list = await api('GET', `/api/foods?search=${encodeURIComponent(`${TEST_FOOD_PREFIX} Burger`)}`);
    assert.equal(list.data.foods.length, 1);
  });

  it('rejects the same food name twice in one category', async () => {
    const form = new FormData();
    form.append('name', `${TEST_FOOD_PREFIX} Burger`);
    form.append('price', '10');
    form.append('categoryId', String(categoryId));
    const { status } = await api('POST', '/api/admin/foods', { token: adminToken, form });
    assert.equal(status, 409);
  });

  it('rejects files that are not JPG/PNG/WEBP pictures', async () => {
    const form = new FormData();
    form.append('name', `${TEST_FOOD_PREFIX} Bad File`);
    form.append('price', '10');
    form.append('categoryId', String(categoryId));
    form.append('image', new Blob(['alert(1)'], { type: 'text/javascript' }), 'hack.js');
    const { status } = await api('POST', '/api/admin/foods', { token: adminToken, form });
    assert.equal(status, 400);
  });

  it('edits name, price and description and keeps the picture', async () => {
    const form = new FormData();
    form.append('name', `${TEST_FOOD_PREFIX} Burger Deluxe`);
    form.append('description', 'Edited');
    form.append('price', '120');
    form.append('categoryId', String(categoryId));
    form.append('available', 'true');
    const { status, data } = await api('PUT', `/api/admin/foods/${createdFood.id}`, { token: adminToken, form });
    assert.equal(status, 200);
    assert.equal(data.food.name, `${TEST_FOOD_PREFIX} Burger Deluxe`);
    assert.equal(data.food.price, 120);
    assert.equal(data.food.image, createdFood.image);
  });

  it('replacing the picture deletes the old uploaded file', async () => {
    const oldFile = path.join(UPLOADS_DIR, path.basename(createdFood.image));
    const form = new FormData();
    form.append('name', `${TEST_FOOD_PREFIX} Burger Deluxe`);
    form.append('price', '120');
    form.append('categoryId', String(categoryId));
    form.append('image', new Blob([TINY_PNG], { type: 'image/png' }), 'second.png');
    const { status, data } = await api('PUT', `/api/admin/foods/${createdFood.id}`, { token: adminToken, form });
    assert.equal(status, 200);
    assert.notEqual(data.food.image, createdFood.image);
    await new Promise((resolve) => setTimeout(resolve, 100)); // file removal is asynchronous
    assert.equal(fs.existsSync(oldFile), false);
    createdFood = data.food;
  });

  it('hides a food from students when marked unavailable', async () => {
    const off = await api('PATCH', `/api/admin/foods/${createdFood.id}/availability`, {
      token: adminToken,
      body: { available: false },
    });
    assert.equal(off.data.food.available, false);
    const publicList = await api('GET', `/api/foods?search=${encodeURIComponent(TEST_FOOD_PREFIX)}`);
    assert.ok(!publicList.data.foods.some((food) => food.id === createdFood.id));
    const adminList = await api('GET', `/api/admin/foods?search=${encodeURIComponent(TEST_FOOD_PREFIX)}`, { token: adminToken });
    assert.ok(adminList.data.foods.some((food) => food.id === createdFood.id), 'admin still sees it');
  });

  it('deletes a food, its picture file, but keeps old receipts intact', async () => {
    // Order the food first, then delete it: the receipt must survive.
    await api('PATCH', `/api/admin/foods/${createdFood.id}/availability`, { token: adminToken, body: { available: true } });
    const ordered = await api('POST', '/api/orders', {
      token: tokenB,
      body: { items: [{ foodId: createdFood.id, quantity: 2 }] },
    });
    assert.equal(ordered.status, 201);

    const picture = path.join(UPLOADS_DIR, path.basename(createdFood.image));
    const deleted = await api('DELETE', `/api/admin/foods/${createdFood.id}`, { token: adminToken });
    assert.equal(deleted.status, 200);
    await new Promise((resolve) => setTimeout(resolve, 100));
    assert.equal(fs.existsSync(picture), false);
    assert.equal((await api('DELETE', `/api/admin/foods/${createdFood.id}`, { token: adminToken })).status, 404);

    const receipt = await api('GET', `/api/orders/${ordered.data.order.orderNumber}`, { token: tokenB });
    assert.equal(receipt.status, 200);
    assert.equal(receipt.data.order.items[0].foodName, `${TEST_FOOD_PREFIX} Burger Deluxe`);
    assert.equal(receipt.data.order.totalAmount, 240);
  });

  it('lets the admin (cashier) search orders, open any receipt and mark an order paid', async () => {
    const list = await api('GET', `/api/admin/orders?search=${STUDENT_A}`, { token: adminToken });
    assert.ok(list.data.orders.length >= 1);
    const order = list.data.orders[0];

    const receipt = await api('GET', `/api/orders/${order.orderNumber}`, { token: adminToken });
    assert.equal(receipt.status, 200, 'admin can open any student receipt');

    const bad = await api('PATCH', `/api/admin/orders/${order.id}`, { token: adminToken, body: { status: 'hacked' } });
    assert.equal(bad.status, 400);

    const ok = await api('PATCH', `/api/admin/orders/${order.id}`, {
      token: adminToken,
      body: { status: 'completed', paymentStatus: 'paid' },
    });
    assert.equal(ok.status, 200);
    const after = await api('GET', `/api/orders/${order.orderNumber}`, { token: tokenA });
    assert.equal(after.data.order.status, 'completed');
    assert.equal(after.data.order.paymentStatus, 'paid');
  });
});
