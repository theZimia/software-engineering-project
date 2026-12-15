// pages/MyOrders.jsx   (login required)
// The logged-in student's order history, loaded from  GET /api/orders/mine.
// Each row links to the printable receipt.

import { Link } from 'react-router-dom';
import { EmptyState, ErrorMessage, Loading } from '../components/StatusMessage.jsx';
import { useApi } from '../hooks/useApi.js';
import { orderApi } from '../services/api.js';
import { formatDateTime, formatPrice, paymentLabel, statusLabel } from '../utils/format.js';
import '../css-folder/Receipt.css';

export default function MyOrders() {
  const { data, loading, error, reload } = useApi(() => orderApi.listMine(), []);
  const orders = data?.orders ?? [];

  return (
    <main className="page">
      <div className="page-header">
        <h1>My Orders</h1>
        <p>Open a receipt to print it or show it to the cashier.</p>
      </div>

      {loading && <Loading text="Loading your orders..." />}
      {error && <ErrorMessage message={error} onRetry={reload} />}

      {!loading && !error && orders.length === 0 && (
        <EmptyState icon="🧾" title="No orders yet">
          <p>When you place an order, its receipt will appear here.</p>
          <Link className="btn btn-primary" to="/menu">
            Order something tasty
          </Link>
        </EmptyState>
      )}

      {!loading && orders.length > 0 && (
        <ul className="order-list">
          {orders.map((order) => (
            <li className="order-row" key={order.orderNumber}>
              <div>
                <Link className="order-row-number" to={`/receipt/${order.orderNumber}`}>
                  {order.orderNumber}
                </Link>
                <p className="text-muted">
                  {formatDateTime(order.createdAt)} · {order.itemCount} {order.itemCount === 1 ? 'item' : 'items'}
                </p>
              </div>
              <div className="order-row-badges">
                <span className={`badge badge-${order.status}`}>{statusLabel(order.status)}</span>
                <span className={`badge badge-${order.paymentStatus}`}>{paymentLabel(order.paymentStatus)}</span>
              </div>
              <strong className="order-row-total">{formatPrice(order.totalAmount)}</strong>
              <Link className="btn btn-outline btn-sm" to={`/receipt/${order.orderNumber}`}>
                View receipt
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
