// pages/admin/AdminSaleInsights.jsx
// Sale Insights: summary cards plus three simple charts (daily sales,
// sales by category, top selling items). Every figure is calculated by
// MySQL in GET /api/admin/sale-insights (backend/controllers/adminController.js).
// The charts are plain CSS bars - no chart library needed.

import { ErrorMessage, Loading } from '../../components/StatusMessage.jsx';
import { useApi } from '../../hooks/useApi.js';
import { adminApi } from '../../services/api.js';
import { formatPrice } from '../../utils/format.js';

// Short label for a date like "2026-12-25" -> "25 Dec".
function dayLabel(date) {
  const parsed = new Date(`${date}T00:00:00`);
  return parsed.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

export default function AdminSaleInsights() {
  const { data, loading, error, reload } = useApi(() => adminApi.getSaleInsights(), []);

  if (error) return <ErrorMessage message={error} onRetry={reload} />;
  if (loading || !data) return <Loading text="Loading sale insights..." />;

  const { summary, dailySales, categorySales, topItems } = data.insights;

  const cards = [
    { label: 'Total sales', value: formatPrice(summary.totalSales), note: 'Without rejected / canceled orders' },
    { label: 'Total orders', value: summary.totalOrders, note: 'All receipts created' },
    { label: 'Paid amount', value: formatPrice(summary.paidAmount), note: 'Collected at the cashier' },
    { label: 'Unpaid amount', value: formatPrice(summary.unpaidAmount), note: 'Still waiting for payment' },
    { label: 'Average order value', value: formatPrice(summary.averageOrderValue), note: 'Total sales / counted orders' },
  ];

  // Bar heights are percentages of the biggest day, so the tallest bar is 100%.
  const maxDailySales = Math.max(...dailySales.map((day) => day.sales), 0);
  const maxCategorySales = Math.max(...categorySales.map((row) => row.sales), 0);
  const maxTopQuantity = Math.max(...topItems.map((row) => row.quantity), 0);

  return (
    <>
      <div className="stat-grid">
        {cards.map((card) => (
          <div className="card stat-card" key={card.label}>
            <span className="stat-label">{card.label}</span>
            <strong className="stat-value">{card.value}</strong>
            <span className="text-muted stat-note">{card.note}</span>
          </div>
        ))}
      </div>

      <section className="card insights-card">
        <h2 className="insights-title">Daily sales (last 14 days)</h2>
        {maxDailySales === 0 ? (
          <p className="text-muted">No sales in the last 14 days yet.</p>
        ) : (
          <div className="insights-chart" role="img" aria-label="Bar chart of daily sales for the last 14 days">
            {dailySales.map((day) => (
              <div className="insights-column" key={day.date} title={`${dayLabel(day.date)}: ${formatPrice(day.sales)} (${day.orders} orders)`}>
                <span className="insights-column-value">{day.sales > 0 ? formatPrice(day.sales) : ''}</span>
                <div className="insights-column-track">
                  <div
                    className="insights-column-bar"
                    style={{ height: `${maxDailySales > 0 ? (day.sales / maxDailySales) * 100 : 0}%` }}
                  />
                </div>
                <span className="insights-column-label">{dayLabel(day.date)}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="insights-grid">
        <section className="card insights-card">
          <h2 className="insights-title">Sales by category</h2>
          {categorySales.length === 0 ? (
            <p className="text-muted">No category sales yet.</p>
          ) : (
            <ul className="insights-bars">
              {categorySales.map((row) => (
                <li className="insights-bar-row" key={row.category}>
                  <div className="insights-bar-head">
                    <span>{row.category}</span>
                    <strong>{formatPrice(row.sales)}</strong>
                  </div>
                  <div className="insights-bar-track">
                    <div
                      className="insights-bar-fill"
                      style={{ width: `${maxCategorySales > 0 ? (row.sales / maxCategorySales) * 100 : 0}%` }}
                    />
                  </div>
                  <span className="text-muted stat-note">{row.quantity} items sold</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card insights-card">
          <h2 className="insights-title">Top selling items</h2>
          {topItems.length === 0 ? (
            <p className="text-muted">No items sold yet.</p>
          ) : (
            <ul className="insights-bars">
              {topItems.map((row) => (
                <li className="insights-bar-row" key={row.foodName}>
                  <div className="insights-bar-head">
                    <span>{row.foodName}</span>
                    <strong>{row.quantity} sold</strong>
                  </div>
                  <div className="insights-bar-track">
                    <div
                      className="insights-bar-fill"
                      style={{ width: `${maxTopQuantity > 0 ? (row.quantity / maxTopQuantity) * 100 : 0}%` }}
                    />
                  </div>
                  <span className="text-muted stat-note">{formatPrice(row.sales)} in sales</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
