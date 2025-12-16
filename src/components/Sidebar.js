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

export default function Sidebar({ open, onToggle }) {
  const { role } = useAuth();

  // Filter navigation links based on user role
  const filteredLinks = navLinks.filter((link) => {
    // If no role restriction, show to all
    if (!link.roles) return true;
    // If user has no role, don't show restricted links
    if (!role) return false;
    // Check if user's role is in allowed roles
    return link.roles.includes(role);
  });

  return (
    <aside className={`sidebar ${open ? 'open' : 'collapsed'}`}>
      <div className="sidebar-head">
        {open && (
          <div>
            <p className="eyebrow small">Navigation</p>
            <strong>Cinema Console</strong>
          </div>
        )}
        <button className="sidebar-toggle" onClick={onToggle} title={open ? 'Collapse sidebar' : 'Expand sidebar'}>
          {open ? '◀' : '▶'}
        </button>
      </div>
      <div className="sidebar-links">
        {filteredLinks.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) => (isActive ? 'active' : '')}
            title={!open ? link.label : ''}
          >
            <span className="sidebar-icon">{link.icon}</span>
            {open && <span className="sidebar-label">{link.label}</span>}
          </NavLink>
        ))}
      </div>
    </aside>
  );
}
