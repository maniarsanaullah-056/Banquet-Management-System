import dayjs from 'dayjs';

export const formatCurrency = (amount) => {
  const num = Number(amount || 0);
  return `PKR ${num.toLocaleString('en-PK')}`;
};

export const formatDate = (value, fmt = 'DD MMM YYYY') => {
  if (!value) return '-';
  const d = dayjs(value);
  return d.isValid() ? d.format(fmt) : '-';
};

export const formatTime = (value) => {
  if (!value) return '-';
  // supports "HH:mm" or ISO
  if (typeof value === 'string' && /^\d{2}:\d{2}$/.test(value)) {
    return dayjs(`2000-01-01T${value}`).format('hh:mm A');
  }
  const d = dayjs(value);
  return d.isValid() ? d.format('hh:mm A') : value;
};

export const formatDateTimeRange = (date, start, end) => {
  return `${formatDate(date)} • ${formatTime(start)} - ${formatTime(end)}`;
};

export const formatPhone = (phone = '') => phone.trim();

export const titleCase = (value = '') =>
  value
    .toString()
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());

export const bookingStatusColor = (status) => {
  switch ((status || '').toLowerCase()) {
    case 'pending':
      return 'warning';
    case 'confirmed':
      return 'success';
    case 'cancelled':
      return 'error';
    case 'completed':
      return 'info';
    default:
      return 'default';
  }
};

export const paymentStatusColor = (status) => {
  switch ((status || '').toLowerCase()) {
    case 'paid':
      return 'success';
    case 'partial':
      return 'warning';
    case 'unpaid':
      return 'error';
    case 'refunded':
      return 'default';
    default:
      return 'default';
  }
};
