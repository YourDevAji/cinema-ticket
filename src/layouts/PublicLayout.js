import { useEffect, useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function PublicLayout() {
  const { isAuthenticated } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 8);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="page public-shell">
      <header className={`topnav public-nav ${scrolled ? 'scrolled' : ''}`}>
        <div className="brand">
          <span role="img" aria-label="clapper">
            🎬
          </span>
          <div>
            <strong>Cinema Ticket</strong>
            <p className="muted small">Book, manage, and analyze your cinema operations</p>
          </div>
        </div>
        <nav className="nav-meta">
          <button className="ghost small" onClick={toggleTheme} title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
          {isAuthenticated ? (
            <Link to="/dashboard" className="chip link">
              Go to dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" className="chip link">
                Login
              </Link>
              <Link to="/signup" className="chip link">
                Sign up
              </Link>
            </>
          )}
        </nav>
      </header>

      <main className="content">
        <Outlet />
        <footer className="footer">
          <p className="muted small">© {new Date().getFullYear()} Cinema Ticket. All rights reserved.</p>
        </footer>
      </main>
    </div>
  );
}


