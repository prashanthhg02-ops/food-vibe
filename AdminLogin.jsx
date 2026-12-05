import { Eye, EyeOff, Lock, LogIn, ShieldAlert } from 'lucide-react';
import { useState } from 'react';
import { ADMIN_PASSWORD } from '../config/constants.js';

export default function AdminLogin({ onLoginSuccess, onToast }) {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [shake, setShake] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (password === ADMIN_PASSWORD) {
      setError('');
      onLoginSuccess();
      onToast('Welcome back, FoodVibe Admin!', 'success');
    } else {
      setError('Incorrect admin password. Please try again.');
      setShake(true);
      onToast('Access denied: incorrect admin password.', 'error');
      setTimeout(() => setShake(false), 400);
    }
  };

  return (
    <div className="container admin-login-wrap">
      <div className={`glass-card admin-login-card ${shake ? 'shake' : ''}`}>
        <div className="login-icon-ring">
          <Lock size={26} />
        </div>
        <h1 style={{ margin: '0 0 8px', fontFamily: 'var(--font-display)', fontSize: '1.6rem' }}>
          Admin Counter Portal
        </h1>
        <p style={{ margin: '0 0 22px', color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
          Sign in to scan customer QR tickets, verify offline payloads, and manage the FoodVibe
          offer ledger.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="admin-password" className="field-label">
              <span>Counter Password</span>
            </label>
            <div className="input-wrap">
              <Lock size={17} className="input-icon" />
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                className="input"
                style={{ paddingRight: 44 }}
                placeholder="Enter admin password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError('');
                }}
                autoFocus
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                style={{
                  position: 'absolute',
                  right: 10,
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  padding: 6,
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
            {error && (
              <p className="field-error">
                <ShieldAlert size={14} />
                <span>{error}</span>
              </p>
            )}
          </div>

          <button type="submit" className="btn btn-primary btn-full">
            <LogIn size={18} />
            <span>Unlock Admin Panel</span>
          </button>
        </form>
      </div>
    </div>
  );
}
