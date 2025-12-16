import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useApi } from '../hooks/useApi';
import { useAuth } from '../context/AuthContext';

export default function ResetPasswordPage() {
  const { call, busy, last } = useApi();
  const { token } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState(location.state?.email || '');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [step, setStep] = useState(email ? 'reset' : 'request'); // 'request' or 'reset'
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');

  useEffect(() => {
    if (token) {
      navigate('/dashboard', { replace: true });
    }
  }, [token, navigate]);

  // Step 1: Request OTP for password reset
  const handleRequestReset = async () => {
    if (!email) {
      setMessageType('error');
      setMessage('Please enter your email address.');
      return;
    }

    setMessage('');
    setSending(true);
    try {
      const result = await call('Request password reset', '/auth/request-reset', {
        method: 'POST',
        data: { email },
      });
      if (result) {
        setStep('reset');
        setMessageType('success');
        setMessage('OTP sent to your email. Please check your inbox.');
      } else {
        setMessageType('error');
        setMessage(last?.payload || 'Failed to send reset code. Please try again.');
      }
    } finally {
      setSending(false);
    }
  };

  // Step 2: Reset password with OTP
  const handleResetPassword = async () => {
    if (!email || !otp || !newPassword || !confirmPassword) {
      setMessageType('error');
      setMessage('Please fill in all fields.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setMessageType('error');
      setMessage('Passwords do not match.');
      return;
    }

    if (newPassword.length < 6) {
      setMessageType('error');
      setMessage('Password must be at least 6 characters long.');
      return;
    }

    setMessage('');

    // PasswordResetRequest expects otp as String (not Integer)
    const result = await call('Reset password', '/auth/reset-password', {
      method: 'POST',
      data: { email, otp, newPassword },
    });

    if (result) {
      setMessageType('success');
      setMessage('Password reset successful! Redirecting to login...');
      setTimeout(() => navigate('/login', { state: { email } }), 2000);
    } else {
      setMessageType('error');
      setMessage(last?.payload || 'Password reset failed. Please check your OTP and try again.');
    }
  };

  return (
    <>
      <header className="hero">
        <p className="eyebrow">Reset Password</p>
        <h1>{step === 'request' ? 'Forgot your password?' : 'Set new password'}</h1>
        <p className="muted">
          {step === 'request'
            ? "Enter your email address and we'll send you a code to reset your password."
            : 'Enter the OTP code from your email and your new password.'}
        </p>
        <div className="chips">
        </div>
      </header>

      <section className="grid">
        <div className="card">
          <div className="card-head">
            <h3>{step === 'request' ? 'Request reset code' : 'Reset password'}</h3>
          </div>
          {step === 'request' ? (
            <>
              <div className="subgrid">
                <Field
                  label="Email"
                  value={email}
                  onChange={setEmail}
                  placeholder="you@example.com"
                  disabled={busy || sending}
                />
              </div>
              <div className="actions">
                <button onClick={handleRequestReset} disabled={busy || sending}>
                  {sending ? 'Sending code…' : 'Send reset code'}
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="subgrid">
                <Field label="Email" value={email} onChange={() => {}} disabled />
                <Field
                  label="OTP Code"
                  value={otp}
                  onChange={setOtp}
                  placeholder="Enter 6-digit code"
                  disabled={busy}
                />
                <Field
                  label="New Password"
                  type="password"
                  value={newPassword}
                  onChange={setNewPassword}
                  placeholder="Enter new password"
                  disabled={busy}
                />
                <Field
                  label="Confirm Password"
                  type="password"
                  value={confirmPassword}
                  onChange={setConfirmPassword}
                  placeholder="Confirm new password"
                  disabled={busy}
                />
              </div>
              <div className="actions">
                <button onClick={handleResetPassword} disabled={busy}>
                  {busy === 'Reset password' ? 'Resetting…' : 'Reset password'}
                </button>
                <button
                  className="ghost"
                  onClick={() => {
                    setStep('request');
                    setOtp('');
                    setNewPassword('');
                    setConfirmPassword('');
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
            Remember your password? <Link to="/login">Back to login</Link>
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

