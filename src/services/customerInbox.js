import { api } from './api';

export function submitCustomerEntry(type, form) {
  return api(`/customer-inbox/${type}`, { method: 'POST', data: form });
}

export function loadCustomerInbox(signal) {
  return api('/customer-inbox', { signal });
}

export function loadPublicReviews(signal) {
  return api('/reviews', { signal });
}

export function moderateReview(id, change) {
  return api(`/admin/reviews/${encodeURIComponent(id)}`, { method: 'PATCH', data: change });
}
