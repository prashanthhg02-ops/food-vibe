import { Html5Qrcode } from 'html5-qrcode';
import {
  AlertTriangle,
  Camera,
  CameraOff,
  CheckCircle2,
  KeyRound,
  ScanLine,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

const SCANNER_REGION_ID = 'foodvibe-qr-reader';

export default function QrScannerPanel({ onVerify, onRedeem, onToast }) {
  const [scannerActive, setScannerActive] = useState(false);
  const [startingCamera, setStartingCamera] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [manualInput, setManualInput] = useState('');
  const [verificationResult, setVerificationResult] = useState(null);

  const scannerRef = useRef(null);
  const lastScanRef = useRef({ text: '', time: 0 });
  const isMountedRef = useRef(true);

  const stopCamera = useCallback(async () => {
    const instance = scannerRef.current;
    scannerRef.current = null;
    if (instance) {
      try {
        if (instance.isScanning) {
          await instance.stop();
        }
      } catch {
        // Ignore stop errors if already stopped
      }
      try {
        instance.clear();
      } catch {
        // Ignore clear errors
      }
    }
    if (isMountedRef.current) {
      setScannerActive(false);
      setStartingCamera(false);
    }
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      stopCamera();
    };
  }, [stopCamera]);

  const handleDecodedPayload = useCallback(
    (rawText) => {
      const result = onVerify(rawText);
      setVerificationResult(result);

      if (result.ok) {
        onToast(result.message, 'success');
      } else if (
        result.kind === 'already_redeemed' ||
        result.kind === 'duplicate_phone_redeemed' ||
        result.kind === 'duplicate_utr'
      ) {
        onToast(result.message, 'warning');
      } else {
        onToast(result.message, 'error');
      }
    },
    [onToast, onVerify]
  );

  const startCamera = async () => {
    if (scannerActive || startingCamera) return;
    setCameraError('');

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      const msg =
        'Camera API is unavailable here. Use HTTPS or localhost, or paste the QR payload manually.';
      setCameraError(msg);
      onToast(msg, 'error');
      return;
    }

    try {
      setStartingCamera(true);
      const html5Qr = new Html5Qrcode(SCANNER_REGION_ID, { verbose: false });
      scannerRef.current = html5Qr;

      await html5Qr.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 230, height: 230 }, aspectRatio: 1.0 },
        (decodedText) => {
          const now = Date.now();
          if (
            decodedText === lastScanRef.current.text &&
            now - lastScanRef.current.time < 2500
          ) {
            return;
          }
          lastScanRef.current = { text: decodedText, time: now };
          handleDecodedPayload(decodedText);
        },
        () => {
          // Per-frame decode miss is expected; ignore silently
        }
      );

      if (isMountedRef.current) {
        setScannerActive(true);
        setStartingCamera(false);
        onToast('Camera QR scanner is active.', 'info');
      }
    } catch (err) {
      await stopCamera();
      const rawMsg = String(err?.message || err || '');
      let friendly = 'Unable to access camera. Check permissions or use manual input.';
      if (/Permission|NotAllowedError|denied/i.test(rawMsg)) {
        friendly =
          'Camera permission denied. Please allow camera access in browser settings or paste the QR payload manually.';
      } else if (/NotFoundError|no camera|Requested device not found/i.test(rawMsg)) {
        friendly = 'No camera device detected on this device. Use manual verification instead.';
      }
      if (isMountedRef.current) {
        setCameraError(friendly);
      }
      onToast(friendly, 'error');
    }
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    handleDecodedPayload(manualInput);
  };

  const handleMarkRedeemed = () => {
    const targetCode = verificationResult?.coupon?.code;
    if (!targetCode) return;
    const res = onRedeem(targetCode);
    if (res.ok) {
      const bal = res.coupon.balanceDue ?? 50;
      setVerificationResult({
        ok: false,
        kind: 'already_redeemed',
        justRedeemed: true,
        coupon: res.coupon,
        message: `Coupon ${res.coupon.code} redeemed! Collected ₹${bal} pickup balance.`,
      });
      setManualInput('');
    }
  };

  const resultCoupon = verificationResult?.coupon;
  const resultClass = !verificationResult
    ? ''
    : verificationResult.ok || verificationResult.justRedeemed
      ? 'valid'
      : verificationResult.kind === 'already_redeemed' ||
          verificationResult.kind === 'duplicate_phone_redeemed' ||
          verificationResult.kind === 'duplicate_utr'
        ? 'warn'
        : 'error';

  return (
    <section className="scanner-verify-grid" aria-label="QR Scanner and Manual Verification">
      {/* Live Camera QR Scanner */}
      <div className="glass-card panel-card">
        <div className="panel-card-head">
          <h2>
            <Camera size={19} style={{ color: 'var(--golden-amber)' }} />
            <span>Counter QR Scanner</span>
          </h2>
          {scannerActive ? (
            <button type="button" className="btn btn-danger btn-sm" onClick={stopCamera}>
              <CameraOff size={15} />
              <span>Stop Camera</span>
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={startCamera}
              disabled={startingCamera}
            >
              <ScanLine size={15} />
              <span>{startingCamera ? 'Starting...' : 'Start Scanner'}</span>
            </button>
          )}
        </div>

        <div className="qr-reader-box">
          <div id={SCANNER_REGION_ID} style={{ width: '100%' }} />
          {!scannerActive && !startingCamera && (
            <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-secondary)' }}>
              <Camera size={34} style={{ margin: '0 auto 10px', color: 'var(--golden-amber)' }} />
              <div style={{ fontWeight: 600, marginBottom: 4 }}>
                Ready to scan customer QR tickets
              </div>
              <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                Tap &ldquo;Start Scanner&rdquo; to open your camera and verify offline checksums
                instantly.
              </div>
            </div>
          )}
        </div>

        {cameraError && (
          <div
            role="alert"
            style={{
              marginTop: 12,
              padding: '10px 13px',
              borderRadius: 12,
              background: 'var(--danger-bg)',
              border: '1px solid rgba(239, 68, 68, 0.35)',
              color: '#fca5a5',
              fontSize: '0.85rem',
              display: 'flex',
              alignItems: 'flex-start',
              gap: 8,
            }}
          >
            <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{cameraError}</span>
          </div>
        )}
      </div>

      {/* Manual Verification & Live Result */}
      <div className="glass-card panel-card">
        <div className="panel-card-head">
          <h2>
            <KeyRound size={19} style={{ color: 'var(--golden-amber)' }} />
            <span>Manual Code / Payload Check</span>
          </h2>
        </div>

        <p style={{ margin: '0 0 14px', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Paste a full QR payload (<code className="mono">FV70|CODE|...</code>) for cross-device
          offline verification, or enter a local coupon code (<code className="mono">FV-XXXXXX</code>
          ).
        </p>

        <form onSubmit={handleManualSubmit} style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <input
            type="text"
            className="input no-icon mono"
            style={{ flex: 1, minWidth: 200 }}
            placeholder="FV-8K2M9A or FV70|FV-8K2M9A|..."
            value={manualInput}
            onChange={(e) => setManualInput(e.target.value)}
            aria-label="Coupon code or QR payload"
          />
          <button type="submit" className="btn btn-primary">
            <ShieldCheck size={17} />
            <span>Verify</span>
          </button>
        </form>

        {verificationResult && (
          <div className={`verification-result ${resultClass}`} role="status">
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: resultCoupon ? 12 : 0 }}>
              {verificationResult.ok || verificationResult.justRedeemed ? (
                <CheckCircle2 size={20} style={{ color: '#10b981', flexShrink: 0, marginTop: 2 }} />
              ) : verificationResult.kind === 'already_redeemed' ||
                verificationResult.kind === 'duplicate_phone_redeemed' ||
                verificationResult.kind === 'duplicate_utr' ? (
                <AlertTriangle size={20} style={{ color: '#f59e0b', flexShrink: 0, marginTop: 2 }} />
              ) : (
                <ShieldAlert size={20} style={{ color: '#ef4444', flexShrink: 0, marginTop: 2 }} />
              )}
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.96rem' }}>
                  {verificationResult.message}
                </div>
                {verificationResult.autoRegistered && (
                  <div style={{ fontSize: '0.8rem', color: '#6ee7b7', marginTop: 2 }}>
                    Cross-device checksum verified &amp; auto-added to your local ledger.
                  </div>
                )}
              </div>
            </div>

            {resultCoupon && (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, 1fr)',
                  gap: 10,
                  padding: 12,
                  borderRadius: 12,
                  background: 'rgba(0, 0, 0, 0.25)',
                  marginBottom: verificationResult.ok ? 12 : 0,
                  fontSize: '0.86rem',
                }}
              >
                <div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.72rem' }}>CODE</div>
                  <div className="mono" style={{ fontWeight: 700, color: 'var(--golden-amber)' }}>
                    {resultCoupon.code}
                  </div>
                </div>
                <div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.72rem' }}>VISIT DAY</div>
                  <div style={{ fontWeight: 700 }}>{resultCoupon.day}</div>
                </div>
                <div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.72rem' }}>CUSTOMER</div>
                  <div style={{ fontWeight: 600 }}>{resultCoupon.name}</div>
                </div>
                <div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.72rem' }}>MOBILE</div>
                  <div className="mono">{resultCoupon.phone}</div>
                </div>
                <div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.72rem' }}>
                    ₹{resultCoupon.advancePaid ?? 20} UPI UTR
                  </div>
                  <div className="mono" style={{ color: '#6ee7b7', fontWeight: 600 }}>
                    {resultCoupon.utr || 'N/A'}
                  </div>
                </div>
                <div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.72rem' }}>
                    PICKUP BALANCE
                  </div>
                  <div style={{ fontWeight: 800, color: 'var(--golden-amber)' }}>
                    ₹{resultCoupon.balanceDue ?? 50} DUE
                  </div>
                </div>
                {resultCoupon.redeemedAt && (
                  <div style={{ gridColumn: '1 / -1', color: '#fcd34d', fontSize: '0.8rem' }}>
                    Redeemed at: {new Date(resultCoupon.redeemedAt).toLocaleString()}
                  </div>
                )}
              </div>
            )}

            {verificationResult.ok && resultCoupon && (
              <button
                type="button"
                className="btn btn-success btn-full"
                onClick={handleMarkRedeemed}
              >
                <CheckCircle2 size={18} />
                <span>
                  Mark as Redeemed (Collect ₹{resultCoupon.balanceDue ?? 50} Balance)
                </span>
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
