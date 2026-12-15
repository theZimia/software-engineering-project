// pages/OrderReceipt.jsx   (login required)
// Shows ONE receipt (/receipt/FG-20261214-0042) loaded from  GET /api/orders/:orderNumber
// with a Print button. The server only returns it to its owner (or to an admin/cashier).
//
// Printing: window.print() opens the browser's print dialog (on phones: "Save as PDF").
// Everything wrapped in className "no-print" (navbar, footer, buttons, this page's
// banner) disappears from the paper - see "Receipt.css".

import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { Printer } from 'lucide-react';
import Receipt from '../components/Receipt.jsx';
import { ErrorMessage, Loading } from '../components/StatusMessage.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useApi } from '../hooks/useApi.js';
import { orderApi } from '../services/api.js';

export default function OrderReceipt() {
  const { orderNumber } = useParams(); // the :orderNumber part of the URL
  const location = useLocation();
  const { isAdmin } = useAuth();

  const navigate = useNavigate();

  // True only when we arrive straight from checkout (see Checkout.jsx: navigate(..., { state })).
  // useState remembers the value, so the banner stays while the student is on this page...
  const [justOrdered] = useState(Boolean(location.state?.justOrdered));

  // ...but we erase the flag from the browser history, so a page refresh (or coming back
  // later) shows the receipt without the "just placed" banner.
  useEffect(() => {
    if (location.state?.justOrdered) navigate(location.pathname, { replace: true, state: null });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- run once, when the page opens

  // Load the receipt from the API (again if the receipt number in the URL changes).
  const { data, loading, error } = useApi(() => orderApi.getReceipt(orderNumber), [orderNumber]);
  const order = data?.order;

  // The browser prints the page title in the header of the paper / uses it as the PDF name.
  useEffect(() => {
    const previousTitle = document.title;
    document.title = `FoodieGo Receipt ${orderNumber}`;
    return () => {
      document.title = previousTitle;
    };
  }, [orderNumber]);

  if (loading) return <Loading text="Loading your receipt..." />;

  if (error) {
    return (
      <main className="page">
        <ErrorMessage message={error} />
        <Link className="btn btn-primary" to={isAdmin ? '/admin/orders' : '/my-orders'}>
          Go to orders
        </Link>
      </main>
    );
  }

  return (
    <main className="page receipt-page">
      {justOrdered && (
        <div className="alert alert-success no-print" role="status">
          <strong>Your order has been placed!</strong> Show this receipt to the cashier to pay and collect your food.
        </div>
      )}

      <div className="receipt-actions no-print">
        <button type="button" className="btn btn-primary" onClick={() => window.print()}>
          <Printer size={18} /> Print receipt
        </button>
        <Link className="btn btn-ghost" to={isAdmin ? '/admin/orders' : '/my-orders'}>
          {isAdmin ? 'All orders' : 'My orders'}
        </Link>
        {!isAdmin && (
          <Link className="btn btn-ghost" to="/menu">
            Order more
          </Link>
        )}
      </div>
      <p className="form-hint no-print receipt-hint">On a phone you can simply show this screen to the cashier.</p>

      <Receipt order={order} />
    </main>
  );
}
