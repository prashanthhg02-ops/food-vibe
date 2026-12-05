import { ADVANCE_PRICE, BALANCE_PRICE, OFFER_PRICE } from '../config/constants.js';

function escapeCsvCell(value) {
  let str = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildCouponsCsv(coupons) {
  const headers = [
    'Coupon Code',
    'Customer Name',
    'Mobile Number',
    'Visit Day',
    'UPI UTR Ref',
    'Advance Paid (INR)',
    'Balance Due (INR)',
    'Total Offer (INR)',
    'Status',
    'Source',
    'Created At',
    'Redeemed At',
  ];

  const rows = coupons.map((c) => [
    c.code,
    c.name,
    c.phone,
    c.day,
    c.utr || '',
    c.advancePaid ?? ADVANCE_PRICE,
    c.balanceDue ?? BALANCE_PRICE,
    c.price ?? OFFER_PRICE,
    c.status,
    c.source || 'local',
    c.createdAt || '',
    c.redeemedAt || '',
  ]);

  return [headers, ...rows]
    .map((row) => row.map(escapeCsvCell).join(','))
    .join('\r\n');
}

export function downloadCouponsCsv(coupons) {
  const csv = buildCouponsCsv(coupons);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const dateStamp = new Date().toISOString().slice(0, 10);
  const link = document.createElement('a');
  link.href = url;
  link.download = `foodvibe-coupons-${dateStamp}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
