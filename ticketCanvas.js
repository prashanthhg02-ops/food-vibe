import QRCode from 'qrcode';
import {
  ADVANCE_PRICE,
  BALANCE_PRICE,
  BRAND_NAME,
  CURRENCY_SYMBOL,
  OFFER_PRICE,
  OFFER_TITLE,
} from '../config/constants.js';

function drawRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function truncateText(ctx, text, maxWidth) {
  const str = String(text ?? '');
  if (ctx.measureText(str).width <= maxWidth) return str;
  let truncated = str;
  while (truncated.length > 1 && ctx.measureText(`${truncated}...`).width > maxWidth) {
    truncated = truncated.slice(0, -1);
  }
  return `${truncated}...`;
}

export async function exportTicketAsPng(coupon) {
  const width = 900;
  const height = 1420;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Outer backdrop
  ctx.fillStyle = '#09090D';
  ctx.fillRect(0, 0, width, height);

  const glow = ctx.createRadialGradient(width / 2, 180, 40, width / 2, 240, 520);
  glow.addColorStop(0, 'rgba(255, 90, 31, 0.25)');
  glow.addColorStop(1, 'rgba(9, 9, 13, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  const cardX = 56;
  const cardY = 56;
  const cardW = width - 112;
  const cardH = height - 112;
  const notchY = 482;
  const notchRadius = 26;

  const advance = coupon.advancePaid ?? ADVANCE_PRICE;
  const balance = coupon.balanceDue ?? BALANCE_PRICE;
  const total = coupon.price ?? OFFER_PRICE;

  ctx.save();
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 36);
  ctx.fillStyle = '#14151E';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(255, 176, 32, 0.35)';
  ctx.stroke();
  ctx.clip();

  // Top header gradient
  const headerGrad = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + 260);
  headerGrad.addColorStop(0, '#FF5A1F');
  headerGrad.addColorStop(0.55, '#FF7A1A');
  headerGrad.addColorStop(1, '#FFB020');
  ctx.fillStyle = headerGrad;
  ctx.fillRect(cardX, cardY, cardW, 210);

  ctx.fillStyle = '#0B0B0F';
  ctx.font = '800 44px Outfit, system-ui, sans-serif';
  ctx.fillText(BRAND_NAME.toUpperCase(), cardX + 44, cardY + 86);

  ctx.font = '700 21px Outfit, system-ui, sans-serif';
  ctx.fillStyle = 'rgba(11, 11, 15, 0.85)';
  ctx.fillText('3-DAY GRAND OPENING VIP TICKET', cardX + 44, cardY + 126);

  // Price badge in header
  drawRoundedRect(ctx, cardX + cardW - 234, cardY + 42, 190, 124, 22);
  ctx.fillStyle = '#0B0B0F';
  ctx.fill();

  ctx.fillStyle = '#FFB020';
  ctx.font = '700 17px Outfit, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`TOTAL ${CURRENCY_SYMBOL}${total} COMBO`, cardX + cardW - 139, cardY + 78);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 42px Outfit, system-ui, sans-serif';
  ctx.fillText(`${CURRENCY_SYMBOL}${balance} DUE`, cardX + cardW - 139, cardY + 128);

  ctx.fillStyle = '#34D399';
  ctx.font = '700 15px Outfit, system-ui, sans-serif';
  ctx.fillText(`${CURRENCY_SYMBOL}${advance} ADVANCE PAID`, cardX + cardW - 139, cardY + 154);
  ctx.textAlign = 'left';

  // Offer title section
  ctx.fillStyle = '#FFB020';
  ctx.font = '700 20px Outfit, system-ui, sans-serif';
  ctx.fillText('SPECIAL COMBO VOUCHER', cardX + 44, cardY + 270);

  ctx.fillStyle = '#F9FAFB';
  ctx.font = '800 36px Outfit, system-ui, sans-serif';
  ctx.fillText(OFFER_TITLE, cardX + 44, cardY + 322);

  ctx.fillStyle = '#9CA3AF';
  ctx.font = '500 22px Outfit, system-ui, sans-serif';
  ctx.fillText(
    `₹${advance} booked via UPI • Pay remaining ₹${balance} at counter`,
    cardX + 44,
    cardY + 365
  );

  // Perforation line
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
  ctx.lineWidth = 3;
  ctx.setLineDash([12, 12]);
  ctx.beginPath();
  ctx.moveTo(cardX + 36, notchY);
  ctx.lineTo(cardX + cardW - 36, notchY);
  ctx.stroke();
  ctx.restore();

  // QR Container
  const qrBoxSize = 340;
  const qrBoxX = width / 2 - qrBoxSize / 2;
  const qrBoxY = notchY + 50;

  drawRoundedRect(ctx, qrBoxX, qrBoxY, qrBoxSize, qrBoxSize, 28);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();

  const qrCanvas = document.createElement('canvas');
  await QRCode.toCanvas(qrCanvas, coupon.payload, {
    width: 294,
    margin: 1,
    errorCorrectionLevel: 'M',
    color: {
      dark: '#0B0B0F',
      light: '#FFFFFF',
    },
  });
  ctx.drawImage(qrCanvas, qrBoxX + 23, qrBoxY + 23, 294, 294);

  // Coupon Code Pill
  const codePillW = 340;
  const codePillX = width / 2 - codePillW / 2;
  const codePillY = qrBoxY + qrBoxSize + 28;
  drawRoundedRect(ctx, codePillX, codePillY, codePillW, 64, 16);
  ctx.fillStyle = 'rgba(255, 90, 31, 0.16)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(255, 90, 31, 0.6)';
  ctx.stroke();

  ctx.fillStyle = '#FFB020';
  ctx.font = '700 32px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(coupon.code, width / 2, codePillY + 43);
  ctx.textAlign = 'left';

  // Details grid box (3 rows)
  const detailsX = cardX + 44;
  const detailsY = codePillY + 92;
  const detailsW = cardW - 88;
  const detailsH = 304;
  drawRoundedRect(ctx, detailsX, detailsY, detailsW, detailsH, 22);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
  ctx.stroke();

  const colLeftX = detailsX + 30;
  const colRightX = detailsX + detailsW / 2 + 20;
  const halfWidth = detailsW / 2 - 48;

  // Row 1
  ctx.fillStyle = '#9CA3AF';
  ctx.font = '600 17px Outfit, system-ui, sans-serif';
  ctx.fillText('CUSTOMER NAME', colLeftX, detailsY + 42);
  ctx.fillText('MOBILE NUMBER', colRightX, detailsY + 42);

  ctx.fillStyle = '#F9FAFB';
  ctx.font = '700 25px Outfit, system-ui, sans-serif';
  ctx.fillText(truncateText(ctx, coupon.name, halfWidth), colLeftX, detailsY + 78);
  ctx.font = '700 25px "JetBrains Mono", monospace';
  ctx.fillText(coupon.phone, colRightX, detailsY + 78);

  // Row 2
  ctx.fillStyle = '#9CA3AF';
  ctx.font = '600 17px Outfit, system-ui, sans-serif';
  ctx.fillText('PREFERRED VISIT DAY', colLeftX, detailsY + 136);
  ctx.fillText('UPI UTR / REF', colRightX, detailsY + 136);

  ctx.fillStyle = '#FFB020';
  ctx.font = '700 25px Outfit, system-ui, sans-serif';
  ctx.fillText(coupon.day, colLeftX, detailsY + 172);
  ctx.fillStyle = '#F9FAFB';
  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.fillText(truncateText(ctx, coupon.utr || 'N/A', halfWidth), colRightX, detailsY + 172);

  // Row 3
  ctx.fillStyle = '#9CA3AF';
  ctx.font = '600 17px Outfit, system-ui, sans-serif';
  ctx.fillText('ADVANCE PAID (UPI)', colLeftX, detailsY + 230);
  ctx.fillText('BALANCE AT COUNTER', colRightX, detailsY + 230);

  ctx.fillStyle = '#34D399';
  ctx.font = '800 25px Outfit, system-ui, sans-serif';
  ctx.fillText(`${CURRENCY_SYMBOL}${advance} PAID`, colLeftX, detailsY + 266);

  const isRedeemed = coupon.status === 'redeemed';
  ctx.fillStyle = isRedeemed ? '#34D399' : '#FF7A1A';
  ctx.fillText(
    isRedeemed ? 'REDEEMED' : `${CURRENCY_SYMBOL}${balance} DUE`,
    colRightX,
    detailsY + 266
  );

  // Footer note
  ctx.fillStyle = '#9CA3AF';
  ctx.font = '500 19px Outfit, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    `Present this QR ticket at FoodVibe counter & pay ₹${balance} balance • Offline Verified`,
    width / 2,
    cardY + cardH - 38
  );
  ctx.textAlign = 'left';

  ctx.restore();

  // Side perforation notches
  ctx.fillStyle = '#09090D';
  ctx.beginPath();
  ctx.arc(cardX, notchY, notchRadius, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cardX + cardW, notchY, notchRadius, 0, Math.PI * 2);
  ctx.fill();

  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = `FoodVibe-Ticket-${coupon.code}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
