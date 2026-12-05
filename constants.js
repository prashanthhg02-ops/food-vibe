export const BRAND_NAME = 'FoodVibe';
export const OFFER_TITLE = 'Egg Rice + Chicken Kabab Combo';
export const OFFER_PRICE = 70;
export const ADVANCE_PRICE = 20;
export const BALANCE_PRICE = 50;
export const REGULAR_PRICE = 160;
export const CURRENCY_SYMBOL = '₹';

export const MERCHANT_UPI_NAME = 'Prashanth H G';
export const UPI_QR_IMAGE = './images/upi-qr.jpg';

export const PAYLOAD_PREFIX = 'FV70';
export const CHECKSUM_SALT = 'FOODVIBE_2026_GRAND_OPENING_70_SALT_V1';

export const ADMIN_PASSWORD = 'PrashuGaggu2026';

export const STORAGE_KEYS = {
  COUPONS: 'foodvibe_coupons_v1',
  CUSTOMER_LAST_CODE: 'foodvibe_customer_last_code_v1',
  OFFER_END_TIMESTAMP: 'foodvibe_offer_end_ts_v1',
  ADMIN_SESSION: 'foodvibe_admin_auth_v1',
};

export const VISIT_DAYS = [
  { value: 'Day 1', label: 'Day 1 — Opening Flame', short: 'Day 1' },
  { value: 'Day 2', label: 'Day 2 — Weekend Feast', short: 'Day 2' },
  { value: 'Day 3', label: 'Day 3 — Grand Finale', short: 'Day 3' },
];

// Default 3-day Grand Opening duration (72 hours)
export const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000;
