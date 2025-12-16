import { useEffect, useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';

export default function AuthLayout() {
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
    <div className="page auth-shell">
      <header className={`topnav auth-nav ${scrolled ? 'scrolled' : ''}`}>
        <div className="brand">
          <span role="img" aria-label="clapper">
            🎬
          </span>
          <div>
            <strong>Cinema Ticket</strong>
            <p className="muted small">Secure access to your cinema console</p>
          </div>
        </div>
        <nav className="nav-meta">
          <button className="ghost small" onClick={toggleTheme} title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
          <Link to="/" className="chip link">
            Back to site
          </Link>
        </nav>
      </header>

      <main className="content auth-content">
        <Outlet />
      </main>
    </div>
  );
}


