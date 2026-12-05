import assert from 'node:assert/strict';
import test from 'node:test';
import { buildCouponsCsv } from '../src/utils/csv.js';

test('buildCouponsCsv formats rows with UTR, advance/balance, and escapes dangerous values', () => {
  const csv = buildCouponsCsv([
    {
      code: 'FV-123ABC',
      name: '=HYPERLINK("evil"), "Boss"',
      phone: '9876543210',
      day: 'Day 1',
      utr: '434012345678',
      advancePaid: 20,
      balanceDue: 50,
      price: 70,
      status: 'pending',
      source: 'local',
      createdAt: '2026-12-05T10:00:00.000Z',
      redeemedAt: null,
    },
  ]);

  const lines = csv.split('\r\n');
  assert.equal(lines.length, 2);
  assert.match(lines[0], /UPI UTR Ref,Advance Paid \(INR\),Balance Due \(INR\)/);
  assert.ok(lines[1].includes(`"'=HYPERLINK(""evil""), ""Boss"""`));
  assert.ok(lines[1].includes(',434012345678,20,50,70,'));
});
