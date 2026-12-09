import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { storage, STORAGE_KEYS } from '../services/localStorage';
import { createId } from '../utils/id';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(() => storage.get(STORAGE_KEYS.ADMIN, null));
  const [session, setSession] = useState(() => storage.get(STORAGE_KEYS.SESSION, null));
  const [loading, setLoading] = useState(false);

  const isAuthenticated = Boolean(session && admin && session.adminId === admin.id);

  const signup = useCallback(async ({ name, email, phone, password }) => {
    setLoading(true);
    try {
      const existing = storage.get(STORAGE_KEYS.ADMIN, null);
      if (existing && existing.email?.toLowerCase() === email.toLowerCase()) {
        throw new Error('An admin account with this email already exists. Please log in.');
      }
      // For this local demo, we support a single admin account.
      if (existing) {
        throw new Error('An admin account already exists on this device. Please log in.');
      }
      const newAdmin = {
        id: createId('admin'),
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: (phone || '').trim(),
        password,
        role: 'admin',
        createdAt: new Date().toISOString(),
      };
      storage.set(STORAGE_KEYS.ADMIN, newAdmin);
      const newSession = { adminId: newAdmin.id, email: newAdmin.email, createdAt: new Date().toISOString() };
      storage.set(STORAGE_KEYS.SESSION, newSession);
      setAdmin(newAdmin);
      setSession(newSession);
      return { ok: true };
    } finally {
      setLoading(false);
    }
  }, []);

  const login = useCallback(async ({ email, password }) => {
    setLoading(true);
    try {
      const storedAdmin = storage.get(STORAGE_KEYS.ADMIN, null);
      if (!storedAdmin) {
        throw new Error('No admin account found. Please sign up first.');
      }
      if (storedAdmin.email.toLowerCase() !== email.trim().toLowerCase() || storedAdmin.password !== password) {
        throw new Error('Invalid email or password.');
      }
      const newSession = { adminId: storedAdmin.id, email: storedAdmin.email, createdAt: new Date().toISOString() };
      storage.set(STORAGE_KEYS.SESSION, newSession);
      setAdmin(storedAdmin);
      setSession(newSession);
      return { ok: true };
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    storage.remove(STORAGE_KEYS.SESSION);
    setSession(null);
  }, []);

  const updateAdminProfile = useCallback((updates) => {
    const current = storage.get(STORAGE_KEYS.ADMIN, null);
    if (!current) return;
    const next = { ...current, ...updates, email: (updates.email || current.email).toLowerCase() };
    storage.set(STORAGE_KEYS.ADMIN, next);
    setAdmin(next);
    setSession((prev) => {
      if (!prev) return prev;
      const nextSession = { ...prev, email: next.email };
      storage.set(STORAGE_KEYS.SESSION, nextSession);
      return nextSession;
    });
  }, []);

  const value = useMemo(
    () => ({ admin, session, isAuthenticated, loading, login, signup, logout, updateAdminProfile }),
    [admin, session, isAuthenticated, loading, login, signup, logout, updateAdminProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
