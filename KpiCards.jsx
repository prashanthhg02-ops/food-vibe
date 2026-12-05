import { CheckCircle2, Clock, IndianRupee, Ticket } from 'lucide-react';
import { ADVANCE_PRICE, BALANCE_PRICE, CURRENCY_SYMBOL, OFFER_PRICE } from '../config/constants.js';

export default function KpiCards({ coupons }) {
  const total = coupons.length;
  const redeemed = coupons.filter((c) => c.status === 'redeemed').length;
  const pending = total - redeemed;
  const revenue = redeemed * OFFER_PRICE;
  const advanceTotal = total * ADVANCE_PRICE;

  const cards = [
    {
      label: 'Total Coupons',
      value: total,
      sub: `${CURRENCY_SYMBOL}${advanceTotal.toLocaleString('en-IN')} UPI booked`,
      Icon: Ticket,
      iconBg: 'rgba(255, 90, 31, 0.16)',
      iconColor: '#ff7a1a',
    },
    {
      label: 'Pending',
      value: pending,
      sub: `${CURRENCY_SYMBOL}${(pending * BALANCE_PRICE).toLocaleString('en-IN')} pickup due`,
      Icon: Clock,
      iconBg: 'rgba(245, 158, 11, 0.16)',
      iconColor: '#ffb020',
    },
    {
      label: 'Redeemed',
      value: redeemed,
      sub: `${CURRENCY_SYMBOL}${(redeemed * BALANCE_PRICE).toLocaleString('en-IN')} counter bal`,
      Icon: CheckCircle2,
      iconBg: 'rgba(16, 185, 129, 0.16)',
      iconColor: '#10b981',
    },
    {
      label: 'Offer Revenue',
      value: `${CURRENCY_SYMBOL}${revenue.toLocaleString('en-IN')}`,
      sub: `Redeemed × ₹${OFFER_PRICE} (₹20+₹50)`,
      Icon: IndianRupee,
      iconBg: 'rgba(255, 176, 32, 0.16)',
      iconColor: '#ffb020',
    },
  ];

  return (
    <section className="kpi-grid" aria-label="Live Offer Metrics">
      {cards.map(({ label, value, sub, Icon, iconBg, iconColor }) => (
        <div key={label} className="kpi-card">
          <div>
            <div className="kpi-label">{label}</div>
            <div className="kpi-value">{value}</div>
            <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: 4 }}>
              {sub}
            </div>
          </div>
          <div className="kpi-icon" style={{ background: iconBg, color: iconColor }}>
            <Icon size={22} />
          </div>
        </div>
      ))}
    </section>
  );
}
