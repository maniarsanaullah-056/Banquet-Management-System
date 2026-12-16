import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from './AuthContext';
import { api } from '../services/api';

const DataContext = createContext(null);
const empty = { halls: [], bookings: [], customers: [], payments: [], expenses: [], settings: {} };
const endpoint = (name, id) => `/admin/${name}${id ? `/${encodeURIComponent(id)}` : ''}`;

export function DataProvider({ children }) {
  const { admin, loading: authLoading, clearSession } = useAuth();
  const adminId = admin?.id || null;
  const [result, setResult] = useState(null);
  const [failure, setFailure] = useState(null);
  const activeRequest = useRef(null);
  const latestRefresh = useRef(null);

  const refresh = useCallback(async () => {
    activeRequest.current?.abort();
    const request = new AbortController();
    activeRequest.current = request;
    try {
      const payload = await api(adminId ? '/admin/bootstrap' : '/halls', { signal: request.signal });
      if (!request.signal.aborted) {
        setResult({ adminId, data: adminId ? payload : { ...empty, halls: payload } });
        setFailure(null);
      }
    } catch (error) {
      if (request.signal.aborted) return;
      if (adminId && error.status === 401) {
        clearSession();
        return;
      }
      setFailure({ adminId, message: error.message });
    }
  }, [adminId, clearSession]);

  useEffect(() => {
    if (authLoading) return undefined;
    latestRefresh.current = refresh;
    void refresh();
    return () => {
      latestRefresh.current = null;
      activeRequest.current?.abort();
    };
  }, [authLoading, refresh]);

  const data = result?.adminId === adminId ? result.data : empty;
  const dataError = failure?.adminId === adminId ? failure.message : '';
  const dataReady = result?.adminId === adminId;
  const dataLoading = (authLoading || !dataReady) && !dataError;

  const mutate = useCallback(async (path, method, body) => {
    try {
      const value = await api(path, { method, data: body });
      if (latestRefresh.current === refresh) await refresh();
      return value;
    } catch (error) {
      if (error.status === 401) clearSession();
      throw error;
    }
  }, [clearSession, refresh]);

  const value = useMemo(() => ({
    ...data, dataLoading, dataReady, dataError, refresh,
    publicHalls: data.halls.filter((hall) => hall.isActive),
    requestBooking: (body) => api('/bookings', { method: 'POST', data: body }),
    addBooking: (body) => mutate(endpoint('bookings'), 'POST', body),
    updateBooking: (id, body) => mutate(endpoint('bookings', id), 'PATCH', body),
    updateBookingStatus: (id, status) => mutate(`${endpoint('bookings', id)}/status`, 'PATCH', { status }),
    deleteBooking: (id) => mutate(endpoint('bookings', id), 'DELETE'),
    addHall: (body) => mutate(endpoint('halls'), 'POST', body),
    updateHall: (id, body) => mutate(endpoint('halls', id), 'PATCH', body),
    deleteHall: (id) => mutate(endpoint('halls', id), 'DELETE'),
    addPayment: (body) => mutate(endpoint('payments'), 'POST', body),
    deletePayment: (id) => mutate(endpoint('payments', id), 'DELETE'),
    addExpense: (body) => mutate(endpoint('expenses'), 'POST', body),
    updateExpense: (id, body) => mutate(endpoint('expenses', id), 'PATCH', body),
    deleteExpense: (id) => mutate(endpoint('expenses', id), 'DELETE'),
    updateSettings: (body) => mutate(endpoint('settings'), 'PATCH', body),
  }), [data, dataLoading, dataReady, dataError, refresh, mutate]);

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export const useData = () => useContext(DataContext);
