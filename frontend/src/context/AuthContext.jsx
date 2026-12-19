import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { ADMIN_KEY, TOKEN_KEY, authApi } from '../api/client';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(() => {
    try {
      const raw = localStorage.getItem(ADMIN_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || null);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(ADMIN_KEY);
    setToken(null);
    setAdmin(null);
  }, []);

  useEffect(() => {
    const handleExpired = () => logout();
    window.addEventListener('gp:auth-expired', handleExpired);
    return () => window.removeEventListener('gp:auth-expired', handleExpired);
  }, [logout]);

  const login = useCallback(async (username, password) => {
    const { data } = await authApi.login({ username, password });
    const nextToken = data?.data?.token;
    const nextAdmin = data?.data?.admin;
    if (!nextToken || !nextAdmin) {
      throw new Error('استجابة تسجيل الدخول غير مكتملة');
    }
    localStorage.setItem(TOKEN_KEY, nextToken);
    localStorage.setItem(ADMIN_KEY, JSON.stringify(nextAdmin));
    setToken(nextToken);
    setAdmin(nextAdmin);
    return nextAdmin;
  }, []);

  return (
    <AuthContext.Provider
      value={{
        admin,
        token,
        isAuthenticated: Boolean(token && admin),
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
