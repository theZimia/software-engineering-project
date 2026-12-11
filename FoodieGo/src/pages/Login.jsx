
import React, { useState } from "react";
import "../css folder/Login.css";

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = (e) => {
    e.preventDefault();

    alert("Login button clicked!");
  };

  return (
    <div className="login-page">

      {/* Login Card */}
      <div className="login-card">

        <div className="login-header">
          <h2>Welcome Back!</h2>
          <p>Login to continue with FoodieGo.</p>
        </div>

        <form onSubmit={handleLogin}>

          {/* Email */}
          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              placeholder="Enter your email"
              required
            />
          </div>

          {/* Password */}
          <div className="form-group">
            <label>Password</label>

            <div className="password-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                required
              />

              <button
                type="button"
                className="toggle-password"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {/* Options */}
          <div className="login-options">

            <label className="remember">
              <input type="checkbox" />
              Remember me
            </label>

            <a href="#">Forgot Password?</a>

          </div>

          {/* Login Button */}
          <button type="submit" className="login-btn">
            Sign In
          </button>

        </form>

        {/* Register */}
        <div className="signup-text">
          Don't have an account?
          <a href="#"> Create Account</a>
        </div>

      </div>
    </div>
  );
};

export default Login;
