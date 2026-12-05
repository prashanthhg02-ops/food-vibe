import { LogOut, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { downloadCouponsCsv } from '../utils/csv.js';
import AdminLogin from './AdminLogin.jsx';
import ConfirmModal from './ConfirmModal.jsx';
import CouponLedger from './CouponLedger.jsx';
import KpiCards from './KpiCards.jsx';
import QrModal from './QrModal.jsx';
import QrScannerPanel from './QrScannerPanel.jsx';

export default function AdminPanel({
  isAuthed,
  onLoginSuccess,
  onLogout,
  coupons,
  onVerifyInput,
  onRedeemCoupon,
  onDeleteCoupon,
  onResetAll,
  onToast,
}) {
  const [selectedQrCoupon, setSelectedQrCoupon] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  if (!isAuthed) {
    return <AdminLogin onLoginSuccess={onLoginSuccess} onToast={onToast} />;
  }

  const handleExportCsv = (listToExport) => {
    const rows = listToExport.length ? listToExport : coupons;
    if (!rows.length) {
      onToast('No coupons available to export.', 'warning');
      return;
    }
    downloadCouponsCsv(rows);
    onToast(`Exported ${rows.length} coupon record(s) to CSV.`, 'success');
  };

  return (
    <main className="section">
      <div className="container">
        <div className="admin-header">
          <div>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontSize: '0.78rem',
                fontWeight: 700,
                color: 'var(--golden-amber)',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                marginBottom: 4,
              }}
            >
              <ShieldCheck size={15} />
              <span>Counter Control Center</span>
            </div>
            <h1>FoodVibe Admin Dashboard</h1>
          </div>

          <button type="button" className="btn btn-secondary btn-sm" onClick={onLogout}>
            <LogOut size={15} />
            <span>Logout</span>
          </button>
        </div>

        <KpiCards coupons={coupons} />

        <QrScannerPanel
          onVerify={onVerifyInput}
          onRedeem={onRedeemCoupon}
          onToast={onToast}
        />

        <CouponLedger
          coupons={coupons}
          onViewQr={(c) => setSelectedQrCoupon(c)}
          onRedeem={onRedeemCoupon}
          onDeleteRequest={(c) => setDeleteTarget(c)}
          onExportCsv={handleExportCsv}
          onResetRequest={() => setResetConfirmOpen(true)}
        />

        <QrModal
          coupon={selectedQrCoupon}
          onClose={() => setSelectedQrCoupon(null)}
          onToast={onToast}
        />

        <ConfirmModal
          open={Boolean(deleteTarget)}
          title="Delete Coupon Entry?"
          message={
            deleteTarget
              ? `Remove coupon ${deleteTarget.code} (${deleteTarget.name} • ${deleteTarget.phone}) from this device's ledger? This action cannot be undone.`
              : ''
          }
          confirmLabel="Delete Entry"
          danger
          onCancel={() => setDeleteTarget(null)}
          onConfirm={() => {
            if (deleteTarget) {
              onDeleteCoupon(deleteTarget.code);
              setDeleteTarget(null);
            }
          }}
        />

        <ConfirmModal
          open={resetConfirmOpen}
          title="Reset All Ledger Data?"
          message="This will permanently clear all claimed and synced FoodVibe coupons stored in localStorage on this browser."
          confirmLabel="Reset Everything"
          danger
          onCancel={() => setResetConfirmOpen(false)}
          onConfirm={() => {
            onResetAll();
            setResetConfirmOpen(false);
          }}
        />
      </div>
    </main>
  );
}
