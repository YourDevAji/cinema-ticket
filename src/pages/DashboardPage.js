import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useApi } from '../hooks/useApi';
import { useAuth } from '../context/AuthContext';

export default function DashboardPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { call } = useApi();
  const { profile } = useAuth();
  const [accessMessage, setAccessMessage] = useState(null);
  const [stats, setStats] = useState({
    movies: 0,
    bookings: 0,
    seats: 0,
    payments: 0,
    locations: 0,
    users: 0,
  });
  const [samples, setSamples] = useState({
    movies: [],
    bookings: [],
    payments: [],
  });

  const fetchAll = async () => {
    const [moviesData, bookingsData, seatsData, paymentsData, locationsData, usersData] = await Promise.all([
      call('Dashboard: movies', '/movies/allMovies'),
      call('Dashboard: bookings', '/booking/allBookings'),
      call('Dashboard: seats', '/seats/getAllSeats'),
      call('Dashboard: payments', '/payments/getAllPayments'),
      call('Dashboard: locations', '/locations'),
      call('Dashboard: users', '/users/all'),
    ]);

    setStats({
      movies: moviesData?.length || 0,
      bookings: bookingsData?.length || 0,
      seats: seatsData?.length || 0,
      payments: paymentsData?.length || 0,
      locations: locationsData?.length || 0,
      users: usersData?.length || 0,
    });

    setSamples({
      movies: moviesData?.slice(0, 5) || [],
      bookings: bookingsData?.slice(0, 5) || [],
      payments: paymentsData?.slice(0, 5) || [],
    });
  };

  useEffect(() => {
    fetchAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Check for access denied message from navigation state
  useEffect(() => {
    if (location.state?.message) {
      setAccessMessage({
        text: location.state.message,
        type: location.state.messageType || 'error',
      });
      // Clear the message after 5 seconds
      const timer = setTimeout(() => setAccessMessage(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [location.state]);

  const statCards = [
    { label: 'Movies', value: stats.movies, to: '/movies', icon: '🎬', color: 'blue' },
    { label: 'Bookings', value: stats.bookings, to: '/bookings', icon: '🎫', color: 'green' },
    { label: 'Seats', value: stats.seats, to: '/seats', icon: '💺', color: 'purple' },
    { label: 'Payments', value: stats.payments, to: '/payments', icon: '💳', color: 'orange' },
    { label: 'Locations', value: stats.locations, to: '/locations', icon: '📍', color: 'red' },
    { label: 'Users', value: stats.users, to: '/users', icon: '👥', color: 'cyan' },
  ];

  const quickActions = [
    { label: 'Create Booking', to: '/bookings', icon: '➕', roles: null }, // All roles
    { label: 'Add Movie', to: '/movies', icon: '🎬', roles: null }, // All roles
    { label: 'Manage Seats', to: '/seats', icon: '💺', roles: null }, // All roles
    { label: 'Process Payment', to: '/payments', icon: '💳', roles: null }, // All roles
    { label: 'Manage Locations', to: '/locations', icon: '📍', roles: ['ADMIN', 'MANAGER'] }, // Admin/Manager only
    { label: 'Manage Categories', to: '/categories', icon: '📂', roles: ['ADMIN', 'MANAGER'] }, // Admin/Manager only
    { label: 'View Users', to: '/users', icon: '👥', roles: ['ADMIN'] }, // Admin only
  ];

  // Filter quick actions based on user role
  const filteredQuickActions = quickActions.filter((action) => {
    if (!action.roles) return true; // Show to all if no role restriction
    if (!profile?.role) return false; // Hide if user has no role
    return action.roles.includes(profile.role);
  });

  return (
    <>
      {accessMessage && (
        <div className={`card ${accessMessage.type === 'error' ? 'error-message' : ''}`} style={{ 
          marginBottom: '1rem', 
          background: accessMessage.type === 'error' ? 'rgba(239, 68, 68, 0.1)' : 'var(--bg-card)',
          border: accessMessage.type === 'error' ? '1px solid rgba(239, 68, 68, 0.3)' : '1px solid var(--border-secondary)',
        }}>
          <p style={{ 
            color: accessMessage.type === 'error' ? '#dc2626' : 'var(--text-primary)',
            margin: 0 
          }}>
            {accessMessage.text}
          </p>
        </div>
      )}
      <header className="hero">
        <div className="hero-content">
          <p className="eyebrow">Dashboard</p>
          <h1>Business Overview</h1>
          <p className="muted">
            Monitor your cinema operations, track key metrics, and manage all aspects of your booking system.
          </p>
        </div>
        <div className="hero-meta">
          {profile?.role && <span className="chip">Role: {profile.role}</span>}
        </div>
      </header>

      {/* Statistics Grid */}
      <section className="stats-grid">
        {statCards.map((card) => (
          <div
            key={card.label}
            className="stat-card"
            onClick={() => navigate(card.to)}
            style={{ cursor: 'pointer' }}
          >
            <div className="stat-icon">{card.icon}</div>
            <div className="stat-content">
              <p className="stat-label">{card.label}</p>
              <h2 className="stat-value">{card.value.toLocaleString()}</h2>
            </div>
            <div className="stat-arrow">→</div>
          </div>
        ))}
      </section>

      {/* Quick Actions & Recent Activity */}
      <section className="dashboard-grid">
        <div className="card">
          <div className="card-head">
            <p className="eyebrow">Quick Actions</p>
            <h3>Common Tasks</h3>
          </div>
          <div className="quick-actions">
            {filteredQuickActions.map((action) => (
              <button
                key={action.label}
                className="quick-action-btn"
                onClick={() => navigate(action.to)}
              >
                <span className="quick-action-icon">{action.icon}</span>
                <span>{action.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-head">
            <p className="eyebrow">Recent Activity</p>
            <h3>Latest Records</h3>
          </div>
          <div className="recent-list">
            {samples.movies.length > 0 && (
              <div className="recent-section">
                <p className="recent-section-title">🎬 Recent Movies</p>
                {samples.movies.map((m) => {
                  // Safely extract category value
                  let categoryValue = 'No category';
                  if (m.category) {
                    if (typeof m.category === 'string') {
                      categoryValue = m.category;
                    } else if (m.category.categoryType) {
                      categoryValue = m.category.categoryType;
                    } else if (m.category.name) {
                      categoryValue = m.category.name;
                    }
                  }
                  return (
                    <div key={m.id || m.title} className="recent-item">
                      <strong>{m.title}</strong>
                      <span className="muted">{m.language} • {categoryValue}</span>
                    </div>
                  );
                })}
              </div>
            )}
            {samples.bookings.length > 0 && (
              <div className="recent-section">
                <p className="recent-section-title">🎫 Recent Bookings</p>
                {samples.bookings.map((b) => (
                  <div key={b.id} className="recent-item">
                    <strong>{b.showTime}</strong>
                    <span className="muted">{b.paymentStatus}</span>
                  </div>
                ))}
              </div>
            )}
            {samples.payments.length > 0 && (
              <div className="recent-section">
                <p className="recent-section-title">💳 Recent Payments</p>
                {samples.payments.map((p) => (
                  <div key={p.id || `${p.method}-${p.amount}`} className="recent-item">
                    <strong>{p.amount} RWF</strong>
                    <span className="muted">{p.method} • {p.status}</span>
                  </div>
                ))}
              </div>
            )}
            {samples.movies.length + samples.bookings.length + samples.payments.length === 0 && (
              <p className="muted">No recent activity. Start by creating bookings, movies, or processing payments.</p>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

