import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import CustomerPanel from './components/CustomerPanel.jsx';
import Navbar from './components/Navbar.jsx';
import ToastContainer from './components/ToastContainer.jsx';

const AdminPanel = lazy(() => import('./components/AdminPanel.jsx'));
import { BRAND_NAME } from './config/constants.js';
import { useToasts } from './hooks/useToasts.js';
import {
  createCustomerCoupon,
  deleteCoupon,
  getCoupons,
  getLastCustomerCode,
  isAdminAuthenticated,
  redeemCoupon,
  resetAllCoupons,
  setAdminAuthenticated,
  setLastCustomerCode,
  verifyCouponInput,
} from './utils/storage.js';

export default function App() {
  const [activeView, setActiveView] = useState('customer');
  const [coupons, setCoupons] = useState(() => getCoupons());
  const [activeCouponCode, setActiveCouponCode] = useState(() => getLastCustomerCode());
  const [isAdminAuthed, setIsAdminAuthed] = useState(() => isAdminAuthenticated());
  const { toasts, addToast, dismissToast } = useToasts();

  // Sync across multiple browser tabs on the same device
  useEffect(() => {
    const handleStorage = () => {
      setCoupons(getCoupons());
      setActiveCouponCode(getLastCustomerCode());
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const activeCoupon = useMemo(
    () => coupons.find((c) => c.code === activeCouponCode) || null,
    [coupons, activeCouponCode]
  );

  const handleClaimCoupon = useCallback(
    ({ name, phone, day, utr }) => {
      const result = createCustomerCoupon({ name, phone, day, utr });
      if (!result.ok) {
        addToast(result.error, result.duplicate ? 'warning' : 'error');
        return result;
      }
      setCoupons(result.coupons);
      setActiveCouponCode(result.coupon.code);
      addToast(
        `Coupon ${result.coupon.code} unlocked! Pay ₹50 balance at food pickup.`,
        'success'
      );
      return result;
    },
    [addToast]
  );

  const handleSelectExistingCoupon = useCallback((coupon) => {
    setLastCustomerCode(coupon.code);
    setActiveCouponCode(coupon.code);
  }, []);

  const handleAdminLogin = useCallback(() => {
    setAdminAuthenticated(true);
    setIsAdminAuthed(true);
  }, []);

  const handleAdminLogout = useCallback(() => {
    setAdminAuthenticated(false);
    setIsAdminAuthed(false);
    addToast('Logged out of Admin Panel.', 'info');
  }, [addToast]);

  const handleVerifyInput = useCallback((rawInput) => {
    const result = verifyCouponInput(rawInput);
    if (result.coupons) {
      setCoupons(result.coupons);
    }
    return result;
  }, []);

  const handleRedeemCoupon = useCallback(
    (code) => {
      const result = redeemCoupon(code);
      if (!result.ok) {
        addToast(result.error, result.alreadyRedeemed ? 'warning' : 'error');
        return result;
      }
      setCoupons(result.coupons);
      addToast(
        `Coupon ${result.coupon.code} redeemed! ₹${result.coupon.balanceDue ?? 50} balance collected.`,
        'success'
      );
      return result;
    },
    [addToast]
  );

  const handleDeleteCoupon = useCallback(
    (code) => {
      const next = deleteCoupon(code);
      setCoupons(next);
      if (activeCouponCode === code) {
        setActiveCouponCode('');
      }
      addToast(`Deleted coupon ${code}.`, 'info');
    },
    [activeCouponCode, addToast]
  );

  const handleResetAll = useCallback(() => {
    const next = resetAllCoupons();
    setCoupons(next);
    setActiveCouponCode('');
    addToast('All local coupon data has been reset.', 'info');
  }, [addToast]);

  return (
    <>
      <Navbar
        activeView={activeView}
        onSwitchView={setActiveView}
        isAdminAuthed={isAdminAuthed}
      />

      {activeView === 'customer' ? (
        <CustomerPanel
          activeCoupon={activeCoupon}
          onClaimCoupon={handleClaimCoupon}
          onSelectExistingCoupon={handleSelectExistingCoupon}
          onToast={addToast}
        />
      ) : (
        <Suspense
          fallback={
            <div className="container section" style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
              Loading Admin Counter Portal...
            </div>
          }
        >
          <AdminPanel
            isAuthed={isAdminAuthed}
            onLoginSuccess={handleAdminLogin}
            onLogout={handleAdminLogout}
            coupons={coupons}
            onVerifyInput={handleVerifyInput}
            onRedeemCoupon={handleRedeemCoupon}
            onDeleteCoupon={handleDeleteCoupon}
            onResetAll={handleResetAll}
            onToast={addToast}
          />
        </Suspense>
      )}

      <footer className="footer">
        <div className="container footer-inner">
          <span>
            &copy; {new Date().getFullYear()} {BRAND_NAME} • 3-Day Grand Opening ₹70 Combo
          </span>
          <span>100% Frontend • Offline Checksum Verified QR</span>
        </div>
      </footer>

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </>
  );
}
