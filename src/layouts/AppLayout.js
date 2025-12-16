import { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import GlobalSearch from '../components/GlobalSearch';
import ProfileDropdown from '../components/ProfileDropdown';
import Footer from '../components/Footer';
import Sidebar from '../components/Sidebar';
import MobileMenu from '../components/MobileMenu';

export default function AppLayout() {
  const { isAuthenticated } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 960);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 8);
    };

    const handleResize = () => {
      setIsMobile(window.innerWidth < 960);
      if (window.innerWidth >= 960) {
        setSidebarOpen(true);
      }
    };

    handleScroll();
    handleResize();
    window.addEventListener('scroll', handleScroll);
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  useEffect(() => {
    if (isMobile && menuOpen) {
      document.body.classList.add('menu-open');
    } else {
      document.body.classList.remove('menu-open');
    }
    return () => {
      document.body.classList.remove('menu-open');
    };
  }, [isMobile, menuOpen]);

  return (
    <div className="page shell">
      <nav className={`topnav ${scrolled && !isMobile ? 'scrolled' : ''} ${isMobile ? 'mobile' : ''}`}>
        {isMobile ? (
          <>
            <div className="mobile-header-container">
              <button 
                className="mobile-menu-button" 
                onClick={() => setMenuOpen(!menuOpen)}
                aria-label="Toggle menu"
              >
                <span className={`hamburger ${menuOpen ? 'open' : ''}`}>
                  <span></span>
                  <span></span>
                  <span></span>
                </span>
              </button>
              <div className="mobile-search-container">
                <GlobalSearch />
              </div>
              {isAuthenticated && (
                <div className="mobile-profile-container">
                  <ProfileDropdown />
                </div>
              )}
            </div>
            <MobileMenu isOpen={menuOpen} onToggle={setMenuOpen} />
          </>
        ) : (
          <>
            <div className="brand">
              <span role="img" aria-label="clapper">
                🎬
              </span>
              <div>
                <strong>Cinema Ticket Console</strong>
                <p className="muted small">Manage your cinema operations</p>
              </div>
            </div>
            <div className="nav-meta">
              <GlobalSearch />
              <button
                className="nav-icon-btn"
                onClick={toggleTheme}
                title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              >
                {theme === 'dark' ? '☀️' : '🌙'}
              </button>
              {isAuthenticated && <ProfileDropdown />}
            </div>
          </>
        )}
      </nav>

      <div className="shell-body" style={{ '--sidebar-width': sidebarOpen && !isMobile ? '240px' : isMobile ? '0' : '64px' }}>
        {!isMobile && <Sidebar open={sidebarOpen} onToggle={() => setSidebarOpen((v) => !v)} />}
        <main className="content">
          <Outlet />
          <Footer />
        </main>
      </div>
    </div>
  );
}


