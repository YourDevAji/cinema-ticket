import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApi } from '../hooks/useApi';
import { useAuth } from '../context/AuthContext';
import LocationSelector from '../components/LocationSelector';

export default function SignupPage() {
  const { call, busy, last } = useApi();
  const { token } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    names: 'Ava Admin',
    email: 'ava@example.com',
    phoneNumber: '0781234567',
    role: 'ADMIN',
    password: 'ChangeMe123!',
    locationId: '',
  });
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');

  useEffect(() => {
    if (token) {
      navigate('/dashboard', { replace: true });
    }
  }, [token, navigate]);

  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSignup = async () => {
    setMessage('');
    // Prepare payload with location object if locationId is provided
    const payload = {
      names: form.names,
      email: form.email,
      phoneNumber: form.phoneNumber,
      role: form.role,
      password: form.password,
      ...(form.locationId && { location: { id: form.locationId } }),
    };
    const result = await call('Sign up', '/auth/signup', { method: 'POST', data: payload });
    if (result) {
      setMessageType('success');
      setMessage('Account created. We sent an OTP to your email.');
      navigate('/verify', { state: { email: form.email } });
    } else {
      setMessageType('error');
      setMessage(last?.payload || 'Signup failed. Check the details or try another email.');
    }
  };

  return (
    <>
      <header className="hero">
        <p className="eyebrow">Sign up</p>
        <h1>Create an account</h1>
        <p className="muted">We&apos;ll send a one-time password (OTP) to your email to verify your account.</p>
        <div className="chips">
        </div>
      </header>

      <section className="grid">
        <div className="card">
          <div className="card-head">
            <h3>Account details</h3>
          </div>
          <div className="subgrid">
            <Field label="Names" value={form.names} onChange={(v) => handleChange('names', v)} />
            <Field label="Email" value={form.email} onChange={(v) => handleChange('email', v)} />
            <Field label="Phone" value={form.phoneNumber} onChange={(v) => handleChange('phoneNumber', v)} />
            <RoleField value={form.role} onChange={(v) => handleChange('role', v)} />
            <LocationSelector
              label="Location"
              value={form.locationId}
              onChange={(v) => handleChange('locationId', v)}
            />
            <Field label="Password" type="password" value={form.password} onChange={(v) => handleChange('password', v)} />
          </div>
          <div className="actions">
            <button 
              onClick={handleSignup} 
              disabled={busy || !form.names || !form.email || !form.phoneNumber || !form.role || !form.password}
            >
              {busy === 'Sign up' ? 'Creating account…' : 'Create account'}
            </button>
          </div>
          <p className="muted small">
            Already verified? <Link to="/login">Login instead</Link>.
          </p>
          {message && (
            <div className={`alert ${messageType === 'error' ? 'alert-error' : 'alert-success'}`}>
              {message}
            </div>
          )}
        </div>

      </section>
    </>
  );
}

function Field({ label, value, onChange, type = 'text', placeholder }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
    </label>
  );
}

function RoleField({ value, onChange }) {
  return (
    <label className="field">
      <span>Role</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="field-select"
      >
        <option value="ADMIN">Admin</option>
        <option value="USER">User</option>
        <option value="MANAGER">Manager</option>
      </select>
    </label>
  );
}

