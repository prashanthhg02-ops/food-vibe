import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Maximize2,
  Phone,
  Receipt,
  Sparkles,
  Ticket,
  User,
} from 'lucide-react';
import { useState } from 'react';
import {
  ADVANCE_PRICE,
  BALANCE_PRICE,
  CURRENCY_SYMBOL,
  MERCHANT_UPI_NAME,
  UPI_QR_IMAGE,
  VISIT_DAYS,
} from '../config/constants.js';
import {
  isValidPhone,
  isValidUtr,
  normalizePhone,
  sanitizeCustomerName,
  sanitizeUtr,
} from '../utils/crypto.js';
import QrZoomModal from './QrZoomModal.jsx';

export default function ClaimForm({ onClaim, onViewExisting }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [day, setDay] = useState(VISIT_DAYS[0].value);
  const [utr, setUtr] = useState('');
  const [paidConfirmed, setPaidConfirmed] = useState(false);
  const [qrZoomOpen, setQrZoomOpen] = useState(false);
  const [errors, setErrors] = useState({});
  const [duplicateCoupon, setDuplicateCoupon] = useState(null);

  const handlePhoneChange = (e) => {
    const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 10);
    setPhone(digitsOnly);
    setDuplicateCoupon(null);
    if (errors.phone) setErrors((prev) => ({ ...prev, phone: '' }));
  };

  const handleUtrChange = (e) => {
    const cleaned = sanitizeUtr(e.target.value);
    setUtr(cleaned);
    setDuplicateCoupon(null);
    if (errors.utr) setErrors((prev) => ({ ...prev, utr: '' }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanName = sanitizeCustomerName(name);
    const cleanPhone = normalizePhone(phone);
    const cleanUtr = sanitizeUtr(utr);
    const nextErrors = {};

    if (!cleanName || cleanName.length < 2) {
      nextErrors.name = 'Enter your full name (minimum 2 characters).';
    }
    if (!isValidPhone(cleanPhone)) {
      nextErrors.phone = 'Enter a valid 10-digit mobile number.';
    }
    if (!isValidUtr(cleanUtr)) {
      nextErrors.utr =
        'Pay ₹20 on the QR above and enter your 6–30 character UPI UTR / Transaction ID.';
    }
    if (!paidConfirmed) {
      nextErrors.paidConfirmed = `Please confirm you have paid ₹${ADVANCE_PRICE} via UPI.`;
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    const result = onClaim({ name: cleanName, phone: cleanPhone, day, utr: cleanUtr });
    if (!result.ok && result.duplicate && result.existingCoupon) {
      setDuplicateCoupon(result.existingCoupon);
    } else if (result.ok) {
      setDuplicateCoupon(null);
      setName('');
      setPhone('');
      setUtr('');
      setPaidConfirmed(false);
    }
  };

  return (
    <div className="glass-card form-card">
      <h3 className="form-title">
        Pay {CURRENCY_SYMBOL}
        {ADVANCE_PRICE} &amp; Unlock Coupon
      </h3>
      <p className="form-subtitle">
        Pay <strong>{CURRENCY_SYMBOL}{ADVANCE_PRICE}</strong> advance booking via UPI QR below,
        then pay the remaining <strong>{CURRENCY_SYMBOL}{BALANCE_PRICE}</strong> when taking your
        food.
      </p>

      {/* Step 1: Payment QR Box */}
      <div className="upi-pay-box">
        <button
          type="button"
          className="upi-qr-thumb upi-qr-trigger"
          onClick={() => setQrZoomOpen(true)}
          aria-label="Enlarge PhonePe UPI QR code for scanning"
          title="Click to enlarge QR code"
        >
          <img
            src={UPI_QR_IMAGE}
            alt={`PhonePe UPI QR Code for ${MERCHANT_UPI_NAME}`}
          />
          <span className="qr-zoom-chip">
            <Maximize2 size={12} />
            <span>Tap to Zoom</span>
          </span>
        </button>
        <div className="upi-pay-info">
          <div className="upi-badge">STEP 1 • PAY {CURRENCY_SYMBOL}{ADVANCE_PRICE} ADVANCE</div>
          <div className="upi-merchant">{MERCHANT_UPI_NAME}</div>
          <p className="upi-hint">
            Tap the QR to enlarge, scan with PhonePe / GPay / Paytm, and pay{' '}
            <strong>
              {CURRENCY_SYMBOL}
              {ADVANCE_PRICE}
            </strong>
            . Then enter your UTR / Transaction ID below.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="customer-name" className="field-label">
            <span>Customer Name</span>
          </label>
          <div className="input-wrap">
            <User size={17} className="input-icon" />
            <input
              id="customer-name"
              type="text"
              className="input"
              placeholder="e.g., Rahul Sharma"
              value={name}
              maxLength={48}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
              }}
              required
            />
          </div>
          {errors.name && (
            <p className="field-error">
              <AlertCircle size={14} />
              <span>{errors.name}</span>
            </p>
          )}
        </div>

        <div className="field">
          <label htmlFor="customer-phone" className="field-label">
            <span>10-Digit Mobile Number</span>
            <span className="mono" style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
              {phone.length}/10
            </span>
          </label>
          <div className="input-wrap">
            <Phone size={17} className="input-icon" />
            <input
              id="customer-phone"
              type="tel"
              inputMode="numeric"
              className="input mono"
              placeholder="9876543210"
              value={phone}
              onChange={handlePhoneChange}
              required
            />
          </div>
          {errors.phone && (
            <p className="field-error">
              <AlertCircle size={14} />
              <span>{errors.phone}</span>
            </p>
          )}
        </div>

        <div className="field">
          <label htmlFor="payment-utr" className="field-label">
            <span>UPI UTR / Transaction ID (for ₹{ADVANCE_PRICE} payment)</span>
          </label>
          <div className="input-wrap">
            <Receipt size={17} className="input-icon" />
            <input
              id="payment-utr"
              type="text"
              className="input mono"
              placeholder="e.g., 434012345678"
              value={utr}
              maxLength={30}
              onChange={handleUtrChange}
              required
            />
          </div>
          {errors.utr && (
            <p className="field-error">
              <AlertCircle size={14} />
              <span>{errors.utr}</span>
            </p>
          )}
        </div>

        <div className="field">
          <div className="field-label">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Calendar size={15} style={{ color: 'var(--golden-amber)' }} />
              Preferred Visit Day
            </span>
          </div>
          <div className="day-grid" role="radiogroup" aria-label="Preferred Visit Day">
            {VISIT_DAYS.map((option) => {
              const selected = day === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  className={`day-pill ${selected ? 'selected' : ''}`}
                  onClick={() => setDay(option.value)}
                >
                  <strong>{option.short}</strong>
                  <span>{option.label.split('—')[1]?.trim()}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="field">
          <label className="confirm-check">
            <input
              type="checkbox"
              checked={paidConfirmed}
              onChange={(e) => {
                setPaidConfirmed(e.target.checked);
                if (errors.paidConfirmed) {
                  setErrors((prev) => ({ ...prev, paidConfirmed: '' }));
                }
              }}
            />
            <span>
              <CheckCircle2
                size={15}
                style={{
                  color: paidConfirmed ? 'var(--success)' : 'var(--text-muted)',
                  verticalAlign: 'text-bottom',
                  marginRight: 6,
                }}
              />
              I have paid{' '}
              <strong>
                {CURRENCY_SYMBOL}
                {ADVANCE_PRICE}
              </strong>{' '}
              to <strong>{MERCHANT_UPI_NAME}</strong> and will pay{' '}
              <strong>
                {CURRENCY_SYMBOL}
                {BALANCE_PRICE}
              </strong>{' '}
              balance at pickup.
            </span>
          </label>
          {errors.paidConfirmed && (
            <p className="field-error">
              <AlertCircle size={14} />
              <span>{errors.paidConfirmed}</span>
            </p>
          )}
        </div>

        <button type="submit" className="btn btn-primary btn-full">
          <Sparkles size={18} />
          <span>Unlock ₹{OFFER_PRICE_LABEL()} Coupon Ticket</span>
        </button>

        {duplicateCoupon && (
          <div className="duplicate-banner" role="alert">
            <div>
              <strong>Already claimed!</strong> Coupon{' '}
              <span className="mono">{duplicateCoupon.code}</span> is already linked to{' '}
              <span className="mono">{duplicateCoupon.phone}</span> / UTR{' '}
              <span className="mono">{duplicateCoupon.utr || 'N/A'}</span>.
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onViewExisting(duplicateCoupon)}
            >
              <Ticket size={15} />
              <span>View Existing Ticket</span>
            </button>
          </div>
        )}
      </form>

      <QrZoomModal
        open={qrZoomOpen}
        src={UPI_QR_IMAGE}
        title={`Scan & Pay ₹${ADVANCE_PRICE} — ${MERCHANT_UPI_NAME}`}
        subtitle="Scan using PhonePe, Google Pay, Paytm, or any UPI app, then enter your UTR below."
        onClose={() => setQrZoomOpen(false)}
      />
    </div>
  );
}

function OFFER_PRICE_LABEL() {
  return `${ADVANCE_PRICE} Paid • ${BALANCE_PRICE} Bal`;
}
