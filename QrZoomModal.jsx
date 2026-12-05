import { X } from 'lucide-react';
import { useEffect } from 'react';

export default function QrZoomModal({ open, src, title, subtitle, lightBackdrop = false, onClose }) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open || !src) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={title || 'Enlarged QR Code'}
      onClick={onClose}
    >
      <div className="modal-panel qr-zoom-modal" onClick={(e) => e.stopPropagation()}>
        <div className="qr-zoom-head">
          <div>
            {title && <h3 style={{ margin: 0, fontSize: '1.15rem' }}>{title}</h3>}
            {subtitle && (
              <p style={{ margin: '4px 0 0', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onClose}
            aria-label="Close enlarged QR"
          >
            <X size={16} />
            <span>Close</span>
          </button>
        </div>

        <div className={`qr-zoom-stage ${lightBackdrop ? 'is-light' : ''}`}>
          <img src={src} alt={title || 'QR Code'} />
        </div>
      </div>
    </div>
  );
}
