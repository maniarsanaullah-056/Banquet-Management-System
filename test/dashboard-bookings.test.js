import assert from 'node:assert/strict';
import test from 'node:test';
import { getDashboardStats } from '../src/utils/calculations.js';

test('completed dashboard count excludes pending, confirmed and cancelled bookings', () => {
  const bookings = ['pending', 'confirmed', 'completed', 'cancelled', 'completed']
    .map((status, index) => ({ id: String(index), status, eventDate: '2026-12-16' }));
  const stats = getDashboardStats(bookings);
  assert.equal(stats.completedBookings, 2);
  assert.equal(stats.pendingBookings, 1);
  assert.equal(stats.confirmedBookings, 1);
  assert.equal(stats.cancelledBookings, 1);
  assert.equal(stats.totalBookings, 5);
});

test('completed dashboard count is zero when there are no bookings', () => {
  assert.equal(getDashboardStats().completedBookings, 0);
});
