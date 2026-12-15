// pages/Checkout.jsx   (login required - see ProtectedRoute in App.jsx)
// The confirmation step before the order is saved.
//
// This is NOT an online payment. When the student presses "Confirm order":
//   1. We send only { foodId, quantity } to  POST /api/orders
//   2. The server reads the real prices from MySQL, saves the order and its items in
//      ONE database transaction, and answers with the finished receipt.
//   3. We open the receipt page, where the student can print it or show it on the phone.
//   4. The student takes the receipt to the cashier, who collects the money.

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { EmptyState } from '../components/StatusMessage.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { orderApi } from '../services/api.js';
import { formatPrice } from '../utils/format.js';
import '../css folder/Cart.css';

export default function Checkout() {
  const { user } = useAuth();
  const { items, totalItems, totalPrice, clearCart } = useCart();
  const navigate = useNavigate();

  const [submitting, setSubmitting] = useState(false); // true while we wait for the server
  const [error, setError] = useState('');

  async function handleConfirm() {
    if (submitting) return; // ignore a second click while the first is still running
    setSubmitting(true);
    setError('');

    try {
      // Only ids and quantities are sent - never prices.
      const lines = items.map((line) => ({ foodId: line.foodId, quantity: line.quantity }));
      const { order } = await orderApi.create(lines);

      // The order is saved. Open its receipt, then empty the cart.
      navigate(`/receipt/${order.orderNumber}`, { replace: true, state: { justOrdered: true } });
      clearCart();
    } catch (err) {
      setError(err.message); // e.g. "Sorry, these items are not available right now: ..."
      setSubmitting(false);
    }
  }

  if (items.length === 0) {
    return (
      <main className="page">
        <EmptyState icon="🛒" title="Your cart is empty">
          <p>Add some food before checking out.</p>
          <Link className="btn btn-primary" to="/menu">
            Browse the menu
          </Link>
        </EmptyState>
      </main>
    );
  }

  return (
    <main className="page">
      <div className="page-header">
        <h1>Confirm your order</h1>
        <p>Check everything below. After you confirm, your receipt is created.</p>
      </div>

      <div className="cart-layout">
        <section className="card" aria-label="Order review">
          <h2>Your food</h2>
          <ul className="review-list">
            {items.map((line) => (
              <li key={line.foodId}>
                <span>
                  {line.name} <span className="text-muted">× {line.quantity}</span>
                </span>
                <strong>{formatPrice(line.price * line.quantity)}</strong>
              </li>
            ))}
          </ul>

          <div className="summary-row summary-total">
            <span>Total ({totalItems} items)</span>
            <strong>{formatPrice(totalPrice)}</strong>
          </div>
          <p className="form-hint">The system re-checks every price when the order is saved. The receipt shows the final total.</p>

          <h2 className="checkout-heading">Student</h2>
          <p className="review-student">
            <strong>{user.fullName}</strong>
            <br />
            <span className="text-muted">Student ID: {user.studentId}</span>
          </p>
        </section>

        <aside className="card cart-summary">
          <h2>How it works</h2>
          <ol className="how-list">
            <li>You confirm the order here.</li>
            <li>A receipt appears on your screen.</li>
            <li>Print it or show it on your phone.</li>
            <li>Pay the cashier at the counter.</li>
          </ol>
          <div className="alert alert-info">This is not an online payment. You pay in person at the cashier.</div>

          {error && (
            <div className="alert alert-error" role="alert">
              {error} <Link to="/cart">Review my cart</Link>
            </div>
          )}

          <button type="button" className="btn btn-primary btn-block" onClick={handleConfirm} disabled={submitting}>
            {submitting ? 'Creating your receipt...' : 'Confirm order & get receipt'}
          </button>
          <Link className="btn btn-ghost btn-block" to="/cart">
            Back to cart
          </Link>
        </aside>
      </div>
    </main>
  );
}
