// pages/admin/AdminLayout.jsx
// Frame shared by all admin pages: a title, four tabs and the page itself.
// <Outlet /> is where React Router puts the chosen admin page
// (dashboard / foods / orders / sale insights - see the routes in App.jsx).
// This whole area is wrapped in <ProtectedRoute adminOnly> in App.jsx, and the
// API behind it is protected again by requireAdmin on the server.

import { NavLink, Outlet } from 'react-router-dom';
import '../../css-folder/Admin.css';

const tabClass = ({ isActive }) => `admin-tab${isActive ? ' admin-tab-active' : ''}`;

export default function AdminLayout() {
  return (
    <main className="page admin-page">
      <div className="page-header">
        <h1>Admin Panel</h1>
        <p>Manage the menu and handle receipts at the cashier desk.</p>
      </div>

      <nav className="admin-tabs" aria-label="Admin sections">
        <NavLink to="/admin" end className={tabClass}>
          Dashboard
        </NavLink>
        <NavLink to="/admin/foods" className={tabClass}>
          Manage Food
        </NavLink>
        <NavLink to="/admin/orders" className={tabClass}>
          Orders
        </NavLink>
        <NavLink to="/admin/sale-insights" className={tabClass}>
          Sale Insights
        </NavLink>
      </nav>

      <Outlet />
    </main>
  );
}
