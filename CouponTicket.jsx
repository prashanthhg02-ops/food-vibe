import { Check, Copy, Download, Maximize2, QrCode, ShieldCheck } from 'lucide-react';
import QRCode from 'qrcode';
import { useEffect, useState } from 'react';
import {
  ADVANCE_PRICE,
  BALANCE_PRICE,
  BRAND_NAME,
  CURRENCY_SYMBOL,
  OFFER_TITLE,
} from '../config/constants.js';
import { exportTicketAsPng } from '../utils/ticketCanvas.js';
import QrZoomModal from './QrZoomModal.jsx';

export default function CouponTicket({ coupon, onToast }) {
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [downloading, setDownloading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [qrZoomOpen, setQrZoomOpen] = useState(false);

  useEffect(() => {
    let active = true;
    if (!coupon?.payload) {
      setQrDataUrl('');
      return;
    }
    QRCode.toDataURL(coupon.payload, {
      width: 420,
      margin: 1,
      errorCorrectionLevel: 'M',
      color: { dark: '#0B0B0F', light: '#FFFFFF' },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) onToast?.('Failed to render QR code image.', 'error');
      });

    return () => {
      active = false;
    };
  }, [coupon?.payload, onToast]);

  if (!coupon) {
    return (
      <div className="ticket-placeholder">
        <div className="ticket-placeholder-icon">
          <QrCode size={30} />
        </div>
        <h3 style={{ margin: '0 0 8px', fontSize: '1.2rem' }}>Your QR Ticket Appears Here</h3>
        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
          Pay ₹{ADVANCE_PRICE} via the UPI QR code and submit your UTR reference to unlock your
          verified FoodVibe coupon ticket.
        </p>
      </div>
    );
  }

  const handleDownload = async () => {
    try {
      setDownloading(true);
      await exportTicketAsPng(coupon);
      onToast?.(`Ticket ${coupon.code} downloaded as PNG!`, 'success');
    } catch {
      onToast?.('Could not export ticket PNG. Please try again.', 'error');
    } finally {
      setDownloading(false);
    }
  };

  const handleCopyPayload = async () => {
    try {
      await navigator.clipboard.writeText(coupon.payload);
      setCopied(true);
      onToast?.('Signed QR payload copied to clipboard.', 'info');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      onToast?.('Clipboard unavailable in this browser context.', 'warning');
    }
  };

  const isRedeemed = coupon.status === 'redeemed';
  const advancePaid = coupon.advancePaid ?? ADVANCE_PRICE;
  const balanceDue = coupon.balanceDue ?? BALANCE_PRICE;

  return (
    <div className="ticket-shell">
      <div className="ticket-card">
        <div className="ticket-top">
          <div>
            <div className="ticket-brand-title">{BRAND_NAME.toUpperCase()}</div>
            <div className="ticket-brand-sub">Grand Opening VIP Voucher</div>
          </div>
          <div className="ticket-price-pill">
            <small>PAY AT PICKUP</small>
            <strong>
              {CURRENCY_SYMBOL}
              {balanceDue}
            </strong>
          </div>
        </div>

        <div className="ticket-offer-band">
          <small>
            ₹{advancePaid} UPI Paid • ₹{balanceDue} Balance Due
          </small>
          <h3>{OFFER_TITLE}</h3>
        </div>

        <div className="ticket-perforation" aria-hidden="true">
          <div className="ticket-dash" />
        </div>

        <div className="ticket-body">
          <button
            type="button"
            className="qr-frame qr-frame-btn"
            onClick={() => qrDataUrl && setQrZoomOpen(true)}
            disabled={!qrDataUrl}
            aria-label={`Enlarge QR code for coupon ${coupon.code}`}
            title="Click to enlarge QR code"
          >
            {qrDataUrl ? (
              <>
                <img src={qrDataUrl} alt={`QR code for coupon ${coupon.code}`} />
                <span className="qr-frame-hint">
                  <Maximize2 size={12} />
                  <span>Tap QR to enlarge</span>
                </span>
              </>
            ) : (
              <div style={{ width: 196, height: 196, display: 'grid', placeItems: 'center', color: '#111' }}>
                Generating QR...
              </div>
            )}
          </button>

          <div className="code-badge">{coupon.code}</div>

          <div className="ticket-meta-grid">
            <div className="ticket-meta-item">
              <small>Customer Name</small>
              <strong>{coupon.name}</strong>
            </div>
            <div className="ticket-meta-item">
              <small>Mobile Number</small>
              <strong className="mono">{coupon.phone}</strong>
            </div>
            <div className="ticket-meta-item">
              <small>Preferred Visit Day</small>
              <strong style={{ color: 'var(--golden-amber)' }}>{coupon.day}</strong>
            </div>
            <div className="ticket-meta-item">
              <small>UPI UTR / Ref</small>
              <strong className="mono">{coupon.utr || 'N/A'}</strong>
            </div>
            <div className="ticket-meta-item">
              <small>Advance Paid</small>
              <strong style={{ color: '#6ee7b7' }}>
                {CURRENCY_SYMBOL}
                {advancePaid} Paid
              </strong>
            </div>
            <div className="ticket-meta-item">
              <small>Pickup Status</small>
              <div style={{ marginTop: 4 }}>
                <span className={`status-badge ${isRedeemed ? 'status-redeemed' : 'status-pending'}`}>
                  {isRedeemed ? 'Redeemed' : `Due ${CURRENCY_SYMBOL}${balanceDue}`}
                </span>
              </div>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontSize: '0.78rem',
              color: 'var(--text-secondary)',
            }}
          >
            <ShieldCheck size={15} style={{ color: 'var(--success)' }} />
            <span>
              Offline checksum verified • Pay ₹{balanceDue} balance when collecting food
            </span>
          </div>
        </div>
      </div>

      <div className="ticket-actions">
        <button
          type="button"
          className="btn btn-primary"
          onClick={handleDownload}
          disabled={downloading}
        >
          <Download size={18} />
          <span>{downloading ? 'Preparing PNG...' : 'Download Ticket as PNG'}</span>
        </button>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={handleCopyPayload}
          title="Copy signed QR payload"
        >
          {copied ? <Check size={17} /> : <Copy size={17} />}
          <span>{copied ? 'Copied' : 'Copy Payload'}</span>
        </button>
      </div>

      <QrZoomModal
        open={qrZoomOpen}
        src={qrDataUrl}
        title={`Ticket ${coupon.code} — ${coupon.name}`}
        subtitle={`Show this QR at the FoodVibe counter & pay ₹${balanceDue} balance (${coupon.day}).`}
        lightBackdrop
        onClose={() => setQrZoomOpen(false)}
      />
    </div>
  );
}
