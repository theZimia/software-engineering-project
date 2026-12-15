// pages/admin/AdminOrders.jsx
// The cashier's desk. A student shows a receipt number; the cashier searches it here,
// opens the receipt, collects the money and marks the order "paid & completed".
// Data: GET /api/admin/orders   Changes: PATCH /api/admin/orders/:id

import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { EmptyState, ErrorMessage, Loading } from '../../components/StatusMessage.jsx';
import { useApi } from '../../hooks/useApi.js';
import { adminApi } from '../../services/api.js';
import { ORDER_STATUS_OPTIONS, formatDateTime, formatPrice, paymentLabel, statusLabel } from '../../utils/format.js';

export default function AdminOrders() {
  const [searchParams] = useSearchParams();

  const [notice, setNotice] = useState(null);

  // The dashboard links here with ?status=pending
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || '');
  const [searchText, setSearchText] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchText.trim()), 300);
    return () => clearTimeout(timer);
  }, [searchText]);

  // Loads the orders again whenever the status filter or the search text changes.
  const { data, loading, error, reload, setData } = useApi(
    () => adminApi.listOrders({ status: statusFilter, search: debouncedSearch }),
    [statusFilter, debouncedSearch]
  );
  const orders = data?.orders ?? [];

  // Sends the change to the server, then updates the row on screen.
  async function updateOrder(order, changes) {
    setNotice(null);
    try {
      await adminApi.updateOrder(order.id, changes);
      setData((current) => ({ ...current, orders: current.orders.map((item) => (item.id === order.id ? { ...item, ...changes } : item)) }));
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    }
  }

  return (
    <>
      <div className="admin-toolbar">
        <input
          type="search"
          className="input"
          placeholder="Search receipt number or student ID..."
          value={searchText}
          onChange={(event) => setSearchText(event.target.value)}
          aria-label="Search receipt number or student ID"
        />
        <select className="select" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter by status">
          <option value="">All statuses</option>
          {ORDER_STATUS_OPTIONS.map((status) => (
            <option key={status} value={status}>
              {statusLabel(status)}
            </option>
          ))}
        </select>
      </div>

      {notice && (
        <div className="alert alert-error" role="alert">
          {notice.text}
        </div>
      )}

      {loading && <Loading text="Loading orders..." />}
      {error && <ErrorMessage message={error} onRetry={reload} />}

      {!loading && !error && orders.length === 0 && (
        <EmptyState icon="🧾" title="No orders found">
          <p>Orders appear here as soon as students check out.</p>
        </EmptyState>
      )}

      {!loading && !error && orders.length > 0 && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Receipt</th>
                <th>Student</th>
                <th>Date</th>
                <th className="num">Total</th>
                <th>Status</th>
                <th>Payment</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td>
                    <Link to={`/receipt/${order.orderNumber}`} className="order-link">
                      {order.orderNumber}
                    </Link>
                  </td>
                  <td>
                    {order.studentName}
                    <div className="table-description">ID: {order.studentId}</div>
                  </td>
                  <td>{formatDateTime(order.createdAt)}</td>
                  <td className="num">{formatPrice(order.totalAmount)}</td>
                  <td>
                    <select
                      className="select select-compact"
                      value={order.status}
                      onChange={(event) => updateOrder(order, { status: event.target.value })}
                      aria-label={`Status of ${order.orderNumber}`}
                    >
                      {ORDER_STATUS_OPTIONS.map((status) => (
                        <option key={status} value={status}>
                          {statusLabel(status)}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <div className="row-actions">
                      <span className={`badge badge-${order.paymentStatus}`}>{paymentLabel(order.paymentStatus)}</span>
                      {order.paymentStatus === 'unpaid' ? (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => updateOrder(order, { paymentStatus: 'paid', status: 'completed' })}
                        >
                          Mark paid &amp; completed
                        </button>
                      ) : (
                        <button type="button" className="link-button" onClick={() => updateOrder(order, { paymentStatus: 'unpaid' })}>
                          Undo
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
