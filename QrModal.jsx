import { X } from 'lucide-react';
import CouponTicket from './CouponTicket.jsx';

export default function QrModal({ coupon, onClose, onToast }) {
  if (!coupon) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`QR Ticket for ${coupon.code}`}
      onClick={onClose}
    >
      <div
        className="modal-panel"
        style={{ maxWidth: 460, padding: 18, background: 'transparent', border: 'none', boxShadow: 'none' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 10 }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onClose}
            aria-label="Close QR Modal"
          >
            <X size={16} />
            <span>Close</span>
          </button>
        </div>
        <CouponTicket coupon={coupon} onToast={onToast} />
      </div>
    </div>
  );
}
