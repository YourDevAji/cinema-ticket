import { useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

export default function SettingsPage() {
  const { theme, toggleTheme } = useTheme();
  const { profile } = useAuth();
  const [notifications, setNotifications] = useState({
    email: true,
    push: false,
    sms: false,
  });

  return (
    <>
      <header className="hero">
        <div className="hero-content">
          <p className="eyebrow">Settings</p>
          <h1>Application Settings</h1>
          <p className="muted">Customize your application preferences and notification settings.</p>
        </div>
      </header>

      <section className="form-section">
        <div className="form-section-header">
          <p className="eyebrow">Appearance</p>
          <h3>Theme Settings</h3>
        </div>
        <div className="settings-group">
          <div className="setting-item">
            <div>
              <strong>Theme Mode</strong>
              <p className="muted small">Choose between light and dark theme</p>
            </div>
            <button onClick={toggleTheme} className="theme-toggle">
              {theme === 'dark' ? '🌙 Dark' : '☀️ Light'}
            </button>
          </div>
        </div>
      </section>

      <section className="form-section">
        <div className="form-section-header">
          <p className="eyebrow">Notifications</p>
          <h3>Notification Preferences</h3>
        </div>
        <div className="settings-group">
          <div className="setting-item">
            <div>
              <strong>Email Notifications</strong>
              <p className="muted small">Receive notifications via email</p>
            </div>
            <label className="toggle">
              <input
                type="checkbox"
                checked={notifications.email}
                onChange={(e) => setNotifications({ ...notifications, email: e.target.checked })}
              />
              <span>{notifications.email ? 'On' : 'Off'}</span>
            </label>
          </div>
          <div className="setting-item">
            <div>
              <strong>Push Notifications</strong>
              <p className="muted small">Receive push notifications in browser</p>
            </div>
            <label className="toggle">
              <input
                type="checkbox"
                checked={notifications.push}
                onChange={(e) => setNotifications({ ...notifications, push: e.target.checked })}
              />
              <span>{notifications.push ? 'On' : 'Off'}</span>
            </label>
          </div>
          <div className="setting-item">
            <div>
              <strong>SMS Notifications</strong>
              <p className="muted small">Receive notifications via SMS</p>
            </div>
            <label className="toggle">
              <input
                type="checkbox"
                checked={notifications.sms}
                onChange={(e) => setNotifications({ ...notifications, sms: e.target.checked })}
              />
              <span>{notifications.sms ? 'On' : 'Off'}</span>
            </label>
          </div>
        </div>
      </section>

      <section className="form-section">
        <div className="form-section-header">
          <p className="eyebrow">Account</p>
          <h3>Account Information</h3>
        </div>
        <div className="settings-group">
          <div className="setting-item">
            <div>
              <strong>User ID</strong>
              <p className="muted small">Your unique account identifier</p>
            </div>
            <code className="setting-value">{profile?.id || 'N/A'}</code>
          </div>
          <div className="setting-item">
            <div>
              <strong>Role</strong>
              <p className="muted small">Your current role in the system</p>
            </div>
            <span className="chip">{profile?.role || 'N/A'}</span>
          </div>
          <div className="setting-item">
            <div>
              <strong>Account Status</strong>
              <p className="muted small">Verification status of your account</p>
            </div>
            <span className={`chip ${profile?.verified ? 'chip-success' : 'chip-warning'}`}>
              {profile?.verified ? '✓ Verified' : '⚠ Not Verified'}
            </span>
          </div>
        </div>
      </section>
    </>
  );
}

