import {
  CheckCircle2,
  Download,
  QrCode,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  ADVANCE_PRICE,
  BALANCE_PRICE,
  CURRENCY_SYMBOL,
  OFFER_PRICE,
} from '../config/constants.js';

const STATUS_FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'redeemed', label: 'Redeemed' },
];

export default function CouponLedger({
  coupons,
  onViewQr,
  onRedeem,
  onDeleteRequest,
  onExportCsv,
  onResetRequest,
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const filteredCoupons = useMemo(() => {
    const query = search.trim().toLowerCase();
    return coupons.filter((c) => {
      if (statusFilter !== 'all' && c.status !== statusFilter) return false;
      if (!query) return true;
      return (
        c.name.toLowerCase().includes(query) ||
        c.phone.toLowerCase().includes(query) ||
        c.code.toLowerCase().includes(query) ||
        (c.utr || '').toLowerCase().includes(query)
      );
    });
  }, [coupons, search, statusFilter]);

  return (
    <section className="glass-card panel-card" aria-label="Coupon Ledger">
      <div className="panel-card-head" style={{ flexWrap: 'wrap' }}>
        <h2>
          <span>Coupon Ledger</span>
          <span className="source-tag mono">{filteredCoupons.length} shown</span>
        </h2>
        <div className="ledger-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onExportCsv(filteredCoupons)}
            disabled={coupons.length === 0}
          >
            <Download size={15} />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={onResetRequest}
            disabled={coupons.length === 0}
          >
            <RotateCcw size={15} />
            <span>Reset Data</span>
          </button>
        </div>
      </div>

      <div className="ledger-toolbar">
        <div className="ledger-filters">
          <div className="search-box">
            <Search size={16} className="input-icon" />
            <input
              type="search"
              className="input"
              placeholder="Search name, phone, code, or UTR..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search coupons by name, phone, or code"
            />
          </div>

          <div className="filter-pills" role="group" aria-label="Filter by status">
            {STATUS_FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                className={`filter-pill ${statusFilter === f.key ? 'active' : ''}`}
                onClick={() => setStatusFilter(f.key)}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filteredCoupons.length === 0 ? (
        <div
          style={{
            padding: '38px 18px',
            textAlign: 'center',
            color: 'var(--text-secondary)',
            border: '1px dashed var(--border-subtle)',
            borderRadius: 16,
          }}
        >
          {coupons.length === 0
            ? 'No coupons claimed or synced on this device yet.'
            : 'No coupons match your current search or status filter.'}
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="table-wrap">
            <table className="ledger-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Customer</th>
                  <th>Mobile</th>
                  <th>Day</th>
                  <th>UPI UTR</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCoupons.map((c) => {
                  const isRedeemed = c.status === 'redeemed';
                  const adv = c.advancePaid ?? ADVANCE_PRICE;
                  const bal = c.balanceDue ?? BALANCE_PRICE;
                  return (
                    <tr key={c.code}>
                      <td>
                        <div className="mono" style={{ fontWeight: 700, color: 'var(--golden-amber)' }}>
                          {c.code}
                        </div>
                        {c.source === 'qr-sync' && <span className="source-tag">QR Sync</span>}
                      </td>
                      <td style={{ fontWeight: 600 }}>{c.name}</td>
                      <td className="mono">{c.phone}</td>
                      <td>{c.day}</td>
                      <td className="mono" style={{ fontSize: '0.82rem', color: '#6ee7b7' }}>
                        {c.utr || '—'}
                      </td>
                      <td style={{ fontSize: '0.82rem' }}>
                        <div className="mono">
                          {CURRENCY_SYMBOL}
                          {adv} paid
                        </div>
                        <div style={{ color: 'var(--text-muted)' }}>
                          {isRedeemed
                            ? `${CURRENCY_SYMBOL}${c.price ?? OFFER_PRICE} total`
                            : `${CURRENCY_SYMBOL}${bal} bal due`}
                        </div>
                      </td>
                      <td>
                        <span
                          className={`status-badge ${isRedeemed ? 'status-redeemed' : 'status-pending'}`}
                        >
                          {isRedeemed ? 'Redeemed' : 'Pending'}
                        </span>
                      </td>
                      <td>
                        <div className="row-actions">
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => onViewQr(c)}
                            title="View QR Ticket"
                          >
                            <QrCode size={14} />
                            <span>QR</span>
                          </button>
                          {!isRedeemed && (
                            <button
                              type="button"
                              className="btn btn-success btn-sm"
                              onClick={() => onRedeem(c.code)}
                              title="Mark as Redeemed"
                            >
                              <CheckCircle2 size={14} />
                              <span>Redeem</span>
                            </button>
                          )}
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => onDeleteRequest(c)}
                            title={`Delete ${c.code}`}
                            aria-label={`Delete coupon ${c.code}`}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked Cards */}
          <div className="mobile-cards">
            {filteredCoupons.map((c) => {
              const isRedeemed = c.status === 'redeemed';
              return (
                <div key={c.code} className="mobile-coupon-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <span className="mono" style={{ fontWeight: 700, color: 'var(--golden-amber)', fontSize: '1rem' }}>
                      {c.code}
                    </span>
                    <span
                      className={`status-badge ${isRedeemed ? 'status-redeemed' : 'status-pending'}`}
                    >
                      {isRedeemed ? 'Redeemed' : 'Pending'}
                    </span>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: '0.88rem' }}>
                    <div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.72rem' }}>NAME</div>
                      <div style={{ fontWeight: 600 }}>{c.name}</div>
                    </div>
                    <div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.72rem' }}>MOBILE</div>
                      <div className="mono">{c.phone}</div>
                    </div>
                    <div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.72rem' }}>UPI UTR</div>
                      <div className="mono" style={{ color: '#6ee7b7' }}>
                        {c.utr || '—'}
                      </div>
                    </div>
                    <div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.72rem' }}>PAYMENT</div>
                      <div className="mono">
                        {CURRENCY_SYMBOL}
                        {c.advancePaid ?? ADVANCE_PRICE} paid •{' '}
                        {isRedeemed ? 'Done' : `${CURRENCY_SYMBOL}${c.balanceDue ?? BALANCE_PRICE} due`}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      style={{ flex: 1 }}
                      onClick={() => onViewQr(c)}
                    >
                      <QrCode size={14} />
                      <span>View QR</span>
                    </button>
                    {!isRedeemed && (
                      <button
                        type="button"
                        className="btn btn-success btn-sm"
                        style={{ flex: 1 }}
                        onClick={() => onRedeem(c.code)}
                      >
                        <CheckCircle2 size={14} />
                        <span>Mark Redeemed</span>
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => onDeleteRequest(c)}
                      aria-label={`Delete coupon ${c.code}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
