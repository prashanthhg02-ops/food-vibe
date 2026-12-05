import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildQrPayload,
  generateCouponCode,
  isValidUtr,
  normalizePhone,
  parseAndVerifyQrPayload,
  sanitizeCustomerName,
  sanitizeUtr,
  sha256Hex,
} from '../src/utils/crypto.js';

test('sha256Hex matches standard NIST vector for "abc"', () => {
  assert.equal(
    sha256Hex('abc'),
    'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'
  );
});

test('buildQrPayload + parseAndVerifyQrPayload roundtrip with UTR succeeds', () => {
  const code = generateCouponCode();
  const payload = buildQrPayload({
    code,
    name: 'Aarav | Kumar',
    phone: '9876543210',
    day: 'Day 2',
    utr: '4340-1234-5678',
  });

  const result = parseAndVerifyQrPayload(payload);
  assert.equal(result.valid, true);
  assert.equal(result.reason, 'ok');
  assert.equal(result.data.code, code);
  assert.equal(result.data.name, 'Aarav Kumar');
  assert.equal(result.data.phone, '9876543210');
  assert.equal(result.data.day, 'Day 2');
  assert.equal(result.data.utr, '434012345678');
});

test('parseAndVerifyQrPayload rejects tampered UTR or day', () => {
  const payload = buildQrPayload({
    code: 'FV-9X4M2B',
    name: 'Priya Nair',
    phone: '9123456789',
    day: 'Day 1',
    utr: '434099887766',
  });

  const tamperedDay = payload.replace('Day 1', 'Day 3');
  assert.equal(parseAndVerifyQrPayload(tamperedDay).reason, 'tampered');

  const tamperedUtr = payload.replace('434099887766', '434099887765');
  assert.equal(parseAndVerifyQrPayload(tamperedUtr).reason, 'tampered');
});

test('parseAndVerifyQrPayload rejects malformed or empty strings', () => {
  assert.equal(parseAndVerifyQrPayload('').reason, 'empty');
  assert.equal(parseAndVerifyQrPayload('RANDOM|QR|TEXT').reason, 'invalid_format');
  assert.equal(
    parseAndVerifyQrPayload('FV99|FV-123456|Test|9876543210|Day 1|4340123456|ABCDEF12').reason,
    'invalid_format'
  );
});

test('normalizePhone, sanitizeUtr, and sanitizeCustomerName handle formatting cleanly', () => {
  assert.equal(normalizePhone('+91 98765-43210'), '9876543210');
  assert.equal(normalizePhone('09876543210'), '9876543210');
  assert.equal(sanitizeCustomerName('  Ravi |   Verma\n '), 'Ravi Verma');
  assert.equal(sanitizeUtr(' t2412-05ab '), 'T241205AB');
  assert.equal(isValidUtr('434012345678'), true);
  assert.equal(isValidUtr('123'), false);
});
