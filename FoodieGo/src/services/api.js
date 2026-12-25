// services/api.js
// ---------------------------------------------------------------------------
// THE ONLY FILE that talks to the backend. Every React page calls the small
// functions at the bottom (menuApi.getFoods(), orderApi.create(...), ...), and
// they use fetch() to send HTTP requests to the Express REST API.
//
// Why one file? If the backend URL or the error format changes, we fix it here
// and the whole website keeps working.
// ---------------------------------------------------------------------------

// In development, Vite forwards /api, /uploads and /food-images to the backend
// (see vite.config.js), so API_ORIGIN can stay empty ("same website").
// If the backend is hosted elsewhere, set VITE_API_URL in FoodieGo/.env.
const API_ORIGIN = import.meta.env.VITE_API_URL ?? '';
const API_BASE = `${API_ORIGIN}/api`;

const TOKEN_KEY = 'foodiego_token';

// ---- Login token (JWT) kept in the browser ----------------------------------
export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

// AuthContext registers a function here that logs the user out when the server
// says "401: your token is no longer valid".
let onUnauthorized = null;
export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

// An error that also remembers the HTTP status and the per-field messages
// ({ studentId: '...' }) sent by the backend, so forms can show them next to inputs.
export class ApiError extends Error {
  constructor(message, status, fieldErrors) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors || {};
  }
}

// ---- The generic request function --------------------------------------------
// path     : '/foods?search=tea'
// body     : a JavaScript object, sent as JSON
// formData : a FormData object, sent as multipart (used for food pictures)
// withToken: false for login/register (no token exists yet)
async function request(path, { method = 'GET', body, formData, withToken = true } = {}) {
  const headers = {};
  const token = withToken ? getToken() : null;
  if (token) headers.Authorization = `Bearer ${token}`; // proves who we are to the backend

  let payload;
  if (formData) {
    payload = formData; // the browser adds the correct multipart header by itself
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, { method, headers, body: payload });
  } catch {
    // fetch only throws when the server cannot be reached at all.
    throw new ApiError('Cannot reach the server. Please make sure the backend is running.', 0);
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    // some responses have no JSON body
  }

  if (!response.ok) {
    // A saved token that the server rejects (expired / user deleted) -> log out.
    if (response.status === 401 && token && onUnauthorized) onUnauthorized();
    throw new ApiError(data?.message || 'Something went wrong. Please try again.', response.status, data?.errors);
  }
  return data;
}

// Turns { search: 'tea', category: '' } into '?search=tea' (empty values are skipped).
function buildQuery(params = {}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') query.set(key, value);
  });
  const text = query.toString();
  return text ? `?${text}` : '';
}

// ---- Pictures ----------------------------------------------------------------
// Food pictures are stored in MySQL as a web path (/food-images/x.jpg or /uploads/y.png).
export function foodImageUrl(image) {
  if (!image) return null;
  if (/^https?:\/\//.test(image)) return image;
  if (image.startsWith('/')) return `${API_ORIGIN}${image}`;
  return `${API_ORIGIN}/food-images/${image}`; // old rows only stored a bare file name
}

// Category cover photos live inside the React app (FoodieGo/public/category-images).
export function categoryImageUrl(image) {
  return image ? `/category-images/${image}` : null;
}

// ---- API functions (one object per feature) ------------------------------------
export const authApi = {
  getStudentRules: () => request('/auth/student-rules', { withToken: false }),
  register: (data) => request('/auth/register', { method: 'POST', body: data, withToken: false }),
  login: (data) => request('/auth/login', { method: 'POST', body: data, withToken: false }),
  getMe: () => request('/auth/me'),
};

export const menuApi = {
  getCategories: () => request('/categories', { withToken: false }),
  getFoods: (params) => request(`/foods${buildQuery(params)}`, { withToken: false }),
};

export const orderApi = {
  // Only food ids and quantities are sent. The SERVER looks up the prices.
  create: (items) => request('/orders', { method: 'POST', body: { items } }),
  listMine: () => request('/orders/mine'),
  getReceipt: (orderNumber) => request(`/orders/${encodeURIComponent(orderNumber)}`),
};

export const adminApi = {
  getStats: () => request('/admin/stats'),
  getSaleInsights: () => request('/admin/sale-insights'),
  listFoods: (params) => request(`/admin/foods${buildQuery(params)}`),
  createFood: (formData) => request('/admin/foods', { method: 'POST', formData }),
  updateFood: (id, formData) => request(`/admin/foods/${id}`, { method: 'PUT', formData }),
  setAvailability: (id, available) =>
    request(`/admin/foods/${id}/availability`, { method: 'PATCH', body: { available } }),
  deleteFood: (id) => request(`/admin/foods/${id}`, { method: 'DELETE' }),
  listOrders: (params) => request(`/admin/orders${buildQuery(params)}`),
  updateOrder: (id, changes) => request(`/admin/orders/${id}`, { method: 'PATCH', body: changes }),
  deleteOrder: (id) => request(`/admin/orders/${id}`, { method: 'DELETE' }),
};
