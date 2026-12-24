// pages/Register.jsx
// Student registration: full name and student ID.
// Password is the student ID. University email is generated automatically.
import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ErrorMessage, Loading } from '../components/StatusMessage.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useApi } from '../hooks/useApi.js';
import { authApi } from '../services/api.js';
import '../css-folder/Login.css';

function validateForm(values, rules) {
  const errors = {};
  const name = values.fullName.trim();
  if (name.length < rules.fullNameMinLength || name.length > rules.fullNameMaxLength) errors.fullName = `Full name must be ${rules.fullNameMinLength}-${rules.fullNameMaxLength} characters.`;
  if (!new RegExp(rules.studentIdPattern).test(values.studentId.trim())) errors.studentId = rules.studentIdMessage;
  return errors;
}

export default function Register() {
  const { user, register } = useAuth();
  const { data, error: rulesError, reload: loadRules } = useApi(() => authApi.getStudentRules(), []);
  const rules = data?.rules || data || { studentIdPattern: '^241400(00[1-9]|0[1-5][0-9]|060)$', studentIdMessage: 'Only student IDs 241400001 to 241400060 can register.', emailDomain: 'easternuni.edu.bd', fullNameMinLength: 2, fullNameMaxLength: 100 };
  const [values, setValues] = useState({ fullName: '', studentId: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  if (user) return <Navigate to="/menu" replace />;
  function handleChange(event) { const { name, value } = event.target; setValues(c => ({...c,[name]:value})); setErrors(c=>({...c,[name]:undefined})); }
  async function handleSubmit(event) {
    event.preventDefault(); setFormError('');
    const found = validateForm(values, rules); setErrors(found);
    if (Object.keys(found).length) return;
    setSubmitting(true);
    try { await register({ fullName: values.fullName.trim(), studentId: values.studentId.trim(), password: values.studentId.trim() }); }
    catch (err) { setErrors(err.fieldErrors || {}); setFormError(err.message); setSubmitting(false); }
  }
  if (false && rulesError) return <main className="login-page"><div className="login-card"><ErrorMessage message={rulesError} onRetry={loadRules} /></div></main>;
  if (!rules?.studentIdPattern) return <Loading text="Loading the registration form..." />;
  const trimmedId = values.studentId.trim();
  const idLooksValid = new RegExp(rules.studentIdPattern).test(trimmedId);
  return (
    <main className="login-page"><div className="login-card">
      <div className="login-header"><h1>Create your account</h1><p>For Eastern University students.</p></div>
      {formError && <div className="alert alert-error" role="alert">{formError}</div>}
      <form onSubmit={handleSubmit} noValidate>
        <div className="form-group"><label htmlFor="fullName">Full name</label><input id="fullName" name="fullName" className={`input${errors.fullName?' input-error':''}`} type="text" value={values.fullName} onChange={handleChange} maxLength={rules.fullNameMaxLength} />{errors.fullName && <span className="field-error">{errors.fullName}</span>}</div>
        <div className="form-group"><label htmlFor="studentId">Student ID</label><input id="studentId" name="studentId" className={`input${errors.studentId?' input-error':''}`} type="text" inputMode="numeric" placeholder="e.g. 241400055" value={values.studentId} onChange={handleChange} maxLength={9} />{errors.studentId && <span className="field-error">{errors.studentId}</span>}</div>
        <div className="form-group"><span className="form-label">University email</span><div className={`email-preview${idLooksValid?'':' email-preview-empty'}`}>{idLooksValid ? `${trimmedId}@${rules.emailDomain}` : 'Enter your student ID'}</div><span className="form-hint">Your password is your student ID.</span></div>
        <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>{submitting?'Creating account...':'Create account'}</button>
      </form>
      <div className="signup-text">Already have an account? <Link to="/login">Sign in</Link></div>
    </div></main>
  );
}
