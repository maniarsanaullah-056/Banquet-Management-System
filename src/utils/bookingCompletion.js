const karachiDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Karachi' });

export function bookingCompletionError(booking, currentDate = karachiDate.format(new Date())) {
  if (!booking || booking.status !== 'confirmed') return 'Confirm this booking before marking it completed.';
  if (booking.eventDate > currentDate) return 'This booking cannot be completed yet. Its event date has not arrived.';
  if (booking.eventDate !== currentDate) return 'A booking can only be marked completed on its scheduled event date.';
  return '';
}
