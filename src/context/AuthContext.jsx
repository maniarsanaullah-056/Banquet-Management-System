import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    api('/auth/me', { signal: controller.signal })
      .then(({ admin: record }) => { if (!controller.signal.aborted) setAdmin(record); })
      .catch(() => { if (!controller.signal.aborted) setAdmin(null); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);

  const login = useCallback(async (form) => {
    const { admin: record } = await api('/auth/login', { method: 'POST', data: form });
    setAdmin(record);
  }, []);

  const logout = useCallback(async () => {
    await api('/auth/logout', { method: 'POST' });
    setAdmin(null);
  }, []);

  const clearSession = useCallback(() => setAdmin(null), []);

  const updateAdminProfile = useCallback(async (data) => {
    const { admin: record } = await api('/auth/me', { method: 'PATCH', data });
    setAdmin(record);
  }, []);

  const changeAdminPassword = useCallback((data) => api('/auth/password', { method: 'PATCH', data }), []);
  const value = useMemo(() => ({
    admin, isAuthenticated: Boolean(admin), loading, login, logout, clearSession, updateAdminProfile, changeAdminPassword,
  }), [admin, loading, login, logout, clearSession, updateAdminProfile, changeAdminPassword]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
