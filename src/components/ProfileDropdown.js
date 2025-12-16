import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProfileDropdown() {
  const { email, profile, logout } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState({ top: 0, right: 0 });
  const [isMobile, setIsMobile] = useState(window.innerWidth < 960);
  const dropdownRef = useRef(null);
  const triggerRef = useRef(null);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 960);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target) &&
          triggerRef.current && !triggerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      // Calculate position for mobile portal
      if (isMobile && triggerRef.current) {
        const rect = triggerRef.current.getBoundingClientRect();
        setMenuPosition({
          top: rect.bottom + 8,
          right: window.innerWidth - rect.right,
        });
      }
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, isMobile]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const userInitials = profile?.names
    ? profile.names
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : email?.[0]?.toUpperCase() || 'U';

  const menuContent = isOpen ? (
    <div 
      className={`profile-menu ${isMobile ? 'profile-menu-mobile-portal' : ''}`}
      ref={dropdownRef}
      style={isMobile ? {
        position: 'fixed',
        top: `${menuPosition.top}px`,
        right: `${menuPosition.right}px`,
        zIndex: 1200,
      } : {}}
    >
      <button onClick={() => { navigate('/profile'); setIsOpen(false); }}>
        👤 Profile
      </button>
      <button onClick={() => { navigate('/settings'); setIsOpen(false); }}>
        ⚙️ Settings
      </button>
      <div className="profile-menu-divider" />
      <button onClick={handleLogout} className="profile-menu-logout">
        🚪 Logout
      </button>
    </div>
  ) : null;

  return (
    <>
      <div className="profile-dropdown">
        <button 
          className="profile-trigger" 
          ref={triggerRef}
          onClick={() => setIsOpen(!isOpen)}
        >
          <div className="profile-avatar">{userInitials}</div>
          <span className="profile-name">{profile?.names || email || 'User'}</span>
          <span className="profile-arrow">{isOpen ? '▲' : '▼'}</span>
        </button>
        {!isMobile && menuContent}
      </div>
      {isMobile && createPortal(menuContent, document.body)}
    </>
  );
}

