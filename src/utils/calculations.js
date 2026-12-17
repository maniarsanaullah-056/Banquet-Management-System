import dayjs from 'dayjs';

export const sumPayments = (payments = [], bookingId) => {
  const netPaisa = payments
    .filter((p) => p.bookingId === bookingId)
    .reduce((sum, p) => {
      const amountPaisa = Math.round(Number(p.amount || 0) * 100);
      return sum + (p.type === 'refund' ? -amountPaisa : amountPaisa);
    }, 0);
  return netPaisa / 100;
};

export const getBookingFinancials = (booking, payments = []) => {
  const total = Number(booking?.totalAmount || 0);
  const paid = sumPayments(payments, booking?.id);
  const remaining = Math.max(Math.round(total * 100) - Math.round(paid * 100), 0) / 100;
  let paymentStatus = 'unpaid';
  if (paid <= 0) paymentStatus = 'unpaid';
  else if (remaining > 0) paymentStatus = 'partial';
  else paymentStatus = 'paid';
  return { total, paid, remaining, paymentStatus };
};

export const calculateNetProfit = (payments = [], expenses = []) => {
  const received = payments
    .filter((p) => p.type !== 'refund')
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);
  const refunded = payments
    .filter((p) => p.type === 'refund')
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);
  const totalExpenses = expenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);
  const net = received - refunded - totalExpenses;
  return { received, refunded, totalExpenses, net };
};

export const getOutstandingBalance = (bookings = [], payments = []) => {
  return bookings
    .filter((b) => b.status !== 'cancelled')
    .reduce((sum, b) => sum + getBookingFinancials(b, payments).remaining, 0);
};

export const isOverlapping = (startA, endA, startB, endB) => {
  // times as "HH:mm"
  return startA < endB && startB < endA;
};

export const hasBookingConflict = (bookings, candidate, ignoreId = null) => {
  const { hallId, eventDate, startTime, endTime } = candidate;
  if (!hallId || !eventDate || !startTime || !endTime) return false;
  const candidateDate = /^\d{4}-\d{2}-\d{2}$/.test(String(eventDate).trim())
    ? String(eventDate).trim()
    : dayjs(eventDate).format('YYYY-MM-DD');
  const candidateStart = String(startTime).slice(0, 5);
  const candidateEnd = String(endTime).slice(0, 5);
  return bookings.some((b) => {
    if (ignoreId && b.id === ignoreId) return false;
    if (b.hallId !== hallId) return false;
    if (b.status === 'cancelled') return false;
    // Only block conflicts for confirmed bookings per spec? "Prevent conflicting confirmed bookings."
    // Pending requests remain distinguishable from confirmed bookings.
    if (b.status !== 'confirmed') return false;
    const bookingDate = /^\d{4}-\d{2}-\d{2}$/.test(String(b.eventDate || '').trim())
      ? String(b.eventDate).trim()
      : dayjs(b.eventDate).format('YYYY-MM-DD');
    if (bookingDate !== candidateDate) return false;
    return isOverlapping(candidateStart, candidateEnd, String(b.startTime || '').slice(0, 5), String(b.endTime || '').slice(0, 5));
  });
};

export const getDashboardStats = (bookings = [], payments = [], expenses = []) => {
  const today = dayjs().format('YYYY-MM-DD');
  const totalBookings = bookings.length;
  const todaysBookings = bookings.filter((b) => dayjs(b.eventDate).format('YYYY-MM-DD') === today).length;
  const upcomingEvents = bookings.filter(
    (b) => (b.status === 'pending' || b.status === 'confirmed') && dayjs(b.eventDate).isAfter(dayjs().subtract(1, 'day'))
  ).length;
  const pendingBookings = bookings.filter((b) => b.status === 'pending').length;
  const confirmedBookings = bookings.filter((b) => b.status === 'confirmed').length;
  const cancelledBookings = bookings.filter((b) => b.status === 'cancelled').length;
  const completedBookings = bookings.filter((b) => b.status === 'completed').length;
  const { received, refunded, totalExpenses, net } = calculateNetProfit(payments, expenses);
  const advanceReceived = payments
    .filter((p) => p.type === 'advance')
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);
  const outstanding = getOutstandingBalance(bookings, payments);
  return {
    totalBookings,
    todaysBookings,
    upcomingEvents,
    pendingBookings,
    confirmedBookings,
    cancelledBookings,
    completedBookings,
    totalRevenue: received,
    totalRefunds: refunded,
    advanceReceived,
    outstandingBalance: outstanding,
    totalExpenses,
    netProfit: net,
  };
};
