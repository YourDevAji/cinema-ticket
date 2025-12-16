import { useState } from 'react';
import { useApi } from '../hooks/useApi';
import { useAuth } from '../context/AuthContext';
import ResponsePanel from '../components/ResponsePanel';

export default function AuthPage() {
  const { call, busy, last } = useApi();
  const { setAuth, email, logout } = useAuth();

  const [signup, setSignup] = useState({
    names: 'Ava Admin',
    email: email || 'ava@example.com',
    phoneNumber: '0781234567',
    role: 'ADMIN',
    password: 'ChangeMe123!',
  });
  const [otp, setOtp] = useState('');
  const [loginEmail, setLoginEmail] = useState(signup.email);
  const [reset, setReset] = useState({ email: signup.email, otp: '', newPassword: 'NewPassword123!' });

  const handleSignup = () => call('Sign up', '/auth/signup', { method: 'POST', data: signup });

  const handleVerifyOtp = () => call('Verify OTP', '/auth/verify-otp', { method: 'POST', data: { email: loginEmail, otp } });

  const handleLogin = async () => {
    const payload = await call('Login', '/auth/login', { method: 'POST', data: { email: loginEmail, otp } });
    if (payload?.token) {
      const profile = await call('Profile by email', `/users/getByEmail/${loginEmail}`);
      setAuth(payload.token, loginEmail, profile);
    }
  };

  const handleRequestReset = () => call('Request reset', '/auth/request-reset', { method: 'POST', data: { email: reset.email } });

  const handleResetPassword = () => call('Reset password', '/auth/reset-password', { method: 'POST', data: reset });

  return (
    <>
      <header className="hero">
        <p className="eyebrow">Authentication</p>
        <h1>Two-factor login, reset by email, and role capture</h1>
        <p className="muted">Signup → verify OTP → login → store JWT + profile. All flows are separated into focused panels.</p>
        <div className="chips">
          <span className="chip">Status: {busy || 'Idle'}</span>
          <span className="chip">Current email: {loginEmail || 'not set'}</span>
        </div>
      </header>

      <section className="grid">
        <div className="card">
          <div className="card-head">
            <p className="eyebrow">Step 1</p>
            <h3>Create account</h3>
          </div>
          <div className="subgrid">
            <Field label="Names" value={signup.names} onChange={(v) => setSignup({ ...signup, names: v })} />
            <Field
              label="Email"
              value={signup.email}
              onChange={(v) => {
                setSignup({ ...signup, email: v });
                setLoginEmail(v);
                setReset({ ...reset, email: v });
              }}
            />
            <Field label="Phone" value={signup.phoneNumber} onChange={(v) => setSignup({ ...signup, phoneNumber: v })} />
            <Field label="Role" value={signup.role} onChange={(v) => setSignup({ ...signup, role: v })} />
            <Field label="Password" type="password" value={signup.password} onChange={(v) => setSignup({ ...signup, password: v })} />
          </div>
          <div className="actions">
            <button onClick={handleSignup}>Sign up</button>
            <button className="ghost" onClick={logout}>
              Clear token
            </button>
          </div>
          <p className="muted small">An OTP is emailed after signup. Use it to verify below.</p>
        </div>

        <div className="card">
          <div className="card-head">
            <p className="eyebrow">Step 2</p>
            <h3>Verify & login</h3>
          </div>
          <div className="subgrid two">
            <Field label="Email" value={loginEmail} onChange={setLoginEmail} />
            <Field label="OTP" value={otp} onChange={setOtp} />
          </div>
          <div className="actions">
            <button onClick={handleVerifyOtp}>Verify OTP</button>
            <button className="accent" onClick={handleLogin}>
              Login & save token
            </button>
          </div>
          <p className="muted small">On success we fetch the user profile to capture role for role-based UI.</p>
        </div>

        <div className="card">
          <div className="card-head">
            <p className="eyebrow">Step 3</p>
            <h3>Password reset</h3>
          </div>
          <div className="subgrid">
            <Field label="Email" value={reset.email} onChange={(v) => setReset({ ...reset, email: v })} />
            <Field label="OTP" value={reset.otp} onChange={(v) => setReset({ ...reset, otp: v })} />
            <Field label="New password" type="password" value={reset.newPassword} onChange={(v) => setReset({ ...reset, newPassword: v })} />
          </div>
          <div className="actions">
            <button onClick={handleRequestReset}>Send reset OTP</button>
            <button className="ghost" onClick={handleResetPassword}>
              Reset password
            </button>
          </div>
        </div>

        <ResponsePanel last={last} />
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

