import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navLinks = [
  { to: '/dashboard', label: 'Dashboard', icon: '📊', roles: null }, // All roles
  { to: '/movies', label: 'Movies', icon: '🎬', roles: null }, // All roles
  { to: '/bookings', label: 'Bookings', icon: '🎫', roles: null }, // All roles
  { to: '/seats', label: 'Seats', icon: '💺', roles: null }, // All roles
  { to: '/payments', label: 'Payments', icon: '💳', roles: null }, // All roles
  { to: '/locations', label: 'Locations', icon: '📍', roles: ['ADMIN', 'MANAGER'] }, // Admin/Manager only
  { to: '/categories', label: 'Categories', icon: '📂', roles: ['ADMIN', 'MANAGER'] }, // Admin/Manager only
  { to: '/users', label: 'Users', icon: '👥', roles: ['ADMIN'] }, // Admin only
];

export default function MobileMenu({ isOpen: externalIsOpen, onToggle }) {
  const { role } = useAuth();
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const menuRef = useRef(null);
  const isOpen = externalIsOpen !== undefined ? externalIsOpen : internalIsOpen;
  const setIsOpen = onToggle || setInternalIsOpen;

  // Filter navigation links based on user role
  const filteredLinks = navLinks.filter((link) => {
    // If no role restriction, show to all
    if (!link.roles) return true;
    // If user has no role, don't show restricted links
    if (!role) return false;
    // Check if user's role is in allowed roles
    return link.roles.includes(role);
  });

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.body.style.overflow = '';
    };
  }, [isOpen, setIsOpen]);

  const overlayContent = isOpen ? (
    <div className="mobile-menu-overlay" onClick={() => setIsOpen(false)}>
      <nav className="mobile-menu-nav" ref={menuRef} onClick={(e) => e.stopPropagation()}>
        <div className="mobile-menu-header">
          <strong>Menu</strong>
          <button className="mobile-menu-close" onClick={() => setIsOpen(false)}>×</button>
        </div>
        <div className="mobile-menu-links">
          {filteredLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) => (isActive ? 'active' : '')}
              onClick={() => setIsOpen(false)}
            >
              <span className="mobile-menu-icon">{link.icon}</span>
              <span>{link.label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  ) : null;

  return createPortal(overlayContent, document.body);
}

