import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useApi } from '../hooks/useApi';
import { useAuth } from '../context/AuthContext';

export default function VerifyPage() {
  const { call, busy, last } = useApi();
  const { token, setAuth } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState(location.state?.email || '');
  const [otp, setOtp] = useState('');
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');

  useEffect(() => {
    if (token) {
      navigate('/dashboard', { replace: true });
    }
  }, [token, navigate]);

  const handleVerifyAndLogin = async () => {
    if (!email || !otp) {
      setMessageType('error');
      setMessage('Please enter both email and OTP code.');
      return;
    }

    setMessage('');

    // Convert OTP to integer for backend
    const otpInt = parseInt(otp, 10);
    if (isNaN(otpInt)) {
      setMessageType('error');
      setMessage('OTP must be a valid number.');
      return;
    }

    // Verify OTP
    const verified = await call('Verify OTP', '/auth/verify-otp', {
      method: 'POST',
      data: { email, otp: otpInt },
    });
    if (!verified) {
      setMessageType('error');
      setMessage(last?.payload || 'Verification failed. Check the code and try again.');
      return;
    }

    // OTP verified, now get JWT token
    const payload = await call('Get token', '/auth/login', {
      method: 'POST',
      data: { email, otp: otpInt },
    });
    if (!payload?.token) {
      setMessageType('error');
      setMessage(last?.payload || 'Failed to get session token.');
      return;
    }

    // Get user profile and complete login
    const profile = await call('Profile by email', `/users/getByEmail/${email}`);
    if (profile) {
      setAuth(payload.token, email, profile);
      setMessageType('success');
      setMessage('Verified and logged in. Redirecting…');
      setTimeout(() => navigate('/dashboard', { replace: true }), 1000);
    }
  };

  return (
    <>
      <header className="hero">
        <p className="eyebrow">Verify account</p>
        <h1>Enter the OTP from your email</h1>
        <p className="muted">After successful verification, we&apos;ll log you in and take you to the dashboard.</p>
        <div className="chips">
        </div>
      </header>

      <section className="grid">
        <div className="card">
          <div className="card-head">
            <h3>Verification</h3>
          </div>
          <div className="subgrid two">
            <Field label="Email" value={email} onChange={setEmail} />
            <Field label="OTP" value={otp} onChange={setOtp} />
          </div>
          <div className="actions">
            <button onClick={handleVerifyAndLogin} disabled={busy}>
              {busy ? 'Verifying…' : 'Verify & continue'}
            </button>
          </div>
          <p className="muted small">
            Need to start over? <Link to="/signup">Create a new account</Link> or <Link to="/login">go back to login</Link>.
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


