import { QrCode, ScanLine, Wallet } from 'lucide-react';
import { ADVANCE_PRICE, BALANCE_PRICE } from '../config/constants.js';

const STEPS = [
  {
    num: '01',
    title: `Pay ₹${ADVANCE_PRICE} via UPI QR`,
    desc: `Scan the PhonePe QR code, pay ₹${ADVANCE_PRICE}, and enter your UTR / Transaction ID with your mobile number.`,
    Icon: Wallet,
  },
  {
    num: '02',
    title: 'Unlock & Save QR Ticket',
    desc: 'Receive your checksum-signed coupon code instantly and download your VIP ticket as a PNG.',
    Icon: QrCode,
  },
  {
    num: '03',
    title: `Scan & Pay ₹${BALANCE_PRICE} Balance`,
    desc: `Show your QR ticket at the FoodVibe counter, pay the remaining ₹${BALANCE_PRICE}, and grab your hot combo!`,
    Icon: ScanLine,
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="section">
      <div className="container">
        <div className="section-head">
          <span className="section-eyebrow">3 Simple Steps</span>
          <h2 className="section-title">How It Works</h2>
          <p className="section-desc">
            Book your ₹70 combo with just ₹{ADVANCE_PRICE} upfront and pay the ₹{BALANCE_PRICE}{' '}
            balance only when collecting your meal.
          </p>
        </div>

        <div className="steps-grid">
          {STEPS.map(({ num, title, desc, Icon }) => (
            <article key={num} className="step-card">
              <div className="step-header">
                <div className="step-icon">
                  <Icon size={22} />
                </div>
                <span className="step-num">STEP {num}</span>
              </div>
              <h3>{title}</h3>
              <p>{desc}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
