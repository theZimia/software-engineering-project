# Frontend notes (React + Vite)

## Pages and routes (`src/App.jsx`)

| URL | Page | Who |
|---|---|---|
| `/` | Home | everyone |
| `/menu` (`?category=ID`) | Menu: search + category chips + food cards | everyone |
| `/categories` | Category cards (old `/pages` redirects here) | everyone |
| `/cart` | Cart | everyone |
| `/login`, `/register` | Login, Register | everyone |
| `/checkout` | Order confirmation | logged in |
| `/receipt/:orderNumber` | Printable receipt | logged in (owner or admin) |
| `/my-orders` | Order history | logged in |
| `/admin`, `/admin/foods`, `/admin/orders` | Admin panel | admin only |

## How the pieces talk to each other

```text
Page (e.g. Menu.jsx) --useApi--> services/api.js --fetch--> Express API --> MySQL
        |
        +--useCart()--> CartContext   (cart lines, saved in localStorage)
        +--useAuth()--> AuthContext   (logged-in user + token)
```

- **`services/api.js`** is the only file that calls `fetch`. It adds the JWT header, turns errors into `ApiError`, and exposes `menuApi`, `orderApi`, `authApi`, `adminApi`.
- **`context/AuthContext.jsx`**: `user`, `login()`, `register()`, `logout()`. On start it asks `/api/auth/me` to validate a saved token.
- **`context/CartContext.jsx`**: `items`, `addItem`, `setQuantity`, `removeItem`, `clearCart`, totals. Prices in the cart are for display only; checkout sends ids + quantities.
- **`hooks/useApi.js`**: loads data for a page and gives `{ data, loading, error, reload, setData }`. It replaces the same fetch/loading/error code in every page.
- **`components/ProtectedRoute.jsx`**: redirects to login or shows "Access denied". (The server enforces the real rule.)
- **`components/Receipt.jsx`** only displays the order the API returned. It never calculates money.

## Receipt printing

1. `OrderReceipt.jsx` has a button: `onClick={() => window.print()}`.
2. In `css folder/Receipt.css`, `@media print { ... }` styles the paper version: no shadows, one page, coloured badges kept.
3. The navbar, footer, buttons and banners carry the class `no-print`; `global.css` hides it in print: `@media print { .no-print { display: none !important; } }`.
4. On a phone (`max-width: 520px`) the item table becomes stacked rows (name, then "2 × ৳25.00" and the subtotal).

## Styles

`css folder/global.css` holds the shared design tokens (`--orange`, `--ink`, ...), buttons, forms, cards, badges, tables and dialogs. Each page/component has its own stylesheet next to it in the same folder. Brand colours: orange `#f47b20`, yellow `#ffb82e`, ink `#172033`.

## Commands

```bash
npm install
npm run dev       # http://localhost:5173 (proxies /api to the backend)
npm run lint
npm run build
```
