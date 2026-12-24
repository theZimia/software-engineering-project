// components/Navbar.jsx
// The header shown on every page: logo, links, theme button, cart icon with
// item count, and the login / logout buttons. On small screens the links
// fold into a drop-down menu that the hamburger button opens.

import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, Moon, ShoppingCart, Sun, X } from 'lucide-react';
import logo from '../assets/images/FoodieGo_logo_v2.png';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import '../css-folder/Navbar.css';

// NavLink adds the CSS class "active" to the link of the page we are on.
const linkClass = ({ isActive }) => (isActive ? 'active' : '');

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, isAdmin, logout } = useAuth();
  const { totalItems, clearCart } = useCart();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const closeMenu = () => setMenuOpen(false);

  function handleLogout() {
    logout();
    clearCart(); // university computers are shared: the next student starts with an empty cart
    closeMenu();
    navigate('/');
  }

  return (
    <div className="site-header-wrap no-print">
      <header className="site-header">
        <Link className="site-brand" to="/" aria-label="FoodieGo home" onClick={closeMenu}>
          <img src={logo} alt="FoodieGo" />
        </Link>

        <nav className={`site-nav${menuOpen ? ' site-nav-open' : ''}`} aria-label="Main navigation">
          <NavLink to="/" end className={linkClass} onClick={closeMenu}>
            Home
          </NavLink>
          <NavLink to="/menu" className={linkClass} onClick={closeMenu}>
            Menu
          </NavLink>
          <NavLink to="/categories" className={linkClass} onClick={closeMenu}>
            Categories
          </NavLink>

          {user && !isAdmin && (
            <NavLink to="/my-orders" className={linkClass} onClick={closeMenu}>
              My Orders
            </NavLink>
          )}
          {isAdmin && (
            <NavLink to="/admin" className={linkClass} onClick={closeMenu}>
              Admin Panel
            </NavLink>
          )}

          {user ? (
            <>
              <span className="site-user">Hi, {user.fullName.split(' ')[0]}</span>
              <button type="button" className="site-link-button" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm" onClick={closeMenu}>
                Sign in
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm" onClick={closeMenu}>
                Register
              </Link>
            </>
          )}
        </nav>

        <div className="site-actions">
          <button
            type="button"
            className="site-theme-toggle"
            aria-label={theme === 'dark' ? 'Switch to white mode' : 'Switch to dark mode'}
            aria-pressed={theme === 'dark'}
            title={theme === 'dark' ? 'White mode' : 'Dark mode'}
            onClick={toggleTheme}
          >
            {theme === 'dark' ? <Sun size={22} strokeWidth={2} /> : <Moon size={22} strokeWidth={2} />}
          </button>

          <Link to="/cart" className="site-cart" aria-label={`Cart, ${totalItems} items`} onClick={closeMenu}>
            <ShoppingCart size={24} strokeWidth={2} />
            {totalItems > 0 && <span className="site-cart-count">{totalItems}</span>}
          </Link>

          <button
            type="button"
            className="site-mobile-menu"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </header>
    </div>
  );
}
