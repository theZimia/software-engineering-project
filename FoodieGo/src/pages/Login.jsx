// pages/Login.jsx
// Login with Student ID + password (admins use the admin ID created by `npm run seed:admin`).
// The form calls login() from AuthContext, which calls  POST /api/auth/login.

import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { BadgeCheck, KeyRound, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import '../css-folder/Login.css';

export default function Login() {
  const { user, login } = useAuth();
  const location = useLocation();

  const [studentId, setStudentId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // ProtectedRoute remembers the page the visitor wanted (e.g. /checkout) in location.state.from.
  const from = location.state?.from;
  const returnTo = from ? from.pathname + (from.search || '') : null;

  // Already logged in (or just logged in successfully) -> leave the login page.
  if (user) {
    return <Navigate to={returnTo || (user.role === 'admin' ? '/admin' : '/')} replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault(); // stop the browser from reloading the page
    setError('');

    if (!studentId.trim() || !password) {
      setError('Please enter your student ID and password.');
      return;
    }

    setSubmitting(true);
    try {
      await login(studentId.trim(), password); // on success `user` is set and this page redirects
    } catch (err) {
      setError(err.message); // e.g. "Invalid student ID or password."
      setSubmitting(false);
    }
  }

  return (
    <main className="login-page login-iconic-page">
      <div className="login-card login-iconic-card">
        <div className="login-header login-iconic-header">
          <span className="login-iconic-badge" aria-hidden="true">
            <LogIn size={28} strokeWidth={2.2} />
          </span>
          <p className="login-iconic-eyebrow">Eastern University Canteen</p>
          <h1>Welcome Back!</h1>
          <p>Log in with your student ID to continue with FoodieGo.</p>
        </div>

        {returnTo && <div className="alert alert-info">Please log in to continue.</div>}
        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="studentId">Student ID</label>
            <div className="login-iconic-input-wrap">
              <span className="login-iconic-input-icon" aria-hidden="true">
                <BadgeCheck size={19} strokeWidth={2.2} />
              </span>
              <input
                id="studentId"
                className="input"
                type="text"
                inputMode="text"
                autoComplete="username"
                placeholder="Enter your ID"
                value={studentId}
                onChange={(event) => setStudentId(event.target.value)}
                autoFocus
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <div className="password-wrapper login-iconic-input-wrap">
              <span className="login-iconic-input-icon" aria-hidden="true">
                <KeyRound size={19} strokeWidth={2.2} />
              </span>
              <input
                id="password"
                className="input"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
              <button type="button" className="toggle-password" onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-block login-iconic-submit" disabled={submitting}>
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="signup-text">
          Don't have an account? <Link to="/register">Create Account</Link>
        </div>
      </div>
    </main>
  );
}
