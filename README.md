# FoodVibe — 3-Day Grand Opening ₹70 Combo SPA

100% frontend, zero-backend single-page web application for **FoodVibe**'s 3-Day Grand Opening Offer (**Egg Rice + Chicken Kabab Combo for ₹70**).

## Key Features
- **Public Customer Panel**:
  - Hero banner with custom food showcase and live 3-day opening countdown timer.
  - 3-step guide and duplicate-protected coupon claim form (`localStorage`).
  - Checksum-signed QR payload (`FV70|CODE|NAME|PHONE|DAY|CHECKSUM`) using pure-JS SHA-256.
  - Perforated digital VIP voucher with one-click **Download Ticket as PNG** (native HTML5 Canvas).
- **Authenticated Admin Panel** (default password: `PrashuGaggu2026`, stored in `sessionStorage`):
  - Live KPI cards (Total Coupons, Pending, Redeemed, Offer Revenue).
  - Live camera QR scanner (`html5-qrcode`) and manual code/payload verifier.
  - Cross-device offline verification: valid checksums auto-register into the admin's `localStorage` ledger with duplicate redemption protection.
  - Searchable, filterable responsive Coupon Ledger (desktop table + mobile cards) with View QR modal, Mark Redeemed, Delete, Export CSV, and Reset Data.

## Development
```bash
npm install
npm run dev
```

## Build & Tests
```bash
npm test
npm run build
```

## Deployment
- **Netlify**: Connect repo (`npm run build`, publish directory `dist`) or drag-and-drop `dist/` after `npm run build` (`netlify.toml` included).
- **GitHub Pages**: Push to `main` with GitHub Pages set to **GitHub Actions** (`.github/workflows/deploy.yml` included).
