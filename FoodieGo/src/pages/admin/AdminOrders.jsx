// pages/admin/AdminOrders.jsx
// The cashier's desk. A student shows a receipt number; the cashier searches it here,
// opens the receipt, collects the money and marks the order "paid & completed".
// "View items" opens the foods inside an order, and "Delete" removes an order
// completely (even after it was paid & completed).
// Data: GET /api/admin/orders   Changes: PATCH / DELETE /api/admin/orders/:id

import { Fragment, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { EmptyState, ErrorMessage, Loading } from '../../components/StatusMessage.jsx';
import { useApi } from '../../hooks/useApi.js';
import { adminApi } from '../../services/api.js';
import { ORDER_STATUS_OPTIONS, formatDateTime, formatPrice, paymentLabel, statusLabel } from '../../utils/format.js';

export default function AdminOrders() {
  const [searchParams] = useSearchParams();

  const [notice, setNotice] = useState(null);

  // Which order's items are open right now (only one at a time).
  const [openItemsId, setOpenItemsId] = useState(null);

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

  // Deletes the whole order after asking first, then removes its row.
  async function deleteOrder(order) {
    const sure = window.confirm(`Delete order ${order.orderNumber}? This cannot be undone.`);
    if (!sure) return;
    setNotice(null);
    try {
      await adminApi.deleteOrder(order.id);
      setData((current) => ({ ...current, orders: current.orders.filter((item) => item.id !== order.id) }));
      if (openItemsId === order.id) setOpenItemsId(null);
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
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <Fragment key={order.id}>
                  <tr>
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
                          <button type="button" className="order-action-btn order-action-btn-undo" onClick={() => updateOrder(order, { paymentStatus: 'unpaid' })}>
                            Undo
                          </button>
                        )}
                      </div>
                    </td>
                    <td>
                      <div className="row-actions">
                        <button
                          type="button"
                          className="order-action-btn order-action-btn-view"
                          onClick={() => setOpenItemsId(openItemsId === order.id ? null : order.id)}
                          aria-expanded={openItemsId === order.id}
                        >
                          {openItemsId === order.id ? 'Hide items' : 'View items'}
                        </button>
                        <button type="button" className="order-action-btn order-action-btn-delete" onClick={() => deleteOrder(order)}>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>

                  {/* The foods inside this order, opened by "View items". */}
                  {openItemsId === order.id && (
                    <tr className="order-items-row">
                      <td colSpan="7">
                        {order.items?.length > 0 ? (
                          <ul className="order-items-list">
                            {order.items.map((item, index) => (
                              <li key={`${item.foodName}-${index}`} className="order-items-item">
                                <span>
                                  {item.foodName} × {item.quantity}
                                  <span className="table-description"> {formatPrice(item.unitPrice)} each</span>
                                </span>
                                <span>{formatPrice(item.subtotal)}</span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="table-description">No items found for this order.</p>
                        )}
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
