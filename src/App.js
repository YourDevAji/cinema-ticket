import './App.css';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import RoleProtectedRoute from './components/RoleProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import PublicLayout from './layouts/PublicLayout';
import AuthLayout from './layouts/AuthLayout';
import AppLayout from './layouts/AppLayout';
import LandingPage from './pages/LandingPage';
import DashboardPage from './pages/DashboardPage';
import MoviesPage from './pages/MoviesPage';
import BookingsPage from './pages/BookingsPage';
import SeatsPage from './pages/SeatsPage';
import PaymentsPage from './pages/PaymentsPage';
import LocationsPage from './pages/LocationsPage';
import CategoriesPage from './pages/CategoriesPage';
import UsersPage from './pages/UsersPage';
import ProfilePage from './pages/ProfilePage';
import SettingsPage from './pages/SettingsPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import VerifyPage from './pages/VerifyPage';
import ResetPasswordPage from './pages/ResetPasswordPage';

function App() {
  return (
    <ThemeProvider>
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public marketing site */}
          <Route element={<PublicLayout />}>
          <Route path="/" element={<LandingPage />} />
          </Route>

          {/* Authentication flows */}
          <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/verify" element={<VerifyPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
          </Route>

          {/* Authenticated application area */}
            <Route
              element={
                <ProtectedRoute>
                <AppLayout />
                </ProtectedRoute>
              }
          >
            {/* Public authenticated routes - all roles */}
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/movies" element={<MoviesPage />} />
            <Route path="/bookings" element={<BookingsPage />} />
            <Route path="/seats" element={<SeatsPage />} />
            <Route path="/payments" element={<PaymentsPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/settings" element={<SettingsPage />} />
            
            {/* Admin/Manager only routes */}
            <Route 
              path="/locations" 
              element={
                <RoleProtectedRoute allowedRoles={['ADMIN', 'MANAGER']}>
                  <LocationsPage />
                </RoleProtectedRoute>
              } 
            />
            <Route 
              path="/categories" 
              element={
                <RoleProtectedRoute allowedRoles={['ADMIN', 'MANAGER']}>
                  <CategoriesPage />
                </RoleProtectedRoute>
              } 
            />
            
            {/* Admin only routes */}
            <Route 
              path="/users" 
              element={
                <RoleProtectedRoute allowedRoles={['ADMIN']}>
                  <UsersPage />
                </RoleProtectedRoute>
              } 
            />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
