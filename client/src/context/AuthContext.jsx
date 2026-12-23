import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiFetch, getToken, setToken, setUnauthorizedHandler } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [sessionMessage, setSessionMessage] = useState('');

  const logout = useCallback((message = '') => {
    setToken(null);
    setUser(null);
    if (message) {
      setSessionMessage(message);
    }
  }, []);

  useEffect(() => {
    setUnauthorizedHandler((msg) => {
      logout(msg);
    });
  }, [logout]);

  useEffect(() => {
    let active = true;
    async function hydrateUser() {
      const token = getToken();
      if (!token) {
        if (active) setAuthLoading(false);
        return;
      }
      try {
        const data = await apiFetch('/auth/me');
        if (active) {
          setUser(data.user);
        }
      } catch {
        if (active) {
          setToken(null);
          setUser(null);
        }
      } finally {
        if (active) setAuthLoading(false);
      }
    }
    hydrateUser();
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async ({ email, password }) => {
    const data = await apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
      skipAuthReset: true,
    });
    setToken(data.token);
    setUser(data.user);
    setSessionMessage('');
    return data.user;
  }, []);

  const register = useCallback(async ({ name, email, password }) => {
    const data = await apiFetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
      skipAuthReset: true,
    });
    setToken(data.token);
    setUser(data.user);
    setSessionMessage('');
    return data.user;
  }, []);

  const clearSessionMessage = useCallback(() => setSessionMessage(''), []);

  return (
    <AuthContext.Provider
      value={{
        user,
        authLoading,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === 'admin',
        sessionMessage,
        clearSessionMessage,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
