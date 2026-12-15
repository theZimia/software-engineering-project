// pages/admin/AdminDashboard.jsx
// Summary numbers for the admin. Every figure is calculated by MySQL in
// GET /api/admin/stats (backend/controllers/adminController.js).

import { Link } from 'react-router-dom';
import { ErrorMessage, Loading } from '../../components/StatusMessage.jsx';
import { useApi } from '../../hooks/useApi.js';
import { adminApi } from '../../services/api.js';
import { formatPrice } from '../../utils/format.js';

export default function AdminDashboard() {
  const { data, loading, error, reload } = useApi(() => adminApi.getStats(), []);

  if (error) return <ErrorMessage message={error} onRetry={reload} />;
  if (loading || !data) return <Loading text="Loading dashboard..." />;
  const stats = data.stats;

  const cards = [
    { label: 'Total orders', value: stats.totalOrders, note: 'All receipts created' },
    { label: 'Pending orders', value: stats.pendingOrders, note: 'Waiting for the cashier', link: '/admin/orders?status=pending' },
    { label: 'Food items', value: stats.totalFoods, note: `${stats.availableFoods} available to students` },
    { label: 'Total order value', value: formatPrice(stats.totalOrderValue), note: 'Without rejected / canceled orders' },
    { label: 'Collected at cashier', value: formatPrice(stats.collectedAmount), note: 'Orders marked as paid' },
  ];

  return (
    <>
      <div className="stat-grid">
        {cards.map((card) => (
          <div className="card stat-card" key={card.label}>
            <span className="stat-label">{card.label}</span>
            <strong className="stat-value">{card.value}</strong>
            <span className="text-muted stat-note">{card.note}</span>
            {card.link && (
              <Link to={card.link} className="stat-link">
                View orders →
              </Link>
            )}
          </div>
        ))}
      </div>

      <div className="admin-shortcuts">
        <Link className="btn btn-primary" to="/admin/foods">
          Manage food
        </Link>
        <Link className="btn btn-outline" to="/admin/orders">
          Open orders
        </Link>
      </div>
    </>
  );
}
