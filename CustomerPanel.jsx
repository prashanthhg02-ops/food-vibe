import { useRef } from 'react';
import ClaimForm from './ClaimForm.jsx';
import CouponTicket from './CouponTicket.jsx';
import HeroSection from './HeroSection.jsx';
import HowItWorks from './HowItWorks.jsx';

export default function CustomerPanel({
  activeCoupon,
  onClaimCoupon,
  onSelectExistingCoupon,
  onToast,
}) {
  const claimSectionRef = useRef(null);

  const scrollToClaim = () => {
    claimSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <main>
      <HeroSection onClaimScroll={scrollToClaim} />
      <HowItWorks />

      <section ref={claimSectionRef} id="claim-section" className="section">
        <div className="container">
          <div className="section-head">
            <span className="section-eyebrow">Instant Digital Voucher</span>
            <h2 className="section-title">Get Your Grand Opening Ticket</h2>
            <p className="section-desc">
              Your QR voucher is generated locally and signed with a tamper-proof checksum so our
              counter team can verify it instantly—even offline.
            </p>
          </div>

          <div className="claim-grid">
            <ClaimForm
              onClaim={onClaimCoupon}
              onViewExisting={(existing) => {
                onSelectExistingCoupon(existing);
                onToast(`Loaded your existing ticket ${existing.code}.`, 'info');
              }}
            />
            <CouponTicket coupon={activeCoupon} onToast={onToast} />
          </div>
        </div>
      </section>
    </main>
  );
}
