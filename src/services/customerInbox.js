const apiPath = '/api/customer-inbox';

async function requestInbox(path, options) {
  const response = await fetch(`${apiPath}${path}`, options);
  const body = await response.json().catch(() => null);
  if (!response.ok || !body) {
    throw new Error(body?.error || 'The inbox is unavailable. Please try again.');
  }
  return body;
}

export function submitCustomerEntry(type, form) {
  return requestInbox(`/${type}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(form),
  });
}

export function loadCustomerInbox(password) {
  return requestInbox('', { headers: { Authorization: `Bearer ${password}` }, cache: 'no-store' });
}
