// Business logic for the prototype. Pure functions over State so the same
// rules can move into the MVP backend with little change.
import type { Booking, BookingStatus, Hotel, LedgerEntry, PaymentType, PointLot, State } from "./types";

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

export function priceStay(s: State, nights: number, guests: number, includedGuests: number) {
  const perNight = nights >= 2 ? rule(s, "consecutive_points") : rule(s, "single_night_points");
  const extraGuests = Math.max(0, guests - includedGuests);
  return {
    perNight,
    points: perNight * nights,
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
export const available = (s: State) => liveLots(s).reduce((a, l) => a + l.remaining, 0);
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

function creditLot(s: State, source: PointLot["source"], points: number, expires: string, ref: string, actor: string) {
  const lot: PointLot = { id: nextId(s, "LOT"), source, points, remaining: points, expires, createdAt: s.today };
  s.lots.push(lot);
  ledger(s, { type: "credit", points, ref, lotId: lot.id, note: `${source} credit, expires ${expires}`, actor });
  return lot;
}

// Hold points earliest-expiry-first (Decision 5 pending; this is the expected default).
function holdPoints(s: State, amount: number, ref: string) {
  const lots = liveLots(s).filter((l) => l.remaining > 0).sort((a, b) => a.expires.localeCompare(b.expires));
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

export function purchase(s: State, type: Extract<PaymentType, "membership" | "topup" | "renewal">, method: "UPI" | "Card" | "Net banking" | "Offline") {
  const price = rule(s, `${type === "membership" ? "membership" : type}_price`);
  const gst = gstOn(s, price);
  const payId = nextId(s, "PAY");
  s.payments.unshift({
    id: payId, ts: nowTs(s), type, amount: price, gst, total: price + gst, method, status: "success",
    invoiceNo: `MOS/26-27/${String(s.payments.length + 1).padStart(4, "0")}`, memberName: s.member.name,
  });
  const actor = method === "Offline" ? "Admin (offline payment)" : "Payment gateway";
  if (type === "membership" || type === "renewal") {
    const days = rule(s, "membership_days");
    const end = addDays(s.today, days - 1);
    s.member.membership = { start: s.today, end, status: "active" };
    creditLot(s, type, rule(s, `${type}_points`), end, payId, actor);
    // Decision 6 pending: earlier lots keep their own expiry date.
  } else {
    if (!s.member.membership || s.member.membership.status !== "active") throw new Error("Top-up needs an active membership");
    creditLot(s, "topup", rule(s, "topup_points"), s.member.membership.end, payId, actor);
  }
  log(s, s.member.name, `Paid ${inr(price + gst)} for ${type} (${method})`);
  return payId;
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
export function eligibility(s: State, checkIn: string, checkOut: string, pointsNeeded: number) {
  const issues: { code: string; pendingRule?: boolean }[] = [];
  if (!s.member.membership || s.member.membership.status !== "active") issues.push({ code: "notMember" });
  else if (checkOut > addDays(s.member.membership.end, 1)) issues.push({ code: "beyondMembership" });
  if (checkIn < s.today) issues.push({ code: "pastDate" });
  if (available(s) < pointsNeeded) issues.push({ code: "notEnoughPoints" });
  const nights = diffDays(checkIn, checkOut);
  if (nights === 1) {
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

export function createBooking(
  s: State,
  p: { hotelId: string; roomTypeId: string; checkIn: string; checkOut: string; guests: number; guestName: string; idConsent: boolean },
) {
  const hotel = s.hotels.find((h) => h.id === p.hotelId)!;
  const room = hotel.rooms.find((r) => r.id === p.roomTypeId)!;
  const nights = diffDays(p.checkIn, p.checkOut);
  const price = priceStay(s, nights, p.guests, room.maxGuests);
  // Recheck availability right before holding points (Section 9).
  if (rangeLeft(s, p.hotelId, p.roomTypeId, p.checkIn, p.checkOut) < 1) throw new Error("soldOut");
  const blocking = eligibility(s, p.checkIn, p.checkOut, price.points).filter((i) => !i.pendingRule);
  if (blocking.length) throw new Error(blocking[0].code);
  const id = nextId(s, "MOS");
  const b: Booking = {
    id, memberId: "me", memberName: s.member.name, hotelId: p.hotelId, roomTypeId: p.roomTypeId, checkIn: p.checkIn,
    checkOut: p.checkOut, nights, guests: p.guests, guestName: p.guestName, points: price.points, cashCharge: price.cash,
    holds: [], status: "pending", createdAt: nowTs(s), escalated: false, idConsent: p.idConsent,
    history: [{ ts: nowTs(s), status: "pending", actor: s.member.name, note: "Booking requested, points held" }],
    ruleVersion: s.ruleVersion,
  };
  b.holds = holdPoints(s, price.points, id);
  if (price.cash > 0) {
    s.payments.unshift({
      id: nextId(s, "PAY"), ts: nowTs(s), type: "booking_cash", amount: price.cash, gst: 0, total: price.cash, method: "UPI",
      status: "success", invoiceNo: `MOS/26-27/${String(s.payments.length + 1).padStart(4, "0")}`, ref: id, memberName: s.member.name,
    });
  }
  s.bookings.unshift(b);
  log(s, s.member.name, `Requested booking ${id} at ${hotel.name.en}`);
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

export function setBookingStatus(s: State, id: string, to: BookingStatus, actor: string, note?: string) {
  const b = s.bookings.find((x) => x.id === id);
  if (!b) return;
  const from = b.status;
  if (to === "confirmed" && from === "pending") convertHoldsToDebit(s, b, actor);
  if (["rejected", "auto_cancelled"].includes(to) && from === "pending") {
    releaseHolds(s, b, to === "rejected" ? "Hotel rejected, points released" : "Not confirmed in time, points released", actor);
    refundCash(s, b, actor);
  }
  if (to === "cancelled") {
    const freeDays = rule(s, "free_cancel_days");
    const free = diffDays(s.today, b.checkIn) >= freeDays;
    if (from === "pending") releaseHolds(s, b, "Member cancelled, points released", actor);
    else if (free && b.memberId === "me") {
      for (const h of b.holds) {
        const lot = s.lots.find((l) => l.id === h.lotId);
        if (lot) lot.remaining += h.points;
        ledger(s, { type: "release", points: h.points, ref: b.id, lotId: h.lotId, note: "Cancelled within free window, points restored", actor });
      }
      b.holds = [];
    }
    if (from === "pending" || free) refundCash(s, b, actor);
  }
  if (to === "hotel_failure") {
    for (const h of b.holds) {
      const lot = s.lots.find((l) => l.id === h.lotId);
      if (lot) lot.remaining += h.points;
      ledger(s, { type: "release", points: h.points, ref: b.id, lotId: h.lotId, note: "Hotel failure, points restored", actor });
    }
    b.holds = [];
    refundCash(s, b, actor);
  }
  b.status = to;
  b.history.push({ ts: nowTs(s), status: to, actor, note });
  log(s, actor, `${b.id}: ${from} → ${to}${note ? ` (${note})` : ""}`);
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
export function payoutFor(s: State, b: Booking) {
  const hotel = s.hotels.find((h) => h.id === b.hotelId)!;
  const room = hotel.rooms.find((r) => r.id === b.roomTypeId)!;
  const extra = Math.max(0, b.guests - room.maxGuests);
  const base = rule(s, "hotel_payout") * b.nights;
  const extraPay = extra * rule(s, "third_guest_payout") * b.nights;
  return { base, extraPay, total: base + extraPay };
}

export { log as auditLog };
