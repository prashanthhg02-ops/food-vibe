import {
  ADVANCE_PRICE,
  BALANCE_PRICE,
  OFFER_PRICE,
  STORAGE_KEYS,
  THREE_DAYS_MS,
} from '../config/constants.js';
import {
  buildQrPayload,
  generateCouponCode,
  isValidPhone,
  isValidUtr,
  normalizePhone,
  parseAndVerifyQrPayload,
  sanitizeCustomerName,
  sanitizeUtr,
} from './crypto.js';

function readJson(storage, key, fallback) {
  try {
    const raw = storage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJson(storage, key, value) {
  storage.setItem(key, JSON.stringify(value));
}

export function getCoupons(storage = globalThis.localStorage) {
  const list = readJson(storage, STORAGE_KEYS.COUPONS, []);
  return Array.isArray(list) ? list : [];
}

export function saveCoupons(coupons, storage = globalThis.localStorage) {
  writeJson(storage, STORAGE_KEYS.COUPONS, coupons);
}

export function getLastCustomerCode(storage = globalThis.localStorage) {
  try {
    return storage.getItem(STORAGE_KEYS.CUSTOMER_LAST_CODE) || '';
  } catch {
    return '';
  }
}

export function setLastCustomerCode(code, storage = globalThis.localStorage) {
  try {
    if (code) {
      storage.setItem(STORAGE_KEYS.CUSTOMER_LAST_CODE, code);
    } else {
      storage.removeItem(STORAGE_KEYS.CUSTOMER_LAST_CODE);
    }
  } catch {
    // Ignore storage quota / private mode issues cleanly
  }
}

export function createCustomerCoupon(
  { name, phone, day, utr },
  storage = globalThis.localStorage
) {
  const cleanName = sanitizeCustomerName(name);
  const cleanPhone = normalizePhone(phone);
  const cleanUtr = sanitizeUtr(utr);

  if (!cleanName || cleanName.length < 2) {
    return { ok: false, error: 'Please enter a valid customer name (at least 2 characters).' };
  }
  if (!isValidPhone(cleanPhone)) {
    return { ok: false, error: 'Please enter a valid 10-digit mobile number.' };
  }
  if (!isValidUtr(cleanUtr)) {
    return {
      ok: false,
      error: 'Pay ₹20 via the UPI QR first and enter a valid 6–30 character UTR / Transaction ID.',
    };
  }

  const coupons = getCoupons(storage);
  const existingPhone = coupons.find((c) => c.phone === cleanPhone);
  if (existingPhone) {
    return {
      ok: false,
      duplicate: true,
      existingCoupon: existingPhone,
      error: `A coupon (${existingPhone.code}) has already been claimed for ${cleanPhone}.`,
    };
  }

  const existingUtr = coupons.find((c) => c.utr && c.utr === cleanUtr);
  if (existingUtr) {
    return {
      ok: false,
      duplicate: true,
      existingCoupon: existingUtr,
      error: `Payment UTR ${cleanUtr} was already used for coupon ${existingUtr.code}.`,
    };
  }

  let code = generateCouponCode();
  const existingCodes = new Set(coupons.map((c) => c.code));
  while (existingCodes.has(code)) {
    code = generateCouponCode();
  }

  const payload = buildQrPayload({
    code,
    name: cleanName,
    phone: cleanPhone,
    day,
    utr: cleanUtr,
  });
  const now = new Date().toISOString();

  const coupon = {
    code,
    name: cleanName,
    phone: cleanPhone,
    day,
    utr: cleanUtr,
    advancePaid: ADVANCE_PRICE,
    balanceDue: BALANCE_PRICE,
    price: OFFER_PRICE,
    payload,
    status: 'pending',
    source: 'local',
    createdAt: now,
    redeemedAt: null,
  };

  const next = [coupon, ...coupons];
  saveCoupons(next, storage);
  setLastCustomerCode(coupon.code, storage);

  return { ok: true, coupon, coupons: next };
}

/**
 * Verifies either a full checksum-signed QR payload or a manual coupon code
 * against the admin's local ledger, auto-registering valid cross-device QR tickets.
 */
export function verifyCouponInput(rawInput, storage = globalThis.localStorage) {
  const trimmed = String(rawInput ?? '').trim();
  if (!trimmed) {
    return {
      ok: false,
      kind: 'empty',
      message: 'Scan a QR ticket or enter a coupon code / payload.',
    };
  }

  const coupons = getCoupons(storage);

  if (trimmed.includes('|') || trimmed.toUpperCase().startsWith('FV70')) {
    const verification = parseAndVerifyQrPayload(trimmed);
    if (!verification.valid) {
      return {
        ok: false,
        kind: verification.reason,
        message: verification.errorMessage,
      };
    }

    const { code, name, phone, day, utr, payload } = verification.data;
    const byCode = coupons.find((c) => c.code === code);

    if (byCode) {
      if (byCode.status === 'redeemed') {
        return {
          ok: false,
          kind: 'already_redeemed',
          coupon: byCode,
          coupons,
          message: `Coupon ${byCode.code} was already redeemed.`,
        };
      }
      return {
        ok: true,
        kind: 'verified_existing',
        autoRegistered: false,
        coupon: byCode,
        coupons,
        message: `Valid ticket ${byCode.code} verified. Collect ₹${byCode.balanceDue ?? BALANCE_PRICE} balance!`,
      };
    }

    const redeemedPhoneConflict = coupons.find(
      (c) => c.phone === phone && c.status === 'redeemed'
    );
    if (redeemedPhoneConflict) {
      return {
        ok: false,
        kind: 'duplicate_phone_redeemed',
        coupon: redeemedPhoneConflict,
        coupons,
        message: `Mobile number ${phone} already redeemed a combo under code ${redeemedPhoneConflict.code}.`,
      };
    }

    if (utr) {
      const duplicateUtrConflict = coupons.find((c) => c.utr && c.utr === utr);
      if (duplicateUtrConflict) {
        return {
          ok: false,
          kind: 'duplicate_utr',
          coupon: duplicateUtrConflict,
          coupons,
          message: `UTR ${utr} is already linked to coupon ${duplicateUtrConflict.code}.`,
        };
      }
    }

    const syncedCoupon = {
      code,
      name,
      phone,
      day,
      utr: utr || '',
      advancePaid: utr ? ADVANCE_PRICE : 0,
      balanceDue: utr ? BALANCE_PRICE : OFFER_PRICE,
      price: OFFER_PRICE,
      payload,
      status: 'pending',
      source: 'qr-sync',
      createdAt: new Date().toISOString(),
      redeemedAt: null,
    };

    const next = [syncedCoupon, ...coupons];
    saveCoupons(next, storage);

    return {
      ok: true,
      kind: 'verified_synced',
      autoRegistered: true,
      coupon: syncedCoupon,
      coupons: next,
      message: `Cross-device QR verified! Collect ₹${syncedCoupon.balanceDue} balance at counter.`,
    };
  }

  const normalizedCode = trimmed.toUpperCase();
  const found = coupons.find((c) => c.code === normalizedCode);

  if (!found) {
    return {
      ok: false,
      kind: 'not_found_local',
      message: `Code "${normalizedCode}" not found on this device. Scan or paste the full QR payload for offline verification.`,
    };
  }

  if (found.status === 'redeemed') {
    return {
      ok: false,
      kind: 'already_redeemed',
      coupon: found,
      coupons,
      message: `Coupon ${found.code} was already redeemed.`,
    };
  }

  return {
    ok: true,
    kind: 'verified_existing',
    autoRegistered: false,
    coupon: found,
    coupons,
    message: `Ticket ${found.code} verified. Collect ₹${found.balanceDue ?? BALANCE_PRICE} balance!`,
  };
}

export function redeemCoupon(code, storage = globalThis.localStorage) {
  const normalized = String(code ?? '').trim().toUpperCase();
  const coupons = getCoupons(storage);
  const idx = coupons.findIndex((c) => c.code === normalized);

  if (idx === -1) {
    return { ok: false, error: `Coupon ${normalized} not found in ledger.` };
  }
  if (coupons[idx].status === 'redeemed') {
    return {
      ok: false,
      alreadyRedeemed: true,
      coupon: coupons[idx],
      error: `Coupon ${normalized} is already redeemed.`,
    };
  }

  const updated = {
    ...coupons[idx],
    status: 'redeemed',
    redeemedAt: new Date().toISOString(),
  };
  const next = [...coupons];
  next[idx] = updated;
  saveCoupons(next, storage);

  return { ok: true, coupon: updated, coupons: next };
}

export function deleteCoupon(code, storage = globalThis.localStorage) {
  const normalized = String(code ?? '').trim().toUpperCase();
  const coupons = getCoupons(storage);
  const next = coupons.filter((c) => c.code !== normalized);
  saveCoupons(next, storage);

  if (getLastCustomerCode(storage) === normalized) {
    setLastCustomerCode('', storage);
  }
  return next;
}

export function resetAllCoupons(storage = globalThis.localStorage) {
  saveCoupons([], storage);
  setLastCustomerCode('', storage);
  return [];
}

export function getOfferEndTimestamp(storage = globalThis.localStorage) {
  try {
    const raw = storage.getItem(STORAGE_KEYS.OFFER_END_TIMESTAMP);
    const parsed = raw ? Number(raw) : NaN;
    if (Number.isFinite(parsed) && parsed > Date.now()) {
      return parsed;
    }
    const endTs = Date.now() + THREE_DAYS_MS;
    storage.setItem(STORAGE_KEYS.OFFER_END_TIMESTAMP, String(endTs));
    return endTs;
  } catch {
    return Date.now() + THREE_DAYS_MS;
  }
}

export function isAdminAuthenticated(session = globalThis.sessionStorage) {
  try {
    return session.getItem(STORAGE_KEYS.ADMIN_SESSION) === 'authenticated';
  } catch {
    return false;
  }
}

export function setAdminAuthenticated(isAuthed, session = globalThis.sessionStorage) {
  try {
    if (isAuthed) {
      session.setItem(STORAGE_KEYS.ADMIN_SESSION, 'authenticated');
    } else {
      session.removeItem(STORAGE_KEYS.ADMIN_SESSION);
    }
  } catch {
    // Ignore storage errors
  }
}
