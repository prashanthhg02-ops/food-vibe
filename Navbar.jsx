import { Flame, ShieldCheck, Ticket } from 'lucide-react';
import { BRAND_NAME } from '../config/constants.js';

export default function Navbar({ activeView, onSwitchView, isAdminAuthed }) {
  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <button
          type="button"
          className="brand"
          onClick={() => onSwitchView('customer')}
          aria-label="FoodVibe Home"
        >
          <div className="brand-mark">
            <Flame size={22} strokeWidth={2.4} />
          </div>
          <div className="brand-text">
            <span className="brand-name">{BRAND_NAME}</span>
            <span className="brand-tag">Grand Opening • ₹70 Combo</span>
          </div>
        </button>

        <nav className="nav-switcher" aria-label="Panel Switcher">
          <button
            type="button"
            className={`nav-tab ${activeView === 'customer' ? 'active' : ''}`}
            onClick={() => onSwitchView('customer')}
          >
            <Ticket size={16} />
            <span>Customer</span>
          </button>
          <button
            type="button"
            className={`nav-tab ${activeView === 'admin' ? 'active' : ''}`}
            onClick={() => onSwitchView('admin')}
          >
            <ShieldCheck size={16} />
            <span>{isAdminAuthed ? 'Admin' : 'Admin Login'}</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
