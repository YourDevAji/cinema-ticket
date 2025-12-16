import { Link } from 'react-router-dom';

export default function LandingPage() {
  const highlights = [
    { title: 'Security built-in', body: 'OTP login, password reset via email, role-based UX, and JWT capture by default.' },
    { title: 'Productive CRUD', body: 'Reusable tables with global and column search, pagination, and inline actions.' },
    { title: 'Analytics-first', body: 'Dashboard tiles, recent samples, and quick actions keep you on track.' },
  ];

  const steps = [
    'Sign up, verify OTP, login to capture JWT and role.',
    'Create locations, then users tied to those locations.',
    'Book seats, add payments, attach movies and categories.',
    'Search globally across entities and filter tables inline.',
    'Export data via APIs with your saved Authorization header.',
  ];

  const pillars = [
    { label: 'Entities', value: '9', desc: 'Users, Bookings, Movies, Seats, Payments, Locations, Categories, Auth, Dashboard' },
    { label: 'Security', value: '2FA', desc: 'OTP + password reset by email' },
    { label: 'Pages', value: '10+', desc: 'Landing, Dashboard, Auth, CRUD views' },
  ];

  return (
    <div className="landing">
      <header className="hero hero-split">
        <div className="stack">
          <p className="eyebrow">Cinema Ticket • Modern admin</p>
          <h1>All-in-one console for cinema operations</h1>
          <p className="muted">
            Manage movies, bookings, seats, payments, and users in a unified, responsive interface. Two-factor login, password reset via email, and role-aware
            navigation keep data safe.
          </p>
          <div className="chips">
            <Link className="chip link" to="/login">
              Login
            </Link>
            <Link className="chip link" to="/signup">
              Sign up
            </Link>
          </div>
          <div className="pill-list">
            {pillars.map((p) => (
              <div key={p.label} className="pill-item">
                <strong>{p.value}</strong>
                <span>{p.label}</span>
                <p className="muted small">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="card hero-card">
          <div className="card-head">
            <p className="eyebrow">Quick links</p>
            <h3>Hit the ground running</h3>
          </div>
          <ul className="muted">
            <li>Use sign up, verify, then login to capture your token.</li>
            <li>Create users, bookings, seats, and payments.</li>
            <li>Filter every table; search globally from the top bar.</li>
            <li>Role badge appears after login for clarity.</li>
          </ul>
          <div className="actions">
            <Link className="chip link" to="/dashboard">
              Open dashboard
            </Link>
            <Link className="chip link" to="/movies">
              Add movie
            </Link>
          </div>
        </div>
      </header>

      <section className="grid">
        {highlights.map((h) => (
          <div className="card" key={h.title}>
            <div className="card-head">
              <p className="eyebrow">Feature</p>
              <h3>{h.title}</h3>
            </div>
            <p className="muted">{h.body}</p>
          </div>
        ))}
      </section>

      <section className="card">
        <div className="card-head">
          <p className="eyebrow">Flow</p>
          <h3>How to demo end-to-end</h3>
        </div>
        <ol className="muted">
          {steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
      </section>
    </div>
  );
}

