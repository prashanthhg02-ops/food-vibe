import { CHECKSUM_SALT, PAYLOAD_PREFIX, VISIT_DAYS } from '../config/constants.js';

const CODE_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
const VALID_DAYS = new Set(VISIT_DAYS.map((d) => d.value));

/**
 * Pure-JS SHA-256 returning lowercase hex.
 * Works identically on HTTP, HTTPS, mobile browsers, and Node tests.
 */
export function sha256Hex(message) {
  const utf8 = new TextEncoder().encode(message);
  const words = [];
  for (let i = 0; i < utf8.length; i++) {
    words[i >> 2] |= utf8[i] << (24 - (i % 4) * 8);
  }
  const bitLen = utf8.length * 8;
  words[bitLen >> 5] |= 0x80 << (24 - (bitLen % 32));
  words[(((bitLen + 64) >> 9) << 4) + 15] = bitLen;

  const K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ];

  const H = [
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ];

  const rotr = (n, x) => (x >>> n) | (x << (32 - n));
  const w = new Array(64);

  for (let i = 0; i < words.length; i += 16) {
    for (let t = 0; t < 16; t++) w[t] = words[i + t] | 0;
    for (let t = 16; t < 64; t++) {
      const s0 = rotr(7, w[t - 15]) ^ rotr(18, w[t - 15]) ^ (w[t - 15] >>> 3);
      const s1 = rotr(17, w[t - 2]) ^ rotr(19, w[t - 2]) ^ (w[t - 2] >>> 10);
      w[t] = (w[t - 16] + s0 + w[t - 7] + s1) | 0;
    }

    let [a, b, c, d, e, f, g, h] = H;
    for (let t = 0; t < 64; t++) {
      const S1 = rotr(6, e) ^ rotr(11, e) ^ rotr(25, e);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + K[t] + w[t]) | 0;
      const S0 = rotr(2, a) ^ rotr(13, a) ^ rotr(22, a);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) | 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) | 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) | 0;
    }

    H[0] = (H[0] + a) | 0;
    H[1] = (H[1] + b) | 0;
    H[2] = (H[2] + c) | 0;
    H[3] = (H[3] + d) | 0;
    H[4] = (H[4] + e) | 0;
    H[5] = (H[5] + f) | 0;
    H[6] = (H[6] + g) | 0;
    H[7] = (H[7] + h) | 0;
  }

  return H.map((val) => (val >>> 0).toString(16).padStart(8, '0')).join('');
}

export function sanitizeCustomerName(name) {
  return String(name ?? '')
    .replace(/\|/g, ' ')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizePhone(phone) {
  const digits = String(phone ?? '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1);
  }
  return digits;
}

export function isValidPhone(phone) {
  return /^\d{10}$/.test(phone);
}

export function sanitizeUtr(utr) {
  return String(utr ?? '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 30);
}

export function isValidUtr(utr) {
  return /^[A-Z0-9]{6,30}$/.test(utr);
}

export function generateCouponCode(length = 6) {
  const chars = [];
  const randomBytes = new Uint8Array(length);
  if (typeof globalThis.crypto?.getRandomValues === 'function') {
    globalThis.crypto.getRandomValues(randomBytes);
  } else {
    for (let i = 0; i < length; i++) {
      randomBytes[i] = Math.floor(Math.random() * 256);
    }
  }
  for (let i = 0; i < length; i++) {
    chars.push(CODE_ALPHABET[randomBytes[i] % CODE_ALPHABET.length]);
  }
  return `FV-${chars.join('')}`;
}

export function computeChecksum({ code, name, phone, day, utr }) {
  const cleanName = sanitizeCustomerName(name);
  const cleanUtr = utr ? sanitizeUtr(utr) : '';
  const canonical = cleanUtr
    ? `${PAYLOAD_PREFIX}|${code}|${cleanName}|${phone}|${day}|${cleanUtr}|${CHECKSUM_SALT}`
    : `${PAYLOAD_PREFIX}|${code}|${cleanName}|${phone}|${day}|${CHECKSUM_SALT}`;
  return sha256Hex(canonical).slice(0, 8).toUpperCase();
}

export function buildQrPayload({ code, name, phone, day, utr }) {
  const cleanName = sanitizeCustomerName(name);
  const cleanCode = String(code).trim().toUpperCase();
  const cleanPhone = String(phone).trim();
  const cleanDay = String(day).trim();
  const cleanUtr = utr ? sanitizeUtr(utr) : '';
  const checksum = computeChecksum({
    code: cleanCode,
    name: cleanName,
    phone: cleanPhone,
    day: cleanDay,
    utr: cleanUtr,
  });

  if (cleanUtr) {
    return `${PAYLOAD_PREFIX}|${cleanCode}|${cleanName}|${cleanPhone}|${cleanDay}|${cleanUtr}|${checksum}`;
  }
  return `${PAYLOAD_PREFIX}|${cleanCode}|${cleanName}|${cleanPhone}|${cleanDay}|${checksum}`;
}

export function parseAndVerifyQrPayload(rawText) {
  const trimmed = String(rawText ?? '').trim();
  if (!trimmed) {
    return {
      valid: false,
      reason: 'empty',
      errorMessage: 'Please enter or scan a QR payload or coupon code.',
    };
  }

  const parts = trimmed.split('|');
  if (parts.length !== 6 && parts.length !== 7) {
    return {
      valid: false,
      reason: 'invalid_format',
      errorMessage: 'Unrecognized QR format. Expected a valid FoodVibe ₹70 coupon ticket.',
    };
  }

  const hasUtr = parts.length === 7;
  const prefix = parts[0];
  const code = parts[1].trim().toUpperCase();
  const name = sanitizeCustomerName(parts[2]);
  const phone = parts[3].trim();
  const day = parts[4].trim();
  const utr = hasUtr ? sanitizeUtr(parts[5]) : '';
  const checksum = (hasUtr ? parts[6] : parts[5]).trim().toUpperCase();

  if (
    prefix !== PAYLOAD_PREFIX ||
    !/^FV-[A-Z0-9]{4,10}$/.test(code) ||
    !name ||
    !isValidPhone(phone) ||
    !VALID_DAYS.has(day) ||
    (hasUtr && !isValidUtr(utr)) ||
    !/^[A-F0-9]{8}$/.test(checksum)
  ) {
    return {
      valid: false,
      reason: 'invalid_format',
      errorMessage: 'Invalid FoodVibe ticket structure or missing required ticket fields.',
    };
  }

  const expected = computeChecksum({ code, name, phone, day, utr });
  if (expected !== checksum) {
    return {
      valid: false,
      reason: 'tampered',
      errorMessage: 'Checksum mismatch! This QR ticket appears tampered or counterfeit.',
    };
  }

  const payload = hasUtr
    ? `${PAYLOAD_PREFIX}|${code}|${name}|${phone}|${day}|${utr}|${checksum}`
    : `${PAYLOAD_PREFIX}|${code}|${name}|${phone}|${day}|${checksum}`;

  return {
    valid: true,
    reason: 'ok',
    data: {
      code,
      name,
      phone,
      day,
      utr,
      checksum,
      payload,
    },
  };
}
