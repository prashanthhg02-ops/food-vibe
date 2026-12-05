import { ArrowDown, Clock, Flame, Sparkles } from 'lucide-react';
import {
  ADVANCE_PRICE,
  BALANCE_PRICE,
  CURRENCY_SYMBOL,
  OFFER_PRICE,
  OFFER_TITLE,
  REGULAR_PRICE,
} from '../config/constants.js';
import { useCountdown } from '../hooks/useCountdown.js';

export default function HeroSection({ onClaimScroll }) {
  const { days, hours, minutes, seconds, expired } = useCountdown();

  return (
    <section className="hero-section">
      <div className="container hero-grid">
        <div>
          <div className="live-pill">
            <span className="pulse-dot" />
            <span>3-Day Grand Opening Special</span>
          </div>

          <h1 className="hero-title">
            Hot Wok <span className="gradient-text">Egg Rice</span> + Crispy{' '}
            <span className="gradient-text">Chicken Kabab</span>
          </h1>

          <p className="hero-subtitle">
            Celebrate the FoodVibe launch! Pay just{' '}
            <strong>
              {CURRENCY_SYMBOL}
              {ADVANCE_PRICE}
            </strong>{' '}
            via PhonePe / UPI QR to book your verified {OFFER_TITLE} coupon, then pay the balance{' '}
            <strong>
              {CURRENCY_SYMBOL}
              {BALANCE_PRICE}
            </strong>{' '}
            when picking up your food.
          </p>

          <div className="price-strip">
            <div className="price-tag">
              <span className="price-now">
                {CURRENCY_SYMBOL}
                {OFFER_PRICE}
              </span>
              <span className="price-was">
                {CURRENCY_SYMBOL}
                {REGULAR_PRICE}
              </span>
              <span className="price-badge">
                {CURRENCY_SYMBOL}
                {ADVANCE_PRICE} Now + {CURRENCY_SYMBOL}
                {BALANCE_PRICE} Pickup
              </span>
            </div>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
              1 coupon per mobile number
            </span>
          </div>

          <div className="countdown-wrap">
            <div className="countdown-label">
              <Clock size={14} style={{ color: 'var(--golden-amber)' }} />
              <span>{expired ? 'Grand Opening Window Closed' : 'Opening Offer Ends In'}</span>
            </div>
            <div className="countdown-grid">
              <div className="countdown-box">
                <div className="countdown-num">{days}</div>
                <div className="countdown-unit">Days</div>
              </div>
              <div className="countdown-box">
                <div className="countdown-num">{hours}</div>
                <div className="countdown-unit">Hours</div>
              </div>
              <div className="countdown-box">
                <div className="countdown-num">{minutes}</div>
                <div className="countdown-unit">Mins</div>
              </div>
              <div className="countdown-box">
                <div className="countdown-num">{seconds}</div>
                <div className="countdown-unit">Secs</div>
              </div>
            </div>
          </div>

          <div className="hero-actions">
            <button type="button" className="btn btn-primary" onClick={onClaimScroll}>
              <Sparkles size={18} />
              <span>Pay ₹{ADVANCE_PRICE} &amp; Get Coupon</span>
              <ArrowDown size={16} />
            </button>
            <a href="#how-it-works" className="btn btn-secondary">
              How It Works
            </a>
          </div>
        </div>

        <div className="showcase-card">
          <div className="showcase-img-wrap">
            <img
              src="./images/combo-hero.jpg"
              alt="FoodVibe Egg Rice and Chicken Kabab Combo"
              className="showcase-img"
            />
            <div className="showcase-overlay">
              <div className="showcase-top-badges">
                <span className="floating-chip">
                  <Flame size={14} style={{ color: 'var(--flame-orange)' }} />
                  Freshly Wok-Tossed
                </span>
                <div className="floating-price-orb">
                  <small>TOTAL</small>
                  <strong>
                    {CURRENCY_SYMBOL}
                    {OFFER_PRICE}
                  </strong>
                </div>
              </div>
              <div className="showcase-caption">
                <h3>{OFFER_TITLE}</h3>
                <p>
                  Book with ₹{ADVANCE_PRICE} UPI advance • Pay ₹{BALANCE_PRICE} balance at pickup
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
