// pages/Register.jsx
// Student registration: full name, student ID, password, confirm password.
// The university-style e-mail is generated automatically from the student ID
// (the student never types it).
//
// The student-ID rule is NOT written here. We download it from the server
// (GET /api/auth/student-rules) so it only has to be changed in
// backend/config/studentRules.js.
//
// The server validates everything again: checks in the browser are only for quick feedback.

import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ErrorMessage, Loading } from '../components/StatusMessage.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useApi } from '../hooks/useApi.js';
import { authApi } from '../services/api.js';
import '../css-folder/Login.css';

// Returns an object like { studentId: 'message' } - empty when everything is fine.
function validateForm(values, rules) {
  const errors = {};
  const name = values.fullName.trim();

  if (name.length < rules.fullNameMinLength || name.length > rules.fullNameMaxLength) {
    errors.fullName = `Full name must be ${rules.fullNameMinLength}-${rules.fullNameMaxLength} characters.`;
  }
  if (!new RegExp(rules.studentIdPattern).test(values.studentId.trim())) {
    errors.studentId = rules.studentIdMessage;
  }
  if (values.password.length < rules.passwordMinLength) {
    errors.password = `Password must be at least ${rules.passwordMinLength} characters.`;
  } else if (values.password.length > rules.passwordMaxLength) {
    errors.password = `Password must be at most ${rules.passwordMaxLength} characters.`;
  } else if (!/[A-Za-z]/.test(values.password) || !/\d/.test(values.password)) {
    errors.password = 'Password must contain at least one letter and one number.';
  }
  if (!errors.password && values.password !== values.confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }
  return errors;
}

export default function Register() {
  const { user, register } = useAuth();

  // The validation rules are downloaded from the server (single source of truth).
  const { data: rules, error: rulesError, reload: loadRules } = useApi(() => authApi.getStudentRules(), []);
  const [values, setValues] = useState({ fullName: '', studentId: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({}); // per-field messages
  const [formError, setFormError] = useState(''); // message for the whole form
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Registered successfully (we log the new student in right away) -> go to the menu.
  if (user) return <Navigate to="/menu" replace />;

  // One handler for all four inputs: the input's name matches the key in `values`.
  function handleChange(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined })); // clear that field's error while typing
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError('');

    const foundErrors = validateForm(values, rules);
    setErrors(foundErrors);
    if (Object.keys(foundErrors).length > 0) return; // stop: show the messages, do not call the server

    setSubmitting(true);
    try {
      await register({ ...values, fullName: values.fullName.trim(), studentId: values.studentId.trim() });
    } catch (err) {
      setErrors(err.fieldErrors); // messages from the server, e.g. duplicate student ID
      setFormError(err.message);
      setSubmitting(false);
    }
  }

  if (rulesError) {
    return (
      <main className="login-page">
        <div className="login-card">
          <ErrorMessage message={rulesError} onRetry={loadRules} />
        </div>
      </main>
    );
  }
  if (!rules) return <Loading text="Loading the registration form..." />;

  const trimmedId = values.studentId.trim();
  const idLooksValid = new RegExp(rules.studentIdPattern).test(trimmedId);

  return (
    <main className="login-page">
      <div className="login-card">
        <div className="login-header">
          <h1>Create your account</h1>
          <p>For Eastern University students. It takes less than a minute.</p>
        </div>

        {formError && (
          <div className="alert alert-error" role="alert">
            {formError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="fullName">Full name</label>
            <input
              id="fullName"
              name="fullName"
              className={`input${errors.fullName ? ' input-error' : ''}`}
              type="text"
              autoComplete="name"
              placeholder="e.g. Umme Salma Zimia"
              value={values.fullName}
              onChange={handleChange}
              maxLength={rules.fullNameMaxLength}
            />
            {errors.fullName && <span className="field-error">{errors.fullName}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="studentId">Student ID</label>
            <input
              id="studentId"
              name="studentId"
              className={`input${errors.studentId ? ' input-error' : ''}`}
              type="text"
              inputMode="numeric"
              autoComplete="username"
              placeholder="e.g. 241400055"
              value={values.studentId}
              onChange={handleChange}
              maxLength={30}
            />
            {errors.studentId && <span className="field-error">{errors.studentId}</span>}
          </div>

          <div className="form-group">
            <span className="form-label">University email (generated automatically)</span>
            <div className={`email-preview${idLooksValid ? '' : ' email-preview-empty'}`}>
              {idLooksValid ? `${trimmedId}@${rules.emailDomain}` : `Enter your student ID to see your email`}
            </div>
            <span className="form-hint">
              Demonstration only: we check the format of your student ID, but cannot verify enrolment with the
              university. This address is not proof of enrolment.
            </span>
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <div className="password-wrapper">
              <input
                id="password"
                name="password"
                className={`input${errors.password ? ' input-error' : ''}`}
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder={`At least ${rules.passwordMinLength} characters, letters and numbers`}
                value={values.password}
                onChange={handleChange}
              />
              <button type="button" className="toggle-password" onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            {errors.password && <span className="field-error">{errors.password}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm password</label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              className={`input${errors.confirmPassword ? ' input-error' : ''}`}
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Type the password again"
              value={values.confirmPassword}
              onChange={handleChange}
            />
            {errors.confirmPassword && <span className="field-error">{errors.confirmPassword}</span>}
          </div>

          <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <div className="signup-text">
          Already have an account? <Link to="/login">Sign in</Link>
        </div>
      </div>
    </main>
  );
}
