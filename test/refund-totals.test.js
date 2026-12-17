import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateNetProfit, getDashboardStats } from '../src/utils/calculations.js';

const payment = { type: 'advance', amount: 150000 };
const refund = { type: 'refund', amount: 25000 };
const expense = { amount: 10000 };

test('reports and dashboard subtract refunds and expenses without changing gross receipts', () => {
  assert.deepEqual(calculateNetProfit([payment, refund], [expense]), {
    received: 150000, refunded: 25000, totalExpenses: 10000, net: 115000,
  });
  const dashboard = getDashboardStats([], [payment, refund], [expense]);
  assert.equal(dashboard.totalRevenue, 150000);
  assert.equal(dashboard.totalRefunds, 25000);
  assert.equal(dashboard.netProfit, 115000);
});
test('a period containing only a refund can have negative net profit', () => {
  assert.equal(calculateNetProfit([refund], []).net, -25000);
});
test('a full refund leaves only the expenses in net profit', () => {
  assert.equal(calculateNetProfit([payment, { ...refund, amount: 150000 }], [expense]).net, -10000);
});
