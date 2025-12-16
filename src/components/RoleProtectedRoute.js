import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * RoleProtectedRoute - Protects routes based on user roles
 * @param {Object} props
 * @param {React.ReactNode} props.children - The component to render if access is granted
 * @param {string|string[]} props.allowedRoles - Single role string or array of allowed roles (e.g., 'ADMIN' or ['ADMIN', 'MANAGER'])
 * @param {boolean} props.requireAll - If true, user must have ALL roles (for multiple roles). Default: false (any role)
 */
export default function RoleProtectedRoute({ children, allowedRoles, requireAll = false }) {
  const { isAuthenticated, role } = useAuth();
  const location = useLocation();

  // First check authentication
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // If no role restriction, allow access
  if (!allowedRoles) {
    return children;
  }

  // Normalize allowedRoles to array
  const rolesArray = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];

  // Check if user has required role(s)
  const hasAccess = requireAll
    ? rolesArray.every(r => role === r) // User must have ALL roles
    : rolesArray.includes(role); // User needs ANY of the roles

  if (!hasAccess) {
    // Redirect to dashboard with access denied message
    return (
      <Navigate 
        to="/dashboard" 
        state={{ 
          from: location,
          message: 'Access denied. You do not have permission to access this page.',
          messageType: 'error'
        }} 
        replace 
      />
    );
  }

  return children;
}

