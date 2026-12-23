// Business logic for the prototype. Pure functions over State so the same
// rules can move into the MVP backend with little change.
import type { Booking, BookingStatus, Hotel, LedgerEntry, PaymentType, PeakPeriod, PointLot, State } from "./types";

// ---------- dates (all ISO yyyy-mm-dd, IST calendar days) ----------
export const addDays = (iso: string, n: number) => {
  const d = new Date(iso + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
export const diffDays = (a: string, b: string) =>
  Math.round((Date.parse(b + "T00:00:00Z") - Date.parse(a + "T00:00:00Z")) / 864e5);
export const nightsBetween = (checkIn: string, checkOut: string) => {
  const out: string[] = [];
  for (let d = checkIn; d < checkOut; d = addDays(d, 1)) out.push(d);
  return out;
};
const MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_HI = ["जन", "फ़र", "मार्च", "अप्रै", "मई", "जून", "जुला", "अग", "सितं", "अक्टू", "नवं", "दिसं"];
export const fmtDate = (iso: string, lang: "en" | "hi" = "en") => {
  const m = Number(iso.slice(5, 7)) - 1;
  const months = lang === "hi" ? MONTHS_HI : MONTHS_EN;
  return `${Number(iso.slice(8, 10))} ${months.at(m)} ${iso.slice(0, 4)}`;
};
export const inr = (n: number) => (n < 0 ? "−₹" : "₹") + Math.abs(n).toLocaleString("en-IN");
export const pts = (n: number) => n.toLocaleString("en-IN");

// ---------- rules ----------
export const rule = (s: State, key: string) => s.rules.find((r) => r.key === key)?.value ?? 0;
export const ruleStatus = (s: State, key: string) => s.rules.find((r) => r.key === key)?.status ?? "pending";

export const ruleOn = (s: State, key: string) => rule(s, key) === 1;

// ---------- peak dates ----------
export function peakOn(s: State, cityId: string, date: string): PeakPeriod | undefined {
  if (!ruleOn(s, "peak_enabled")) return undefined;
  return s.peaks.find((p) => (p.cityId === "all" || p.cityId === cityId) && p.from <= date && date <= p.to);
}
// Peak periods that touch a stay, for showing a note on search and booking screens.
export function peaksInStay(s: State, cityId: string, checkIn: string, checkOut: string) {
  const found = new Map<string, PeakPeriod>();
  for (const d of nightsBetween(checkIn, checkOut)) {
    const p = peakOn(s, cityId, d);
    if (p) found.set(p.id, p);
  }
  return [...found.values()];
}
const roundTo50 = (n: number) => Math.round(n / 50) * 50;

// Points and cash for a stay. Pass the city and check-in date to apply peak-date pricing.
export function priceStay(s: State, nights: number, guests: number, includedGuests: number, at?: { cityId: string; checkIn: string }) {
  const perNight = nights >= 2 ? rule(s, "consecutive_points") : rule(s, "single_night_points");
  const peakPerNight = roundTo50((perNight * rule(s, "peak_points_pct")) / 100);
  const peakNights = at ? nightsBetween(at.checkIn, addDays(at.checkIn, nights)).filter((d) => peakOn(s, at.cityId, d)).length : 0;
  const extraGuests = Math.max(0, guests - includedGuests);
  return {
    perNight,
    peakPerNight,
    peakNights,
    points: perNight * (nights - peakNights) + peakPerNight * peakNights,
    cash: extraGuests * rule(s, "third_guest_charge") * nights,
    extraGuests,
  };
}

// ---------- ids / clock ----------
export const nextId = (s: State, prefix: string) => {
  s.seq += 1;
  return `${prefix}-${String(s.seq).padStart(5, "0")}`;
};
// Prototype clock: simulated date plus the real time of day.
export const nowTs = (s: State) => `${s.today}T${new Date().toTimeString().slice(0, 8)}`;

const log = (s: State, actor: string, action: string) => {
  s.audit.unshift({ ts: nowTs(s), actor, action });
};

const ledger = (s: State, e: Omit<LedgerEntry, "id" | "ts">) => {
  s.ledger.unshift({ id: nextId(s, "LED"), ts: nowTs(s), ...e });
};

// ---------- wallet ----------
export const liveLots = (s: State) => s.lots.filter((l) => l.expires >= s.today);
// Launch-pass points work only in the launch city and not on peak dates.
export const LAUNCH_CITY = "varanasi";
type Where = { cityId: string; peak: boolean };
const lotFits = (l: PointLot, at?: Where) => l.source !== "launch" || !at || (at.cityId === LAUNCH_CITY && !at.peak);
export const available = (s: State, at?: Where) => liveLots(s).filter((l) => lotFits(l, at)).reduce((a, l) => a + l.remaining, 0);
export const heldPoints = (s: State) =>
  s.bookings
    .filter((b) => b.memberId === "me" && b.status === "pending")
    .reduce((a, b) => a + b.points, 0);
export const expiringSoon = (s: State, days = 30) =>
  liveLots(s)
    .filter((l) => diffDays(s.today, l.expires) <= days)
    .reduce((a, l) => a + l.remaining, 0);
export const usedPoints = (s: State) =>
  s.ledger.filter((e) => e.type === "debit").reduce((a, e) => a + Math.abs(e.points), 0);
export const expiredPoints = (s: State) =>
  s.ledger.filter((e) => e.type === "expire").reduce((a, e) => a + Math.abs(e.points), 0);
// How many single nights the available balance buys at today's rate.
export const nightsLeft = (s: State) => Math.floor(available(s) / Math.max(1, rule(s, "single_night_points")));

function creditLot(s: State, source: PointLot["source"], points: number, expires: string, ref: string, actor: string) {
  const lot: PointLot = { id: nextId(s, "LOT"), source, points, remaining: points, expires, createdAt: s.today };
  s.lots.push(lot);
  ledger(s, { type: "credit", points, ref, lotId: lot.id, note: `${source} credit, expires ${expires}`, actor });
  return lot;
}

// Hold points earliest-expiry-first (Decision 5 pending; this is the expected default).
function holdPoints(s: State, amount: number, ref: string, at: Where) {
  const lots = liveLots(s).filter((l) => l.remaining > 0 && lotFits(l, at)).sort((a, b) => a.expires.localeCompare(b.expires));
  const holds: Booking["holds"] = [];
  let left = amount;
  for (const lot of lots) {
    if (left <= 0) break;
    const take = Math.min(lot.remaining, left);
    lot.remaining -= take;
    left -= take;
    holds.push({ lotId: lot.id, points: take });
    ledger(s, { type: "hold", points: -take, ref, lotId: lot.id, note: "Held for pending booking", actor: "System" });
  }
  return holds;
}

function releaseHolds(s: State, b: Booking, note: string, actor: string) {
  for (const h of b.holds) {
    const lot = s.lots.find((l) => l.id === h.lotId);
    if (lot) lot.remaining += h.points;
    ledger(s, { type: "release", points: h.points, ref: b.id, lotId: h.lotId, note, actor });
  }
  b.holds = [];
}

function convertHoldsToDebit(s: State, b: Booking, actor: string) {
  for (const h of b.holds) {
    // Balance already moved at hold time; this entry records the final use.
    ledger(s, { type: "debit", points: -h.points, ref: b.id, lotId: h.lotId, note: "Held points deducted on hotel confirmation", actor });
  }
}

// Expire lots whose date has passed. Runs whenever the simulated date moves.
export function runExpiry(s: State) {
  for (const lot of s.lots) {
    if (lot.expires < s.today && lot.remaining > 0) {
      ledger(s, { type: "expire", points: -lot.remaining, ref: lot.id, lotId: lot.id, note: `${lot.source} points expired on ${lot.expires}`, actor: "System" });
      lot.remaining = 0;
    }
  }
  if (s.member.membership && s.member.membership.end < s.today) s.member.membership.status = "expired";
}

// ---------- payments & membership ----------
export function gstOn(s: State, amount: number) {
  return Math.round((amount * rule(s, "gst_pct")) / 100);
}

export type Product = Extract<PaymentType, "launch" | "membership" | "starter" | "topup" | "renewal">;
type Method = "UPI" | "Card" | "Net banking" | "Offline";

export const productPrice = (s: State, p: Product) => rule(s, `${p}_price`);
export const productPoints = (s: State, p: Product) => rule(s, `${p}_points`);

// The membership end date a purchase would produce, for showing before payment.
export function termAfter(s: State, p: Product) {
  const m = s.member.membership;
  const days = rule(s, p === "launch" ? "launch_days" : "membership_days");
  if (p === "topup") return m?.end ?? s.today;
  if (p === "renewal" && m && m.status === "active" && ruleOn(s, "early_renew_from_expiry")) return addDays(m.end, days);
  return addDays(s.today, days - 1);
}

// Points that renewing now would carry forward, and until when.
export function carryPreview(s: State) {
  const m = s.member.membership;
  if (!m || m.status !== "active") return { points: 0, until: s.today };
  const cap = rule(s, "renew_carry_cap");
  const until = addDays(m.end, rule(s, "renew_carry_days"));
  const open = liveLots(s).filter((l) => l.remaining > 0 && l.expires <= m.end && l.source !== "carry").reduce((a, l) => a + l.remaining, 0);
  return { points: Math.min(cap, open), until };
}

// Launch passes still on sale: a real count of what has been sold.
export const launchLeft = (s: State) =>
  ruleOn(s, "launch_enabled") ? Math.max(0, rule(s, "launch_seats") - s.payments.filter((p) => p.type === "launch" && p.status === "success").length) : 0;

export function purchase(s: State, type: Product, method: Method, friend?: { phone: string; name: string; code: string }) {
  if (type === "launch" && launchLeft(s) < 1) throw new Error("launchFull");
  if (["launch", "membership", "starter"].includes(type) && s.member.membership) throw new Error("alreadyMember");
  if (type === "starter" && !ruleOn(s, "starter_enabled")) throw new Error("Yatra plan is switched off");
  const m = s.member.membership;
  const active = m?.status === "active";
  if (type === "topup") {
    if (!active) throw new Error("Top-up needs an active membership");
    if (m!.plan === "launch") throw new Error("topupLaunch");
    if (diffDays(s.today, m!.end) < rule(s, "topup_cutoff_days")) throw new Error("topupClosed");
  }
  const price = productPrice(s, type);
  const gst = gstOn(s, price);
  const payId = nextId(s, "PAY");
  s.payments.unshift({
    id: payId, ts: nowTs(s), type, amount: price, gst, total: price + gst, method, status: "success",
    invoiceNo: `MOS/26-27/${String(s.payments.length + 1).padStart(4, "0")}`, memberName: s.member.name,
  });
  const actor = method === "Offline" ? "Admin (offline payment)" : "Payment gateway";
  if (type === "topup") {
    creditLot(s, "topup", productPoints(s, "topup"), m!.end, payId, actor);
  } else {
    const end = termAfter(s, type);
    if (type === "renewal" && active) {
      // Decision 6 (pending): carry unused points forward, up to a cap, for a set time after the old expiry.
      const carry = carryPreview(s);
      let left = carry.points;
      for (const lot of liveLots(s).filter((l) => l.remaining > 0 && l.expires <= m!.end && l.source !== "carry").sort((a, b) => a.expires.localeCompare(b.expires))) {
        if (left <= 0) break;
        const take = Math.min(lot.remaining, left);
        lot.remaining -= take;
        left -= take;
        ledger(s, { type: "carry", points: -take, ref: payId, lotId: lot.id, note: `Moved to carried-forward points`, actor: "System" });
      }
      if (carry.points > 0) {
        const lot: PointLot = { id: nextId(s, "LOT"), source: "carry", points: carry.points, remaining: carry.points, expires: carry.until, createdAt: s.today };
        s.lots.push(lot);
        ledger(s, { type: "carry", points: carry.points, ref: payId, lotId: lot.id, note: `Carried forward on renewal, valid to ${carry.until}`, actor: "System" });
      }
    }
    const start = type === "renewal" && active ? m!.start : s.today;
    s.member.membership = { start, end, status: "active", plan: type === "starter" || type === "launch" ? type : "annual" };
    creditLot(s, type, productPoints(s, type), end, payId, actor);
    const gift = rule(s, "renew_gift_points");
    if (type === "renewal" && gift > 0) creditLot(s, "gift", gift, end, payId, "MOS");
    if (type === "membership" && friend && ruleOn(s, "ref_enabled") && friend.phone !== s.accountId) {
      s.referrals.unshift({
        id: nextId(s, "REF"), code: friend.code, by: friend.phone, byName: friend.name, friend: s.accountId, friendName: s.member.name,
        payId, joined: s.today, due: addDays(s.today, rule(s, "cooling_off_days")), status: "waiting",
      });
    }
  }
  log(s, s.member.name, `Paid ${inr(price + gst)} for ${type} (${method})`);
  return payId;
}

// Decision 18 (pending): full refund within the cooling-off window if no points from that purchase were used.
export function coolingOff(s: State) {
  const m = s.member.membership;
  const pay = s.payments.find((p) => p.memberName === s.member.name && ["launch", "membership", "starter"].includes(p.type) && p.status === "success");
  if (!m || m.status !== "active" || !pay) return { ok: false as const, why: "none" };
  const daysSince = diffDays(pay.ts.slice(0, 10), s.today);
  const lot = s.lots.find((l) => s.ledger.some((e) => e.type === "credit" && e.ref === pay.id && e.lotId === l.id));
  const later = s.payments.some((p) => p.memberName === s.member.name && p.ts > pay.ts && ["topup", "renewal"].includes(p.type));
  const left = rule(s, "cooling_off_days") - daysSince;
  if (left <= 0) return { ok: false as const, why: "window", pay, lot };
  if (!lot || lot.remaining !== lot.points || heldPoints(s) > 0 || later) return { ok: false as const, why: "used", pay, lot, left };
  return { ok: true as const, pay, lot, left };
}

export function cancelMembership(s: State) {
  const c = coolingOff(s);
  if (!c.ok) throw new Error("coolingOffClosed");
  c.pay.status = "refunded";
  for (const r of s.referrals) if (r.payId === c.pay.id && r.status === "waiting") r.status = "cancelled";
  s.payments.unshift({
    id: nextId(s, "PAY"), ts: nowTs(s), type: "refund", amount: -c.pay.amount, gst: -c.pay.gst, total: -c.pay.total, method: c.pay.method,
    status: "success", invoiceNo: `CN/26-27/${String(s.payments.length + 1).padStart(4, "0")}`, ref: c.pay.id, memberName: s.member.name,
  });
  ledger(s, { type: "adjust", points: -c.lot.remaining, ref: c.pay.id, lotId: c.lot.id, note: "Membership cancelled in the refund window, fee refunded", actor: s.member.name });
  c.lot.remaining = 0;
  s.member.membership = null;
  log(s, s.member.name, `Cancelled membership within ${rule(s, "cooling_off_days")} days, refunded ${inr(c.pay.total)}`);
}

// ---------- refer a friend ----------
// ANITA0002: first name plus the last four digits of the phone number.
export const refCodeFor = (name: string, phone: string) =>
  `${(name.split(" ")[0].toUpperCase().match(/[A-Z]/g) ?? ["M", "O", "S"]).join("").slice(0, 10)}${phone.replace(/\D/g, "").slice(-4)}`;
export const myReferrals = (s: State) => s.referrals.filter((r) => r.by === s.accountId);

// Adds the free nights once the friend's refund window has closed. A wallet that
// is not loaded in this browser yet is settled the next time that member signs in.
export function runReferrals(s: State) {
  for (const r of s.referrals) {
    if (r.status !== "waiting" || s.today < r.due) continue;
    const give = (phone: string) => {
      let ok = false;
      withWallet(s, phone, () => {
        const m = s.member.membership;
        if (m?.status !== "active" || m.end < s.today) return;
        const until = addDays(s.today, rule(s, "ref_days") - 1);
        creditLot(s, "referral", rule(s, "ref_points"), until < m.end ? until : m.end, r.id, "MOS");
        ok = true;
      });
      return ok;
    };
    const loaded = (phone: string) => phone === s.accountId || !!s.parked[phone];
    if (!r.gaveFriend && loaded(r.friend)) r.gaveFriend = give(r.friend) ? "given" : "inactive";
    if (!r.gaveOwner && loaded(r.by)) {
      const year = s.referrals.filter((x) => x.by === r.by && x.gaveOwner === "given" && diffDays(x.due, r.due) < 365).length;
      r.gaveOwner = year >= rule(s, "ref_cap") ? "capped" : give(r.by) ? "given" : "inactive";
    }
    if (r.gaveFriend && r.gaveOwner) r.status = "done";
  }
}

// ---------- availability ----------
const ACTIVE: BookingStatus[] = ["pending", "confirmed", "checked_in"];
export function roomsLeft(s: State, hotelId: string, roomId: string, date: string) {
  if (s.blackouts[`${hotelId}|${date}`]) return 0;
  const hotel = s.hotels.find((h) => h.id === hotelId)!;
  const room = hotel.rooms.find((r) => r.id === roomId)!;
  const base = s.availabilityOverrides[`${hotelId}|${roomId}|${date}`] ?? room.allotment;
  const taken = s.bookings.filter(
    (b) => b.hotelId === hotelId && b.roomTypeId === roomId && ACTIVE.includes(b.status) && b.checkIn <= date && date < b.checkOut,
  ).length;
  return Math.max(0, base - taken);
}
export function rangeLeft(s: State, hotelId: string, roomId: string, checkIn: string, checkOut: string) {
  return Math.min(...nightsBetween(checkIn, checkOut).map((d) => roomsLeft(s, hotelId, roomId, d)));
}
export function hotelAvailable(s: State, h: Hotel, checkIn: string, checkOut: string, guests: number) {
  return h.rooms.some((r) => r.maxGuests + (r.allowsExtraGuest ? 1 : 0) >= guests && rangeLeft(s, h.id, r.id, checkIn, checkOut) > 0);
}

// ---------- booking eligibility ----------
export function eligibility(s: State, checkIn: string, checkOut: string, pointsNeeded: number, cityId?: string) {
  const issues: { code: string; pendingRule?: boolean }[] = [];
  if (!s.member.membership || s.member.membership.status !== "active") issues.push({ code: "notMember" });
  else if (checkOut > addDays(s.member.membership.end, 1)) issues.push({ code: "beyondMembership" });
  if (checkIn < s.today) issues.push({ code: "pastDate" });
  if (available(s) < pointsNeeded) issues.push({ code: "notEnoughPoints" });
  else if (cityId && available(s, { cityId, peak: peaksInStay(s, cityId, checkIn, checkOut).length > 0 }) < pointsNeeded) issues.push({ code: "launchOnly" });
  const upcoming = s.bookings.filter((b) => b.memberId === "me" && ["pending", "confirmed"].includes(b.status) && b.checkIn >= s.today).length;
  if (upcoming >= rule(s, "max_active_bookings")) issues.push({ code: "tooManyBookings", pendingRule: ruleStatus(s, "max_active_bookings") === "pending" });
  const nights = diffDays(checkIn, checkOut);
  if (nights === 1 && rule(s, "gap_nights") > 0) {
    const gap = rule(s, "gap_nights");
    const mine = s.bookings.filter((b) => b.memberId === "me" && ACTIVE.concat("completed").includes(b.status));
    const clash = mine.some((b) => {
      const after = diffDays(b.checkOut, checkIn); // nights between previous checkout and new check-in
      const before = diffDays(checkOut, b.checkIn);
      return (after >= 0 && after < gap) || (before >= 0 && before < gap) || (b.checkIn < checkOut && checkIn < b.checkOut);
    });
    if (clash) issues.push({ code: "alternateDay", pendingRule: ruleStatus(s, "gap_nights") === "pending" });
  }
  return issues;
}

export const instantFor = (s: State, h: Hotel) => h.confirmMode === "instant" && ruleOn(s, "instant_confirm");

export function createBooking(
  s: State,
  p: { hotelId: string; roomTypeId: string; checkIn: string; checkOut: string; guests: number; guestName: string; idConsent: boolean },
) {
  const hotel = s.hotels.find((h) => h.id === p.hotelId)!;
  const room = hotel.rooms.find((r) => r.id === p.roomTypeId)!;
  const nights = diffDays(p.checkIn, p.checkOut);
  const price = priceStay(s, nights, p.guests, room.maxGuests, { cityId: hotel.cityId, checkIn: p.checkIn });
  // Recheck availability right before holding points (Section 9).
  if (rangeLeft(s, p.hotelId, p.roomTypeId, p.checkIn, p.checkOut) < 1) throw new Error("soldOut");
  const blocking = eligibility(s, p.checkIn, p.checkOut, price.points, hotel.cityId).filter((i) => !i.pendingRule);
  if (blocking.length) throw new Error(blocking[0].code);
  const id = nextId(s, "MOS");
  const b: Booking = {
    id, memberId: "me", memberName: s.member.name, hotelId: p.hotelId, roomTypeId: p.roomTypeId, checkIn: p.checkIn,
    checkOut: p.checkOut, nights, guests: p.guests, guestName: p.guestName, points: price.points, cashCharge: price.cash,
    holds: [], status: "pending", createdAt: nowTs(s), escalated: false, idConsent: p.idConsent,
    history: [{ ts: nowTs(s), status: "pending", actor: s.member.name, note: "Booking requested, points held" }],
    ruleVersion: s.ruleVersion,
    peakNights: price.peakNights,
  };
  b.holds = holdPoints(s, price.points, id, { cityId: hotel.cityId, peak: price.peakNights > 0 });
  if (price.cash > 0) {
    s.payments.unshift({
      id: nextId(s, "PAY"), ts: nowTs(s), type: "booking_cash", amount: price.cash, gst: 0, total: price.cash, method: "UPI",
      status: "success", invoiceNo: `MOS/26-27/${String(s.payments.length + 1).padStart(4, "0")}`, ref: id, memberName: s.member.name,
    });
  }
  s.bookings.unshift(b);
  log(s, s.member.name, `Requested booking ${id} at ${hotel.name.en}`);
  // Decision 12 (pending): rooms inside a guaranteed allotment confirm at once.
  if (instantFor(s, hotel)) setBookingStatus(s, id, "confirmed", "MOS (guaranteed room)", "Confirmed instantly from the hotel's committed rooms");
  return id;
}

function refundCash(s: State, b: Booking, actor: string) {
  if (b.cashCharge <= 0) return;
  const pay = s.payments.find((p) => p.ref === b.id && p.type === "booking_cash" && p.status === "success");
  if (pay) pay.status = "refunded";
  s.payments.unshift({
    id: nextId(s, "PAY"), ts: nowTs(s), type: "refund", amount: -b.cashCharge, gst: 0, total: -b.cashCharge, method: "UPI",
    status: "success", invoiceNo: `CN/26-27/${String(s.payments.length + 1).padStart(4, "0")}`, ref: b.id, memberName: b.memberName,
  });
  log(s, actor, `Refunded ${inr(b.cashCharge)} for ${b.id}`);
}

// What a member cancellation would do right now (Decision 16, pending).
export function cancelTerms(s: State, b: Booking) {
  const free = b.status === "pending" || diffDays(s.today, b.checkIn) >= rule(s, "free_cancel_days");
  const forfeitPct = free ? 0 : rule(s, "late_cancel_forfeit_pct");
  const forfeit = Math.round((b.points * forfeitPct) / 100);
  return { free, forfeitPct, forfeit, restore: b.points - forfeit, freeUntil: addDays(b.checkIn, -rule(s, "free_cancel_days")) };
}

// Give back `amount` points from a booking's holds, newest-expiry lots last.
function restorePart(s: State, b: Booking, amount: number, note: string, actor: string) {
  let left = amount;
  for (const h of b.holds) {
    if (left <= 0) break;
    const take = Math.min(h.points, left);
    const lot = s.lots.find((l) => l.id === h.lotId);
    if (lot) lot.remaining += take;
    left -= take;
    ledger(s, { type: "release", points: take, ref: b.id, lotId: h.lotId, note, actor });
  }
  b.holds = [];
}

// Runs a change against the wallet of the member who owns the booking, even
// when a different member is the one currently loaded.
function withWallet(s: State, phone: string, fn: () => void) {
  const p = phone !== s.accountId && s.parked?.[phone];
  if (!p) return fn();
  const mine = { member: s.member, lots: s.lots, ledger: s.ledger };
  Object.assign(s, { member: p.member, lots: p.lots, ledger: p.ledger });
  try {
    fn();
  } finally {
    Object.assign(p, { member: s.member, lots: s.lots, ledger: s.ledger });
    Object.assign(s, mine);
  }
}
function asOwner(s: State, b: Booking, fn: () => void) {
  const key = b.memberId.startsWith("acc-") ? b.memberId.slice(4) : "";
  if (!key || !s.parked?.[key]) return fn();
  b.memberId = "me";
  try {
    withWallet(s, key, fn);
  } finally {
    b.memberId = `acc-${key}`;
  }
}

export function setBookingStatus(s: State, id: string, to: BookingStatus, actor: string, note?: string) {
  const owned = s.bookings.find((x) => x.id === id);
  if (owned) asOwner(s, owned, () => applyStatus(s, id, to, actor, note));
}

function applyStatus(s: State, id: string, to: BookingStatus, actor: string, note?: string) {
  const b = s.bookings.find((x) => x.id === id);
  if (!b) return;
  const from = b.status;
  if (to === "confirmed" && from === "pending") convertHoldsToDebit(s, b, actor);
  if (["rejected", "auto_cancelled"].includes(to) && from === "pending") {
    releaseHolds(s, b, to === "rejected" ? "Hotel rejected, points released" : "Not confirmed in time, points released", actor);
    refundCash(s, b, actor);
  }
  if (to === "cancelled") {
    const t = cancelTerms(s, b);
    if (from === "pending") releaseHolds(s, b, "Member cancelled, points released", actor);
    else restorePart(s, b, t.restore, t.free ? "Cancelled within free window, points restored" : `Late cancellation: ${t.forfeitPct}% of points kept`, actor);
    if (!t.free) {
      b.forfeited = t.forfeit;
      b.hotelSharePct = rule(s, "late_share_pct");
    }
    if (from === "pending" || t.free) refundCash(s, b, actor);
  }
  if (to === "no_show") b.hotelSharePct = rule(s, "late_share_pct");
  if (to === "hotel_failure") {
    restorePart(s, b, b.points, "Hotel failure, points restored", actor);
    refundCash(s, b, actor);
    b.penalty = rule(s, "hotel_failure_penalty");
    const bonus = rule(s, "hotel_failure_bonus");
    if (bonus > 0 && b.memberId === "me") {
      const end = s.member.membership?.end ?? addDays(s.today, 90);
      creditLot(s, "goodwill", bonus, end, b.id, actor);
    }
    const h = s.hotels.find((x) => x.id === b.hotelId);
    if (h) h.failures = (h.failures ?? 0) + 1;
  }
  b.status = to;
  b.history.push({ ts: nowTs(s), status: to, actor, note });
  log(s, actor, `${b.id}: ${from} → ${to}${note ? ` (${note})` : ""}`);
}

// Hotel failure with a move: MOS rebooks the guest elsewhere at its own cost.
// The member's points move to the new booking, so nothing is lost or charged twice.
export function rebookAfterFailure(s: State, failedId: string, hotelId: string, roomTypeId: string, actor: string) {
  const old = s.bookings.find((x) => x.id === failedId);
  if (!old) throw new Error("notFound");
  if (rangeLeft(s, hotelId, roomTypeId, old.checkIn, old.checkOut) < 1) throw new Error("soldOut");
  const hotel = s.hotels.find((h) => h.id === hotelId)!;
  const id = nextId(s, "MOS");
  const nb: Booking = {
    ...structuredClone(old), id, hotelId, roomTypeId, status: "confirmed", createdAt: nowTs(s), escalated: false, fundedBy: "mos", rebookOf: old.id,
    forfeited: undefined, hotelSharePct: undefined, penalty: undefined, rating: undefined, cashCharge: old.cashCharge,
    history: [{ ts: nowTs(s), status: "confirmed", actor, note: `Moved here by MOS after ${old.id} could not be honoured` }],
  };
  // Points stay spent: the new stay replaces the failed one.
  old.holds = [];
  old.penalty = rule(s, "hotel_failure_penalty");
  old.status = "hotel_failure";
  old.history.push({ ts: nowTs(s), status: "hotel_failure", actor, note: `Guest moved to ${hotel.name.en} (${id}) at MOS's cost` });
  const failedHotel = s.hotels.find((h) => h.id === old.hotelId);
  if (failedHotel) failedHotel.failures = (failedHotel.failures ?? 0) + 1;
  s.bookings.unshift(nb);
  log(s, actor, `${old.id}: hotel failure, guest rebooked at ${hotel.name.en} as ${id}`);
  return id;
}

export function rateStay(s: State, id: string, stars: number, text: string) {
  const b = s.bookings.find((x) => x.id === id);
  if (!b || b.status !== "completed") throw new Error("notCompleted");
  b.rating = { stars, text };
  const h = s.hotels.find((x) => x.id === b.hotelId);
  if (h) {
    h.rating = { avg: Math.round(((h.rating.avg * h.rating.count + stars) / (h.rating.count + 1)) * 10) / 10, count: h.rating.count + 1 };
  }
  log(s, s.member.name, `Rated ${b.id} ${stars}/5`);
}

export function escalate(s: State, id: string) {
  const b = s.bookings.find((x) => x.id === id);
  if (!b || b.status !== "pending") return;
  b.escalated = true;
  b.history.push({ ts: nowTs(s), status: "escalated", actor: "System", note: "Hotel did not respond by the deadline" });
  log(s, "System", `${id} escalated to MOS operations`);
}

export function adjustPoints(s: State, delta: number, reason: string, maker: string, checker: string) {
  if (delta > 0) {
    const end = s.member.membership?.end ?? addDays(s.today, 30);
    const lot: PointLot = { id: nextId(s, "LOT"), source: "adjustment", points: delta, remaining: delta, expires: end, createdAt: s.today };
    s.lots.push(lot);
    ledger(s, { type: "adjust", points: delta, ref: lot.id, lotId: lot.id, note: reason, actor: `${maker} / approved by ${checker}` });
  } else {
    let left = -delta;
    for (const lot of liveLots(s).sort((a, b) => a.expires.localeCompare(b.expires))) {
      const take = Math.min(lot.remaining, left);
      if (take <= 0) continue;
      lot.remaining -= take;
      left -= take;
      ledger(s, { type: "adjust", points: -take, ref: lot.id, lotId: lot.id, note: reason, actor: `${maker} / approved by ${checker}` });
    }
  }
  log(s, maker, `Manual adjustment ${delta > 0 ? "+" : ""}${delta} points, approved by ${checker}: ${reason}`);
}

// ---------- hotel settlement ----------
// What the hotel earns for a booking in its settlement statement.
export function payoutFor(s: State, b: Booking) {
  const hotel = s.hotels.find((h) => h.id === b.hotelId)!;
  const room = hotel.rooms.find((r) => r.id === b.roomTypeId)!;
  const extra = Math.max(0, b.guests - room.maxGuests);
  const nights = nightsBetween(b.checkIn, b.checkOut);
  const peak = nights.filter((d) => peakOn(s, hotel.cityId, d)).length;
  const fullBase = rule(s, "hotel_payout") * (nights.length - peak) + rule(s, "peak_payout") * peak;
  const fullExtra = extra * rule(s, "third_guest_payout") * nights.length;
  let pct = 100;
  let kind: "stay" | "share" | "penalty" | "none" = "stay";
  if (b.status === "no_show" || (b.status === "cancelled" && b.forfeited)) { pct = b.hotelSharePct ?? rule(s, "late_share_pct"); kind = "share"; }
  else if (b.status === "hotel_failure") { pct = 0; kind = "penalty"; }
  else if (!["completed", "checked_in", "confirmed"].includes(b.status)) { pct = 0; kind = "none"; }
  const base = Math.round((fullBase * pct) / 100);
  const extraPay = kind === "stay" ? fullExtra : 0;
  const deduction = kind === "penalty" ? b.penalty ?? 0 : 0;
  return { base, extraPay, deduction, peakNights: peak, pct, kind, total: base + extraPay - deduction };
}

// Bookings that belong in a hotel's settlement: stays, shares for late cancellations and no-shows, and failure deductions.
export const settles = (b: Booking) =>
  b.status === "completed" || b.status === "no_show" || b.status === "hotel_failure" || (b.status === "cancelled" && !!b.forfeited);

export { log as auditLog };
