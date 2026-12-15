import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import dayjs from 'dayjs';
import { storage, STORAGE_KEYS, initializeStorage, resetDemoData } from '../services/localStorage';
import { createId, createBookingReference } from '../utils/id';
import { getBookingFinancials, hasBookingConflict, sumPayments } from '../utils/calculations';

const DataContext = createContext(null);

const loadAll = () => ({
  halls: storage.getCollection(STORAGE_KEYS.HALLS),
  bookings: storage.getCollection(STORAGE_KEYS.BOOKINGS),
  customers: storage.getCollection(STORAGE_KEYS.CUSTOMERS),
  payments: storage.getCollection(STORAGE_KEYS.PAYMENTS),
  expenses: storage.getCollection(STORAGE_KEYS.EXPENSES),
  settings: storage.get(STORAGE_KEYS.SETTINGS, {}),
});

export function DataProvider({ children }) {
  const [data, setData] = useState(() => {
    initializeStorage(storage);
    return loadAll();
  });

  const refresh = useCallback(() => {
    setData(loadAll());
  }, []);

  useEffect(() => {
    // sync across tabs
    const onStorage = (e) => {
      if (e.key && e.key.startsWith('banquet_')) refresh();
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [refresh]);

  const persist = useCallback((key, value) => {
    storage.set(key, value);
    refresh();
  }, [refresh]);

  /* ---------- Settings ---------- */
  const updateSettings = useCallback((updates) => {
    const next = { ...storage.get(STORAGE_KEYS.SETTINGS, {}), ...updates };
    persist(STORAGE_KEYS.SETTINGS, next);
    return next;
  }, [persist]);

  /* ---------- Halls ---------- */
  const addHall = useCallback((hall) => {
    const halls = storage.getCollection(STORAGE_KEYS.HALLS);
    const newHall = {
      ...hall,
      id: createId('hall'),
      capacity: Number(hall.capacity),
      minGuests: Number(hall.minGuests),
      pricePerEvent: Number(hall.pricePerEvent),
      pricePerHour: Number(hall.pricePerHour || 0),
      isActive: hall.isActive !== false,
      createdAt: new Date().toISOString(),
    };
    persist(STORAGE_KEYS.HALLS, [...halls, newHall]);
    return newHall;
  }, [persist]);

  const updateHall = useCallback((id, updates) => {
    const halls = storage.getCollection(STORAGE_KEYS.HALLS);
    const next = halls.map((h) => (h.id === id ? {
      ...h,
      ...updates,
      capacity: updates.capacity !== undefined ? Number(updates.capacity) : h.capacity,
      minGuests: updates.minGuests !== undefined ? Number(updates.minGuests) : h.minGuests,
      pricePerEvent: updates.pricePerEvent !== undefined ? Number(updates.pricePerEvent) : h.pricePerEvent,
      pricePerHour: updates.pricePerHour !== undefined ? Number(updates.pricePerHour) : h.pricePerHour,
      updatedAt: new Date().toISOString(),
    } : h));
    persist(STORAGE_KEYS.HALLS, next);
    // also update denormalized hallName in bookings
    const hall = next.find((h) => h.id === id);
    if (hall) {
      const bookings = storage.getCollection(STORAGE_KEYS.BOOKINGS).map((b) => b.hallId === id ? { ...b, hallName: hall.name } : b);
      storage.set(STORAGE_KEYS.BOOKINGS, bookings);
      refresh();
    }
    return hall;
  }, [persist, refresh]);

  const deleteHall = useCallback((id) => {
    const hasBookings = storage.getCollection(STORAGE_KEYS.BOOKINGS).some((b) => b.hallId === id && b.status !== 'cancelled');
    if (hasBookings) {
      throw new Error('Cannot delete a hall with active or historical bookings. Deactivate it instead.');
    }
    const halls = storage.getCollection(STORAGE_KEYS.HALLS).filter((h) => h.id !== id);
    persist(STORAGE_KEYS.HALLS, halls);
  }, [persist]);

  const toggleHallActive = useCallback((id) => {
    const halls = storage.getCollection(STORAGE_KEYS.HALLS);
    const next = halls.map((h) => (h.id === id ? { ...h, isActive: !h.isActive } : h));
    persist(STORAGE_KEYS.HALLS, next);
  }, [persist]);

  /* ---------- Customers ---------- */
  const upsertCustomerFromBooking = useCallback((booking) => {
    const customers = storage.getCollection(STORAGE_KEYS.CUSTOMERS);
    const phone = (booking.phone || '').trim();
    const existingIndex = customers.findIndex((c) => c.phone === phone);
    if (existingIndex >= 0) {
      const existing = customers[existingIndex];
      const updated = {
        ...existing,
        name: booking.customerName || existing.name,
        email: booking.email || existing.email,
        updatedAt: new Date().toISOString(),
      };
      customers[existingIndex] = updated;
      storage.set(STORAGE_KEYS.CUSTOMERS, customers);
      return updated;
    }
    const customer = {
      id: createId('cust'),
      name: booking.customerName,
      phone,
      email: booking.email || '',
      createdAt: new Date().toISOString(),
    };
    storage.set(STORAGE_KEYS.CUSTOMERS, [...customers, customer]);
    return customer;
  }, []);

  /* ---------- Bookings ---------- */
  const addBooking = useCallback((payload) => {
    const halls = storage.getCollection(STORAGE_KEYS.HALLS);
    const hall = halls.find((h) => h.id === payload.hallId);
    const bookings = storage.getCollection(STORAGE_KEYS.BOOKINGS);

    // conflict check only matters when creating as confirmed (admin). Public creates as pending.
    const status = payload.status || 'pending';
    if (status === 'confirmed' && hasBookingConflict(bookings, payload)) {
      throw new Error('This hall already has a confirmed booking for the selected time slot.');
    }

    const customer = upsertCustomerFromBooking(payload);
    const booking = {
      id: createId('book'),
      reference: createBookingReference(),
      customerId: customer.id,
      customerName: payload.customerName.trim(),
      phone: payload.phone.trim(),
      email: (payload.email || '').trim(),
      eventType: payload.eventType,
      hallId: payload.hallId,
      hallName: hall ? hall.name : payload.hallName || 'Unknown Hall',
      eventDate: /^\d{4}-\d{2}-\d{2}$/.test(String(payload.eventDate || '').trim())
        ? String(payload.eventDate).trim()
        : dayjs(payload.eventDate).format('YYYY-MM-DD'),
      startTime: payload.startTime,
      endTime: payload.endTime,
      guestCount: Number(payload.guestCount),
      totalAmount: Number(payload.totalAmount),
      foodRequirements: payload.foodRequirements || '',
      cateringRequirements: payload.cateringRequirements || '',
      decorationRequirements: payload.decorationRequirements || '',
      stageRequirements: payload.stageRequirements || '',
      parkingRequirements: payload.parkingRequirements || '',
      additionalFacilities: Array.isArray(payload.additionalFacilities) ? payload.additionalFacilities : [],
      specialInstructions: payload.specialInstructions || '',
      status,
      createdAt: new Date().toISOString(),
    };
    storage.set(STORAGE_KEYS.BOOKINGS, [...bookings, booking]);
    refresh();
    return booking;
  }, [refresh, upsertCustomerFromBooking]);

  const updateBooking = useCallback((id, updates) => {
    const bookings = storage.getCollection(STORAGE_KEYS.BOOKINGS);
    const existing = bookings.find((b) => b.id === id);
    if (!existing) throw new Error('Booking not found.');

    const nextCandidate = { ...existing, ...updates };
    if (nextCandidate.status === 'confirmed' && hasBookingConflict(bookings, nextCandidate, id)) {
      throw new Error('This hall already has a confirmed booking for the selected time slot.');
    }

    // keep hall name in sync
    if (updates.hallId && updates.hallId !== existing.hallId) {
      const hall = storage.getCollection(STORAGE_KEYS.HALLS).find((h) => h.id === updates.hallId);
      if (hall) nextCandidate.hallName = hall.name;
    }

    // keep customer in sync
    upsertCustomerFromBooking(nextCandidate);

    const next = bookings.map((b) => (b.id === id ? {
      ...nextCandidate,
      guestCount: Number(nextCandidate.guestCount),
      totalAmount: Number(nextCandidate.totalAmount),
      eventDate: /^\d{4}-\d{2}-\d{2}$/.test(String(nextCandidate.eventDate || '').trim())
        ? String(nextCandidate.eventDate).trim()
        : dayjs(nextCandidate.eventDate).format('YYYY-MM-DD'),
      updatedAt: new Date().toISOString(),
    } : b));
    persist(STORAGE_KEYS.BOOKINGS, next);
    return next.find((b) => b.id === id);
  }, [persist, upsertCustomerFromBooking]);

  const updateBookingStatus = useCallback((id, status) => {
    const bookings = storage.getCollection(STORAGE_KEYS.BOOKINGS);
    const existing = bookings.find((b) => b.id === id);
    if (!existing) throw new Error('Booking not found.');
    if (status === 'confirmed' && hasBookingConflict(bookings, existing, id)) {
      throw new Error('Cannot confirm: this hall already has a confirmed booking for the selected time slot.');
    }
    const next = bookings.map((b) => (b.id === id ? { ...b, status, updatedAt: new Date().toISOString() } : b));
    persist(STORAGE_KEYS.BOOKINGS, next);
  }, [persist]);

  const deleteBooking = useCallback((id) => {
    const bookings = storage.getCollection(STORAGE_KEYS.BOOKINGS).filter((b) => b.id !== id);
    const payments = storage.getCollection(STORAGE_KEYS.PAYMENTS).filter((p) => p.bookingId !== id);
    storage.set(STORAGE_KEYS.BOOKINGS, bookings);
    storage.set(STORAGE_KEYS.PAYMENTS, payments);
    refresh();
  }, [refresh]);

  /* ---------- Payments ---------- */
  const addPayment = useCallback((payment) => {
    const bookings = storage.getCollection(STORAGE_KEYS.BOOKINGS);
    const booking = bookings.find((b) => b.id === payment.bookingId);
    if (!booking) throw new Error('Booking not found.');
    const payments = storage.getCollection(STORAGE_KEYS.PAYMENTS);
    const financials = getBookingFinancials(booking, payments);
    const amount = Math.round(Number(payment.amount) * 100) / 100;
    if (!Number.isFinite(amount) || amount <= 0) throw new Error('Payment amount must be greater than 0.');
    if (payment.type === 'refund') {
      if (amount > financials.paid) {
        throw new Error(`Refund exceeds the available paid amount (${Math.max(financials.paid, 0)}).`);
      }
    } else if (amount > financials.remaining) {
      throw new Error(`Payment exceeds remaining balance (${financials.remaining}).`);
    }
    const newPayment = {
      id: createId('pay'),
      bookingId: payment.bookingId,
      amount,
      method: payment.method || 'Cash',
      type: payment.type || 'payment',
      date: payment.date || dayjs().format('YYYY-MM-DD'),
      reference: payment.reference || '',
      notes: payment.notes || '',
      createdAt: new Date().toISOString(),
    };
    persist(STORAGE_KEYS.PAYMENTS, [...payments, newPayment]);
    return newPayment;
  }, [persist]);

  const deletePayment = useCallback((id) => {
    const payments = storage.getCollection(STORAGE_KEYS.PAYMENTS);
    const payment = payments.find((p) => p.id === id);
    if (!payment) return;
    const remainingPayments = payments.filter((p) => p.id !== id);
    if (payment.type !== 'refund' && sumPayments(remainingPayments, payment.bookingId) < 0) {
      throw new Error('Delete the related refunds before deleting this payment.');
    }
    persist(STORAGE_KEYS.PAYMENTS, remainingPayments);
  }, [persist]);

  /* ---------- Expenses ---------- */
  const addExpense = useCallback((expense) => {
    const expenses = storage.getCollection(STORAGE_KEYS.EXPENSES);
    const newExpense = {
      id: createId('exp'),
      title: expense.title.trim(),
      category: expense.category,
      amount: Number(expense.amount),
      date: dayjs(expense.date).format('YYYY-MM-DD'),
      description: expense.description || '',
      createdAt: new Date().toISOString(),
    };
    persist(STORAGE_KEYS.EXPENSES, [...expenses, newExpense]);
    return newExpense;
  }, [persist]);

  const updateExpense = useCallback((id, updates) => {
    const expenses = storage.getCollection(STORAGE_KEYS.EXPENSES);
    const next = expenses.map((e) => (e.id === id ? {
      ...e,
      ...updates,
      amount: updates.amount !== undefined ? Number(updates.amount) : e.amount,
      date: updates.date ? dayjs(updates.date).format('YYYY-MM-DD') : e.date,
      updatedAt: new Date().toISOString(),
    } : e));
    persist(STORAGE_KEYS.EXPENSES, next);
  }, [persist]);

  const deleteExpense = useCallback((id) => {
    const expenses = storage.getCollection(STORAGE_KEYS.EXPENSES).filter((e) => e.id !== id);
    persist(STORAGE_KEYS.EXPENSES, expenses);
  }, [persist]);

  /* ---------- Backup / Reset ---------- */
  const exportBackup = useCallback(() => storage.exportAll(), []);
  const importBackup = useCallback((payload) => {
    storage.importAll(payload);
    refresh();
  }, [refresh]);
  const resetAllDemoData = useCallback(() => {
    resetDemoData(storage);
    refresh();
  }, [refresh]);

  /* ---------- Helpers ---------- */
  const getHallById = useCallback((id) => data.halls.find((h) => h.id === id) || null, [data.halls]);
  const getBookingById = useCallback((id) => data.bookings.find((b) => b.id === id) || null, [data.bookings]);
  const getBookingByReference = useCallback((reference, phone) => {
    return data.bookings.find(
      (b) => b.reference.toLowerCase() === (reference || '').trim().toLowerCase() && b.phone.replace(/\s|-/g, '') === (phone || '').replace(/\s|-/g, '')
    ) || null;
  }, [data.bookings]);
  const getPaymentsForBooking = useCallback((bookingId) => data.payments.filter((p) => p.bookingId === bookingId), [data.payments]);

  const value = useMemo(() => ({
    ...data,
    refresh,
    updateSettings,
    addHall, updateHall, deleteHall, toggleHallActive,
    addBooking, updateBooking, updateBookingStatus, deleteBooking,
    addPayment, deletePayment,
    addExpense, updateExpense, deleteExpense,
    exportBackup, importBackup, resetAllDemoData,
    getHallById, getBookingById, getBookingByReference, getPaymentsForBooking,
  }), [data, refresh, updateSettings, addHall, updateHall, deleteHall, toggleHallActive, addBooking, updateBooking, updateBookingStatus, deleteBooking, addPayment, deletePayment, addExpense, updateExpense, deleteExpense, exportBackup, importBackup, resetAllDemoData, getHallById, getBookingById, getBookingByReference, getPaymentsForBooking]);

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export const useData = () => useContext(DataContext);
