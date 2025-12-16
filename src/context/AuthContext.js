import { createContext, useContext, useEffect, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState('');
  const [email, setEmail] = useState('');
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem('cinema_token');
    const storedEmail = localStorage.getItem('cinema_email');
    const storedProfile = localStorage.getItem('cinema_profile');
    if (stored) setToken(stored);
    if (storedEmail) setEmail(storedEmail);
    if (storedProfile) {
      try {
        setProfile(JSON.parse(storedProfile));
      } catch {
        // ignore parse errors
      }
    }
  }, []);

  const saveAuth = (nextToken, nextEmail, nextProfile) => {
    setToken(nextToken || '');
    setEmail(nextEmail || '');
    setProfile(nextProfile || null);
    if (nextToken) {
      localStorage.setItem('cinema_token', nextToken);
    } else {
      localStorage.removeItem('cinema_token');
    }
    if (nextEmail) {
      localStorage.setItem('cinema_email', nextEmail);
    } else {
      localStorage.removeItem('cinema_email');
    }
    if (nextProfile) {
      localStorage.setItem('cinema_profile', JSON.stringify(nextProfile));
    } else {
      localStorage.removeItem('cinema_profile');
    }
  };

  const login = (nextToken, nextEmail, nextProfile) => {
    saveAuth(nextToken, nextEmail, nextProfile);
  };

  const logout = () => saveAuth('', '');

  return (
    <AuthContext.Provider
      value={{
        token,
        email,
        profile,
        isAuthenticated: !!token,
        role: profile?.role || '',
        login,
        setAuth: saveAuth,
        setProfile: (p) => saveAuth(token, email, p),
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}

