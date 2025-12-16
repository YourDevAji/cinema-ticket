import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useApi } from '../hooks/useApi';
import Field from '../components/Field';

export default function ProfilePage() {
  const { profile, email, setProfile } = useAuth();
  const { call, busy } = useApi();
  const [form, setForm] = useState({
    names: '',
    email: '',
    phoneNumber: '',
  });
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');

  useEffect(() => {
    if (profile) {
      setForm({
        names: profile.names || '',
        email: profile.email || email || '',
        phoneNumber: profile.phoneNumber || '',
      });
    }
  }, [profile, email]);

  const handleUpdate = async () => {
    if (!form.names || !form.email) {
      setMessageType('error');
      setMessage('Name and email are required');
      return;
    }

    setMessage('');
    const result = await call('Update profile', `/users/update/${profile.id}`, {
      method: 'PUT',
      data: form,
    });

    if (result) {
      const updatedProfile = await call('Get profile', `/users/getById/${profile.id}`);
      if (updatedProfile) {
        setProfile(updatedProfile);
        setMessageType('success');
        setMessage('Profile updated successfully');
      }
    } else {
      setMessageType('error');
      setMessage('Failed to update profile');
    }
  };

  return (
    <>
      <header className="hero">
        <div className="hero-content">
          <p className="eyebrow">Profile</p>
          <h1>My Profile</h1>
          <p className="muted">Manage your personal information and account details.</p>
        </div>
        <div className="hero-meta">
          {profile?.role && <span className="chip">Role: {profile.role}</span>}
        </div>
      </header>

      <section className="form-section">
        <div className="form-section-header">
          <p className="eyebrow">Personal Information</p>
          <h3>Edit Profile</h3>
        </div>
        <div className="subgrid">
          <Field
            label="Full Name"
            value={form.names}
            onChange={(v) => setForm({ ...form, names: v })}
            placeholder="Your full name"
            required
          />
          <Field
            label="Email"
            value={form.email}
            onChange={(v) => setForm({ ...form, email: v })}
            type="email"
            placeholder="your@email.com"
            required
          />
          <Field
            label="Phone Number"
            value={form.phoneNumber}
            onChange={(v) => setForm({ ...form, phoneNumber: v })}
            placeholder="0781234567"
          />
        </div>
        <div className="actions">
          <button onClick={handleUpdate} disabled={busy}>
            Update Profile
          </button>
        </div>
        {message && (
          <div className={`alert ${messageType === 'error' ? 'alert-error' : 'alert-success'}`} style={{ marginTop: '1rem' }}>
            {message}
          </div>
        )}
      </section>
    </>
  );
}

