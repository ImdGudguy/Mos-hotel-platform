# MOS Hotel Platform: clickable prototype

Phase 1 prototype for the MOS subscription hotel comparison and booking platform
(Varanasi, Ayodhya, Prayagraj, Lucknow), built against **Developer Requirement v1.3**.

Everything runs in the browser with sample data. There are no real payments,
bookings or hotels. The purpose is owner sign-off on screens and flows before the
MVP build starts (Section 14 and the Phase 1 gate in Section 16).

## What you can do in it

Use the bar at the top to switch between the three roles.

| Role | Screens |
| --- | --- |
| Member site (English / Hindi) | Home and search, results with live availability, hotel page, compare up to 3 hotels, membership plans, checkout with GST, points wallet with lots and ledger, booking review, booking status and voucher, cancellation |
| Hotel portal (Hindi by default) | Accept or decline booking requests, today's arrivals with check-in, check-out and no-show, rooms committed per night and blackout dates, settlement statement |
| MOS Admin | Dashboard, operations queue (overdue confirmations, confirm by phone, auto-cancel, hotel failure), rules with Pending/Approved status and preview, member ledger with manual adjustment (maker-checker) and offline payment, hotel approval, payments and reconciliation, hotel settlement, activity log |

**Demo date** (top right) moves the simulated date forward to show points expiry
and booking dates. **Reset all demo data** is in the same dialog.

### Suggested walk-through

1. Member site → Membership → buy the annual membership. Wallet shows 15,000 points.
2. Hotels → Varanasi, 3 guests, 1 night → book Ganga Darshan Residency. Points are **held**, not deducted, and the booking shows "Waiting for hotel".
3. Hotel portal → accept the request. Back on the member site the booking is Confirmed and the wallet shows the deduction.
4. Try booking the very next night: the alternate-day rule warns (it is still a Pending rule, so it warns instead of blocking).
5. MOS Admin → Operations → "Simulate deadline passed" and "Auto-cancel" on another request to see points released.
6. Demo date → +365 days → Wallet shows the points expired.

## Rules implemented

From requirement v1.3, all editable in Admin → Rules:

- Membership ₹10,000 + GST → 15,000 points, 365 days from payment.
- Top-up ₹5,000 + GST → 5,000 points, expiring at the end of the current membership year.
- Renewal ₹10,000 + GST → 15,000 points, fresh 365 days from payment.
- Every credit is a separate **lot** with its own expiry; points are spent earliest-expiry-first.
- Ledger entries are append-only: credit, hold, release, debit, expire, adjust.
- 1,000 points for a single night; 2,000 points per night for 2+ nights.
- Third guest: ₹1,000 per night cash to member, ₹500 per night to the hotel (Pending).
- Hotel payout ₹700 per room per night.
- Points held while Pending, deducted on hotel confirmation, released on rejection or auto-cancel.

Rules marked **Pending** are open decisions in Section 18 of the requirement.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static site in out/
```

`RELATIVE_ASSETS=1 npm run build && node scripts/make-preview.mjs` produces
`preview/`, a copy that can be hosted from any sub-path.

## Code map

```
app/page.tsx              route table (hash routing, in-memory when embedded)
src/lib/engine.ts         business rules: lots, holds, bookings, availability, settlement
src/lib/data.ts           sample cities, hotels and initial rule values
src/lib/seed.ts           sample members, bookings and payments
src/lib/store.tsx         state, persistence (localStorage) and translation hook
src/lib/i18n.ts           English and Hindi text for member and hotel screens
src/views/member|hotel|admin
```

`engine.ts` is written as pure functions over state, so the same logic can move
to the MVP backend (Next.js API routes + PostgreSQL) with the UI unchanged.

## Not in the prototype

Real payment gateway, SMS / WhatsApp, logins and OTP, server and database, PDF
vouchers, file uploads, multi-member data. These are MVP scope.

All hotels, people and figures are fictional sample data.

## Android app

`android/` is a Capacitor wrapper around the same static site (`out/`). GitHub Actions builds a debug-signed APK on every push to `main` that touches app code (workflow "Android APK"), and you can also run it by hand from the Actions tab. The APK is attached to the run as `MOS-Stays-apk`.

To build locally with Android Studio installed: `npm run build && npx cap sync android && cd android && ./gradlew assembleDebug`.
