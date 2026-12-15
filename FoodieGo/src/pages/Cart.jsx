// pages/Cart.jsx
// The shopping cart: change quantities, remove food, see subtotals and the total.
// The data comes from CartContext (saved in the browser). When the page opens we also
// download the CURRENT menu to (1) refresh prices the admin may have changed and
// (2) warn about food that is no longer available.

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2 } from 'lucide-react';
import FoodImage from '../components/FoodImage.jsx';
import { EmptyState } from '../components/StatusMessage.jsx';
import { MAX_QUANTITY, useCart } from '../context/CartContext.jsx';
import { menuApi } from '../services/api.js';
import { formatPrice } from '../utils/format.js';
import '../css folder/Cart.css';

export default function Cart() {
  const { items, totalItems, totalPrice, setQuantity, removeItem, clearCart, syncWithMenu } = useCart();
  // Ids of the foods that are available right now. null = we have not heard from the server yet.
  const [availableIds, setAvailableIds] = useState(null);

  // Whenever the number of cart lines changes, compare the cart with the live menu.
  useEffect(() => {
    if (items.length === 0) return;
    menuApi
      .getFoods()
      .then((data) => {
        syncWithMenu(data.foods); // update prices / names that changed
        setAvailableIds(new Set(data.foods.map((food) => food.id)));
      })
      .catch(() => {
        /* offline? The checkout step is checked by the server anyway. */
      });
  }, [items.length, syncWithMenu]); // run again when lines are added or removed

  if (items.length === 0) {
    return (
      <main className="page">
        <EmptyState icon="🛒" title="Your cart is empty">
          <p>Looks like you have not added any food yet.</p>
          <Link className="btn btn-primary" to="/menu">
            Browse the menu
          </Link>
        </EmptyState>
      </main>
    );
  }

  // Cart lines whose food was removed or hidden by the admin.
  const unavailableLines = availableIds ? items.filter((line) => !availableIds.has(line.foodId)) : [];

  return (
    <main className="page">
      <div className="page-header">
        <h1>Your Cart</h1>
        <p>
          {totalItems} {totalItems === 1 ? 'item' : 'items'} ready to order
        </p>
      </div>

      {unavailableLines.length > 0 && (
        <div className="alert alert-warning" role="alert">
          <strong>Some food is no longer available:</strong> {unavailableLines.map((line) => line.name).join(', ')}. Please remove it
          from your cart to continue.
        </div>
      )}

      <div className="cart-layout">
        <section className="cart-lines" aria-label="Items in your cart">
          {items.map((line) => {
            const isUnavailable = unavailableLines.some((u) => u.foodId === line.foodId);
            return (
              <article className={`cart-line${isUnavailable ? ' cart-line-unavailable' : ''}`} key={line.foodId}>
                <div className="cart-line-photo">
                  <FoodImage image={line.image} alt={line.name} />
                </div>

                <div className="cart-line-info">
                  <h2>{line.name}</h2>
                  <p className="text-muted">{formatPrice(line.price)} each</p>
                  {isUnavailable && <span className="badge badge-hidden">Not available</span>}
                </div>

                <div className="qty-control" aria-label={`Quantity of ${line.name}`}>
                  <button type="button" onClick={() => setQuantity(line.foodId, line.quantity - 1)} aria-label="Decrease quantity">
                    <Minus size={16} />
                  </button>
                  <span aria-live="polite">{line.quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity(line.foodId, line.quantity + 1)}
                    disabled={line.quantity >= MAX_QUANTITY}
                    aria-label="Increase quantity"
                  >
                    <Plus size={16} />
                  </button>
                </div>

                <strong className="cart-line-subtotal">{formatPrice(line.price * line.quantity)}</strong>

                <button type="button" className="icon-button" onClick={() => removeItem(line.foodId)} aria-label={`Remove ${line.name}`}>
                  <Trash2 size={18} />
                </button>
              </article>
            );
          })}
        </section>

        <aside className="card cart-summary">
          <h2>Order summary</h2>
          <div className="summary-row">
            <span>Items</span>
            <span>{totalItems}</span>
          </div>
          <div className="summary-row summary-total">
            <span>Total</span>
            <strong>{formatPrice(totalPrice)}</strong>
          </div>
          <p className="form-hint">The final total is confirmed by the system when you place the order.</p>

          {unavailableLines.length > 0 ? (
            <button type="button" className="btn btn-primary btn-block" disabled>
              Remove unavailable items first
            </button>
          ) : (
            // Not logged in? ProtectedRoute sends the student to the login page and back to checkout.
            <Link className="btn btn-primary btn-block" to="/checkout">
              Proceed to checkout
            </Link>
          )}
          <Link className="btn btn-ghost btn-block" to="/menu">
            Add more food
          </Link>
          <button type="button" className="link-danger" onClick={clearCart}>
            Clear cart
          </button>
        </aside>
      </div>
    </main>
  );
}
