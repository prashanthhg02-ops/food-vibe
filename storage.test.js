import assert from 'node:assert/strict';
import test from 'node:test';
import { buildQrPayload } from '../src/utils/crypto.js';
import {
  createCustomerCoupon,
  deleteCoupon,
  getCoupons,
  redeemCoupon,
  resetAllCoupons,
  verifyCouponInput,
} from '../src/utils/storage.js';

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
}

test('customer claim requires valid UTR and prevents duplicate phone or duplicate UTR', () => {
  const storage = createMemoryStorage();

  const missingUtr = createCustomerCoupon(
    { name: 'Kiran Rao', phone: '9876543210', day: 'Day 1', utr: '' },
    storage
  );
  assert.equal(missingUtr.ok, false);

  const first = createCustomerCoupon(
    { name: 'Kiran Rao', phone: '9876543210', day: 'Day 1', utr: '434012345678' },
    storage
  );
  assert.equal(first.ok, true);
  assert.equal(first.coupon.advancePaid, 20);
  assert.equal(first.coupon.balanceDue, 50);
  assert.equal(first.coupon.utr, '434012345678');

  const dupPhone = createCustomerCoupon(
    { name: 'Kiran Copy', phone: '9876543210', day: 'Day 2', utr: '434099999999' },
    storage
  );
  assert.equal(dupPhone.ok, false);
  assert.equal(dupPhone.duplicate, true);

  const dupUtr = createCustomerCoupon(
    { name: 'Other User', phone: '9876500000', day: 'Day 2', utr: '434012345678' },
    storage
  );
  assert.equal(dupUtr.ok, false);
  assert.equal(dupUtr.duplicate, true);
});

test('cross-device QR verification auto-registers ₹20-paid ticket and blocks double redemption', () => {
  const adminStorage = createMemoryStorage();
  const remotePayload = buildQrPayload({
    code: 'FV-7K3P9W',
    name: 'Sneha Patel',
    phone: '9988776655',
    day: 'Day 3',
    utr: '434077665544',
  });

  const verify1 = verifyCouponInput(remotePayload, adminStorage);
  assert.equal(verify1.ok, true);
  assert.equal(verify1.autoRegistered, true);
  assert.equal(verify1.coupon.advancePaid, 20);
  assert.equal(verify1.coupon.balanceDue, 50);
  assert.equal(verify1.coupon.utr, '434077665544');
  assert.equal(getCoupons(adminStorage).length, 1);

  const redeemRes = redeemCoupon('FV-7K3P9W', adminStorage);
  assert.equal(redeemRes.ok, true);
  assert.equal(redeemRes.coupon.status, 'redeemed');

  const verify2 = verifyCouponInput(remotePayload, adminStorage);
  assert.equal(verify2.ok, false);
  assert.equal(verify2.kind, 'already_redeemed');
});

test('deleteCoupon and resetAllCoupons update ledger accurately', () => {
  const storage = createMemoryStorage();
  const c1 = createCustomerCoupon(
    { name: 'User One', phone: '9000000001', day: 'Day 1', utr: 'UTR000001' },
    storage
  );
  createCustomerCoupon(
    { name: 'User Two', phone: '9000000002', day: 'Day 2', utr: 'UTR000002' },
    storage
  );
  assert.equal(getCoupons(storage).length, 2);

  deleteCoupon(c1.coupon.code, storage);
  assert.equal(getCoupons(storage).length, 1);

  resetAllCoupons(storage);
  assert.equal(getCoupons(storage).length, 0);
});
