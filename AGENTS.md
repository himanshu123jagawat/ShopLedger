# ShopLedger Agent Guide

## Stack
- Node.js CommonJS application using Express 4 and body-parser 1.
- `server.js` serves `public/`, mounts API routers at `/api`, and serves HTML invoices.
- Application records are persisted in `data/db.json` through synchronous filesystem calls in `lib/store.js`.

## Module map
- `routes/customers.js` — lists customers and settlements; posts Khata settlements.
- `routes/orders.js` — lists, fetches, creates, and cancels orders.
- `routes/products.js` — lists/filter products and lists active coupons.
- `routes/reports.js` — dashboard, GST reconciliation, pricing preview, and admin export endpoints.
- `lib/coupons.js` — normalizes, validates, calculates, and lists coupons from config.
- `lib/dates.js` — current date, date key normalization, and fiscal year helpers.
- `lib/inventory.js` — product lookup, sellable stock, stock checks, reserve/release, and summary.
- `lib/invoice.js` — computes invoice figures and renders printable HTML.
- `lib/ledger.js` — customer lookup/listing, Khata order charges/reversals, and settlements.
- `lib/orders.js` — adds, retrieves, cancels, and filters orders.
- `lib/pricing.js` — calculates subtotal, coupon discount, per-line tax, and order totals.
- `lib/reports.js` — computes dashboard summary and compares invoice figures with saved order figures.
- `lib/store.js` — reads/writes the JSON database and appends audit entries.
- `lib/tax.js` — resolves GST rates from `gstRate` or configured HSN slabs and splits CGST/SGST.

## Commands
- Start the app: `node server.js`
- Run tests: `node --test`

## Rules
1. Write characterization tests before changing behaviour.
2. Change only the module(s) the ticket is about.
3. Tests never read or write `data/db.json`; they use in-memory data.
4. Add no dependencies.
5. Make the smallest fix that works.

## Current ticket
Invoice total and GST breakdown do not match what the customer was billed.
Allowed files: `lib/invoice.js` (`lib/tax.js` only if truly needed).
