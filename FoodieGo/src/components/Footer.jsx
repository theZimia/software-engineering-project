// components/Footer.jsx
// The footer shown on every page.

import { Link } from 'react-router-dom';
import '../css folder/Footer.css';

const currentYear = new Date().getFullYear(); // calculated once when the file loads

export default function Footer() {
  return (
    <footer className="site-footer no-print">
      <div className="site-footer-inner">
        <div>
          <h3>FoodieGo</h3>
          <p>Order from the Eastern University canteen, get a receipt, and pay at the cashier. No queues for ordering, no online payment.</p>
        </div>
        <div>
          <h3>Explore</h3>
          <Link to="/menu">Menu</Link>
          <Link to="/categories">Categories</Link>
          <Link to="/cart">Your cart</Link>
        </div>
        <div>
          <h3>Account</h3>
          <Link to="/login">Sign in</Link>
          <Link to="/register">Create an account</Link>
          <Link to="/my-orders">My orders</Link>
        </div>
      </div>
      <div className="site-footer-bottom">
        © {currentYear} FoodieGo · Software Engineering Lab project, Eastern University
      </div>
    </footer>
  );
}
