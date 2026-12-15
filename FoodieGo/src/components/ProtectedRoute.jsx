// components/ProtectedRoute.jsx
// Wraps pages that need a login (and optionally the admin role):
//
//   <ProtectedRoute><Checkout /></ProtectedRoute>
//   <ProtectedRoute adminOnly><AdminLayout /></ProtectedRoute>
//
// SECURITY NOTE: this only decides what the browser SHOWS. A clever user can
// bypass any React check, so the real protection is on the server: the Express
// middleware requireAuth / requireAdmin rejects the API calls (see backend/middleware/auth.js).

import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { EmptyState, Loading } from './StatusMessage.jsx';

export default function ProtectedRoute({ adminOnly = false, children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  // We are still asking the server whether the saved token is valid.
  if (loading) return <Loading text="Checking your login..." />;

  // Not logged in -> go to the login page, and remember where the user wanted to go
  // so the login page can send them back afterwards.
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;

  // Logged in, but a student trying to open an admin page.
  if (adminOnly && user.role !== 'admin') {
    return (
      <main className="page">
        <EmptyState icon="🔒" title="Access denied">
          <p>This area is only for FoodieGo administrators.</p>
          <Link className="btn btn-primary" to="/">
            Back to home
          </Link>
        </EmptyState>
      </main>
    );
  }

  return children;
}
