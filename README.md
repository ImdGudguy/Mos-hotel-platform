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

1. Member site → Membership. Three things to show: the proposed **Yatra plan** next to the annual plan, the "about N nights" line under each, and the 7-day refund promise.
2. Buy the annual membership. Wallet shows 15,000 points and the nights they buy.
3. Hotels → Varanasi, 1 night → book **Ganga Darshan Residency**. It is an "on request" hotel, so points are **held** and the booking waits for the hotel.
4. Book **Kashi Vishram Inn** for another date. It guarantees its rooms, so the booking is **confirmed instantly**.
5. Search Varanasi for 29 Dec to 31 Dec: the New Year **peak dates** note appears and the peak night costs 150% of the points.
6. Hotel portal → accept the Ganga Darshan request. Its settlement shows stays, no-show shares and peak nights.
7. MOS Admin → **Economics**: compare the v1.3 rates (which lose money on a member who books only single nights) with the decided flat 1,500 points a night. "Show v1.3 rates in the demo" switches the whole demo back for comparison.
8. MOS Admin → Operations → "Hotel cannot host" on a confirmed stay: move the guest to another hotel at MOS's cost, or restore points with apology points.
9. Member site → Account within 7 days of joining: cancel the membership for a full refund.
10. Demo date → +365 days: unused points expire. Renew early before that, and up to 5,000 unused points carry forward for 90 days.

## Gap review (December 2026)

The review of the business model and the prototype added the rules below. On
22 Dec 2026 MOS (co-owner Naveen) adopted the recommended value for every open
decision, so they show as Approved in Admin → Rules. GST stays Pending until the
CA confirms it. Every value is still editable in Admin.

- **Unit economics:** Admin → Economics compares the stated rates, the
  recommended flat 1,500 points a night, and other options per membership, with
  a worst case and adjustable assumptions. Rules shows a margin check.
- **Peak dates:** a peak calendar (melas, festivals, New Year) with more points
  for members and a higher payout for hotels, plus a cap on hotel blackout days.
- **Instant confirmation** for hotels that guarantee their allotment; "on request"
  hotels keep the accept/decline flow.
- **Policies with numbers:** late cancellation (50% of points kept, hotel gets
  its share), no-show share, hotel-failure remedy (rebook at MOS cost or points
  back plus apology points, with a deduction from the hotel's settlement).
- **Membership:** Yatra entry plan (proposed), 7-day refund window, early renewal
  that keeps the current year, carry-forward of unused points on renewal, top-up
  closed in the last 30 days.
- **Trust:** guest ratings after each stay, hotel failure strikes, the MOS promise
  on the home page, upcoming-booking limit to stop resale.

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
src/lib/engine.ts         business rules: lots, holds, bookings, availability, peak pricing, settlement
src/lib/economics.ts      unit economics per membership (Admin → Economics)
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

## Test accounts

Every login uses the code `123456`. No SMS is sent and there is no server: each account's data lives in the visitor's own browser. They are defined in `src/lib/accounts.ts`, and listed on the sign-in page.

| Number | Who | Use it to test |
|---|---|---|
| 90000 00001 | Aman Sharma, new member | sign up, buy a plan, first booking, 7-day refund |
| 90000 00002 | Anita Joshi, active member | wallet, free and late cancellation, rating, top-up |
| 90000 00003 | Suresh Yadav, year ending | expiring points, early renewal, carry forward |
| 90000 00004 | Farida Khan, expired | blocked booking, renewal |
| 90000 00005 | Vikram Singh | waiting for a hotel, moved after a hotel failure |
| 90000 00011 | Ganga Darshan Residency | hotel portal, accept or decline |
| 90000 00012 | Kashi Vishram Inn | hotel portal, instant confirmation |
| 90000 00021 | MOS Admin | admin panel |

## Plans, launch pass and referral (draft for the lawyer)

- MOS is the seller of every stay. Members buy nights; points only count them. No cash-out, transfer or use elsewhere.
- Nothing prepaid runs past 365 days: renewal starts on the day of payment, and carry forward is replaced by one free night.
- Launch pass: 15 nights, Varanasi, 90 days, not on peak dates, 100 passes. The number left on the site is a real count.
- Referral: one level only. The friend takes the annual plan, both get one free night after the 7-day refund window, up to 5 a year, never cash.
- Test it: open `#/plans?ref=ANITA0002` as 90000 00001, join the annual plan, use Demo, +7 days, then sign in as 90000 00002.

All of these are rules in Admin, marked Pending until MOS and its lawyer approve them.
