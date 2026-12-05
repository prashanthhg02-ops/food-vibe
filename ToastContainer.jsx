import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';

const ICON_MAP = {
  success: { Icon: CheckCircle2, color: '#10b981' },
  error: { Icon: XCircle, color: '#ef4444' },
  warning: { Icon: AlertTriangle, color: '#f59e0b' },
  info: { Icon: Info, color: '#ffb020' },
};

export default function ToastContainer({ toasts, onDismiss }) {
  if (!toasts.length) return null;

  return (
    <div className="toast-stack" role="status" aria-live="polite">
      {toasts.map((toast) => {
        const { Icon, color } = ICON_MAP[toast.type] || ICON_MAP.info;
        return (
          <div key={toast.id} className={`toast-item ${toast.type}`}>
            <Icon size={18} style={{ color, flexShrink: 0, marginTop: 2 }} />
            <div style={{ flex: 1, lineHeight: 1.4 }}>{toast.message}</div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--text-muted)',
                cursor: 'pointer',
                padding: 2,
              }}
            >
              <X size={15} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
