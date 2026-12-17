import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { authApi } from '../api/authApi.js';
import { refreshSession, setAccessToken, setAuthFailHandler } from '../api/axiosClient.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const qc = useQueryClient();

  const applySession = useCallback(({ user: u, accessToken }) => {
    setAccessToken(accessToken);
    setUser(u);
  }, []);

  const clearSession = useCallback(() => {
    setAccessToken(null);
    setUser(null);
    qc.clear();
  }, [qc]);

  // Restore the session from the httpOnly refresh cookie on first load.
  useEffect(() => {
    setAuthFailHandler(clearSession);
    let alive = true;
    refreshSession()
      .then((d) => alive && applySession(d))
      .catch(() => {})
      .finally(() => alive && setLoading(false));
    return () => { alive = false; };
  }, [applySession, clearSession]);

  const login = useCallback(async (body) => { const d = await authApi.login(body); applySession(d); return d.user; }, [applySession]);
  const register = useCallback(async (body) => { const d = await authApi.register(body); applySession(d); return d.user; }, [applySession]);
  const logout = useCallback(async () => { try { await authApi.logout(); } finally { clearSession(); } }, [clearSession]);

  const value = useMemo(() => ({
    user, loading, login, register, logout, updateUser: setUser,
    isAdmin: user?.role === 'admin',
    isClient: user?.primaryCategory === 'client',
  }), [user, loading, login, register, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
