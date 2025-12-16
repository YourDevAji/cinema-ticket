import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useApi } from '../hooks/useApi';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { call, busy, last } = useApi();
  const { token, setAuth } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState('password'); // 'password' or 'otp'
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');

  useEffect(() => {
    if (token) {
      navigate('/dashboard', { replace: true });
    }
  }, [token, navigate]);

  // Step 1: Verify email + password, then send OTP
  const handlePasswordLogin = async () => {
    if (!email || !password) {
      setMessageType('error');
      setMessage('Please enter both email and password.');
      return;
    }

    setMessage('');
    const result = await call('Verify password', '/auth/verify-password', {
      method: 'POST',
      data: { email, password },
    });

    if (!result) {
      setMessageType('error');
      setMessage(last?.payload || 'Invalid email or password.');
      return;
    }

    // Password verified, now send OTP
    setSending(true);
    try {
      const result = await call('Send OTP', '/auth/request-reset', {
        method: 'POST',
        data: { email },
      });
      if (result) {
        setStep('otp');
        setMessageType('success');
        setMessage('Password verified. OTP sent to your email.');
      } else {
        setMessageType('error');
        setMessage(last?.payload || 'Failed to send OTP. Try again.');
      }
    } finally {
      setSending(false);
    }
  };

  // Step 2: Verify OTP and complete login
  const handleOtpVerify = async () => {
    if (!email || !otp) {
      setMessageType('error');
      setMessage('Please enter the OTP code.');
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
      setMessage(last?.payload || 'Invalid or expired OTP. Please try again.');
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
      setMessage('Logged in successfully. Redirecting…');
      setTimeout(() => navigate(from, { replace: true }), 1000);
    }
  };

  return (
    <>
      <header className="hero">
        <p className="eyebrow">Login</p>
        <h1>Access your cinema dashboard</h1>
        <p className="muted">
          {step === 'password'
            ? 'Enter your email and password to continue.'
            : 'Enter the OTP code sent to your email to complete login.'}
        </p>
        <div className="chips">
        </div>
      </header>

      <section className="grid">
        <div className="card">
          <div className="card-head">
            <h3>{step === 'password' ? 'Login with password' : 'Verify OTP'}</h3>
          </div>
          {step === 'password' ? (
            <>
              <div className="subgrid two">
                <Field
                  label="Email"
                  value={email}
                  onChange={setEmail}
                  placeholder="you@example.com"
                  disabled={busy || sending}
                />
                <Field
                  label="Password"
                  type="password"
                  value={password}
                  onChange={setPassword}
                  disabled={busy || sending}
                />
              </div>
              <div className="actions">
                <button onClick={handlePasswordLogin} disabled={busy || sending}>
                  {busy === 'Verify password' || sending ? 'Verifying…' : 'Continue'}
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="subgrid two">
                <Field label="Email" value={email} onChange={() => {}} disabled />
                <Field
                  label="OTP Code"
                  value={otp}
                  onChange={setOtp}
                  placeholder="Enter 6-digit code"
                  disabled={busy}
                />
              </div>
              <div className="actions">
                <button onClick={handleOtpVerify} disabled={busy}>
                  {busy ? 'Verifying…' : 'Verify & Login'}
                </button>
                <button
                  className="ghost"
                  onClick={() => {
                    setStep('password');
                    setOtp('');
                    setMessage('');
                  }}
                  disabled={busy}
                >
                  Back
                </button>
              </div>
            </>
          )}
          {message && (
            <div className={`alert ${messageType === 'error' ? 'alert-error' : 'alert-success'}`}>
              {message}
            </div>
          )}
          <p className="muted small">
            {step === 'password' && (
              <>
                Don't have an account? <Link to="/signup">Sign up</Link>
                {' • '}
                <Link to="/reset-password">Forgot password?</Link>
              </>
            )}
          </p>
        </div>
      </section>
    </>
  );
}

function Field({ label, value, onChange, type = 'text', placeholder, disabled }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
      />
    </label>
  );
}


