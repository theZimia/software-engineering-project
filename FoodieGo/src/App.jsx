// App.jsx
// The "map" of the website: which URL shows which page.
//
//   Layout      = Navbar + the current page + Footer (shown on every page)
//   <Route path="/menu" element={<Menu />} />   = "when the URL is /menu, show the Menu page"
//   ProtectedRoute = pages that need a login (and adminOnly = need the admin role)
//
// The Providers make the theme, login state (AuthContext) and shopping cart
// (CartContext) available to every component below them.

import { useEffect } from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import Footer from './components/Footer.jsx';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { CartProvider } from './context/CartContext.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import Cart from './pages/Cart.jsx';
import Categories from './pages/Categories.jsx';
import Checkout from './pages/Checkout.jsx';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Menu from './pages/Menu.jsx';
import MyOrders from './pages/MyOrders.jsx';
import NotFound from './pages/NotFound.jsx';
import OrderReceipt from './pages/OrderReceipt.jsx';
import Register from './pages/Register.jsx';
import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import AdminFoods from './pages/admin/AdminFoods.jsx';
import AdminLayout from './pages/admin/AdminLayout.jsx';
import AdminOrders from './pages/admin/AdminOrders.jsx';
import AdminSaleInsights from './pages/admin/AdminSaleInsights.jsx';

// The frame around every page. <Outlet /> is replaced by the page of the matching route.
function Layout() {
  const { pathname } = useLocation();

  // Start at the top of the page whenever we move to another page.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <Navbar />
      <Outlet />
      <Footer />
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <CartProvider>
            <Routes>
              <Route element={<Layout />}>
                {/* Public pages */}
                <Route path="/" element={<Home />} />
                <Route path="/menu" element={<Menu />} />
                <Route path="/categories" element={<Categories />} />
                <Route path="/pages" element={<Navigate to="/categories" replace />} /> {/* old URL */}
                <Route path="/cart" element={<Cart />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                {/* Pages that need a student (or admin) login */}
                <Route path="/checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
                <Route path="/my-orders" element={<ProtectedRoute><MyOrders /></ProtectedRoute>} />
                <Route path="/receipt/:orderNumber" element={<ProtectedRoute><OrderReceipt /></ProtectedRoute>} />

                {/* Admin area: AdminLayout shows its tabs, and the child route fills its <Outlet /> */}
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute adminOnly>
                      <AdminLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<AdminDashboard />} />
                  <Route path="foods" element={<AdminFoods />} />
                  <Route path="orders" element={<AdminOrders />} />
                  <Route path="sale-insights" element={<AdminSaleInsights />} />
                </Route>

                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </CartProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;
