import dayjs from 'dayjs';

const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;

const normalizeDateOnly = (value) => {
  if (value === null || value === undefined) return '';
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return '';
    // Native date input / stored format: YYYY-MM-DD
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
    // Handle ISO-like strings without shifting date by taking the date part.
    const isoMatch = trimmed.match(/^(\d{4}-\d{2}-\d{2})T/);
    if (isoMatch) return isoMatch[1];
    const parsed = dayjs(trimmed);
    return parsed.isValid() ? parsed.format('YYYY-MM-DD') : trimmed;
  }
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return dayjs(value).format('YYYY-MM-DD');
  }
  const parsed = dayjs(value);
  return parsed.isValid() ? parsed.format('YYYY-MM-DD') : '';
};

const normalizeTime = (value) => {
  if (value === null || value === undefined) return '';
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return '';
    const match = trimmed.match(/^([01]?\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?$/);
    if (match) return `${match[1].padStart(2, '0')}:${match[2]}`;
    return trimmed;
  }
  return '';
};

export const isRequired = (value) => {
  if (value === null || value === undefined) return false;
  if (typeof value === 'string') return value.trim().length > 0;
  if (typeof value === 'number') return !Number.isNaN(value);
  return true;
};

export const isEmail = (value = '') => {
  if (!value) return true; // optional
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value).trim());
};

export const isPhone = (value = '') => {
  // Accept common PK formats: 03XXXXXXXXX, +92XXXXXXXXXX, or 10-14 digits
  const cleaned = String(value).replace(/[\s-]/g, '');
  return /^(\+92\d{10}|0\d{10}|\d{10,14})$/.test(cleaned);
};

export const validateBooking = (data, { hall, bookings = [], ignoreId = null } = {}) => {
  const errors = {};
  const eventDate = normalizeDateOnly(data.eventDate);
  const startTime = normalizeTime(data.startTime);
  const endTime = normalizeTime(data.endTime);

  if (!isRequired(data.customerName)) errors.customerName = 'Full name is required.';
  if (!isRequired(data.phone)) errors.phone = 'Mobile number is required.';
  else if (!isPhone(data.phone)) errors.phone = 'Enter a valid phone number.';

  if (!isEmail(data.email)) errors.email = 'Enter a valid email address.';

  if (!isRequired(data.eventType)) errors.eventType = 'Event type is required.';
  if (!isRequired(data.hallId)) errors.hallId = 'Please select a hall.';
  if (!eventDate) errors.eventDate = 'Event date is required.';
  if (!startTime) errors.startTime = 'Starting time is required.';
  if (!endTime) errors.endTime = 'Ending time is required.';

  if (eventDate && !/^\d{4}-\d{2}-\d{2}$/.test(eventDate)) {
    errors.eventDate = 'Please select a valid event date.';
  } else if (eventDate) {
    const today = dayjs().format('YYYY-MM-DD');
    if (eventDate < today) {
      errors.eventDate = 'Event date cannot be in the past.';
    }
  }

  if (startTime && !TIME_RE.test(startTime)) {
    errors.startTime = 'Please select a valid starting time.';
  }
  if (endTime && !TIME_RE.test(endTime)) {
    errors.endTime = 'Please select a valid ending time.';
  }

  if (!errors.startTime && !errors.endTime && startTime && endTime && endTime <= startTime) {
    errors.endTime = 'Ending time must be after starting time.';
  }

  const guests = Number(data.guestCount);
  if (!data.guestCount || Number.isNaN(guests) || guests <= 0) {
    errors.guestCount = 'Guest count is required.';
  } else if (hall) {
    if (guests > Number(hall.capacity)) {
      errors.guestCount = `Guest count cannot exceed hall capacity (${hall.capacity}).`;
    }
    if (hall.minGuests && guests < Number(hall.minGuests)) {
      errors.guestCount = `Minimum guests for this hall is ${hall.minGuests}.`;
    }
  }

  if (!isRequired(data.totalAmount) || Number(data.totalAmount) <= 0) {
    errors.totalAmount = 'Total amount must be greater than 0.';
  }

  // conflict check (confirmed only)
  if (!errors.hallId && !errors.eventDate && !errors.startTime && !errors.endTime) {
    const conflict = bookings.some((b) => {
      if (ignoreId && b.id === ignoreId) return false;
      if (b.hallId !== data.hallId) return false;
      if (b.status !== 'confirmed') return false;
      const bookingDate = normalizeDateOnly(b.eventDate);
      if (bookingDate !== eventDate) return false;
      const bStart = normalizeTime(b.startTime);
      const bEnd = normalizeTime(b.endTime);
      if (!bStart || !bEnd) return false;
      return startTime < bEnd && bStart < endTime;
    });
    if (conflict) {
      errors.conflict = 'This hall already has a confirmed booking for the selected time slot.';
    }
  }

  return { valid: Object.keys(errors).length === 0, errors, normalized: { eventDate, startTime, endTime } };
};

export const validateHall = (data) => {
  const errors = {};
  if (!isRequired(data.name)) errors.name = 'Hall name is required.';
  if (!isRequired(data.description)) errors.description = 'Description is required.';
  if (!data.capacity || Number(data.capacity) <= 0) errors.capacity = 'Capacity must be greater than 0.';
  if (!data.minGuests || Number(data.minGuests) <= 0) errors.minGuests = 'Minimum guests must be greater than 0.';
  if (Number(data.minGuests) > Number(data.capacity)) errors.minGuests = 'Minimum guests cannot exceed capacity.';
  if (!data.pricePerEvent || Number(data.pricePerEvent) <= 0) errors.pricePerEvent = 'Price must be greater than 0.';
  return { valid: Object.keys(errors).length === 0, errors };
};

export const validateExpense = (data) => {
  const errors = {};
  if (!isRequired(data.category)) errors.category = 'Category is required.';
  if (!isRequired(data.title)) errors.title = 'Title is required.';
  if (!data.amount || Number(data.amount) <= 0) errors.amount = 'Amount must be greater than 0.';
  if (!isRequired(data.date)) errors.date = 'Date is required.';
  return { valid: Object.keys(errors).length === 0, errors };
};
