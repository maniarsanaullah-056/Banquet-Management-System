import assert from 'node:assert/strict';
import test from 'node:test';
import { bookingCompletionError } from '../src/utils/bookingCompletion.js';

test('shows why a future booking is blocked and allows its scheduled date', () => {
  const booking = { status: 'confirmed', eventDate: '2030-01-10' };
  assert.match(bookingCompletionError(booking, '2030-01-05'), /event date has not arrived/);
  assert.equal(bookingCompletionError(booking, '2030-01-10'), '');
  assert.match(bookingCompletionError(booking, '2030-01-11'), /scheduled event date/);
  assert.match(bookingCompletionError({ ...booking, status: 'pending' }, '2030-01-10'), /Confirm this booking/);
});
