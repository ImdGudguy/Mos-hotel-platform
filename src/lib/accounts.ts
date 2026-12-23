import { addDays, auditLog, createBooking, purchase, rateStay, rebookAfterFailure, runExpiry, setBookingStatus } from "./engine";
import { refCodeFor } from "./engine";
import type { Bi, Member, State } from "./types";

// Test logins for the prototype. Nothing here is secret: there is no server, no
// SMS is sent, and all data stays in the visitor's own browser.
export const TEST_OTP = "123456";

export type TestAccount = { phone: string; name: string; kind: "member" | "hotel" | "admin"; what: Bi; email?: string; hotelId?: string; story?: (d: State) => void };

// Runs something as if it were `offset` days from the demo date.
const on = (d: State, offset: number, fn: () => void) => {
  const now = d.today;
  d.today = addDays(now, offset);
  try { fn(); } finally { d.today = now; }
};
// A finished stay: booked five days ahead, checked in and completed on its dates.
const pastStay = (d: State, hotelId: string, from: number, nights: number, stars?: number) => {
  let id = "";
  on(d, from - 5, () => { id = book(d, hotelId, 5, nights); });
  on(d, from - 5, () => { if (d.bookings.find((b) => b.id === id)!.status === "pending") setBookingStatus(d, id, "confirmed", "Hotel"); });
  on(d, from, () => setBookingStatus(d, id, "checked_in", "Hotel"));
  on(d, from + nights, () => { setBookingStatus(d, id, "completed", "Hotel"); if (stars) rateStay(d, id, stars, ""); });
};
const book = (d: State, hotelId: string, inDays: number, nights: number, roomTypeId = "std") =>
  createBooking(d, { hotelId, roomTypeId, checkIn: addDays(d.today, inDays), checkOut: addDays(d.today, inDays + nights), guests: 2, guestName: d.member.name, idConsent: true });

export const TEST_ACCOUNTS: TestAccount[] = [
  { phone: "9000000001", name: "Aman Sharma", email: "aman@example.com", kind: "member", what: { en: "New visitor: sign up, buy a plan, first booking, 7-day refund", hi: "नया सदस्य: साइन अप, प्लान खरीदना, पहली बुकिंग, 7 दिन में रिफंड" } },
  {
    phone: "9000000002", name: "Anita Joshi", email: "anita@example.com", kind: "member",
    what: { en: "Active member: wallet, cancel free or late, rate a finished stay, top up", hi: "सक्रिय सदस्य: वॉलेट, मुफ्त या देर से कैंसल, ठहराव को रेटिंग, टॉप-अप" },
    story: (d) => {
      on(d, -60, () => purchase(d, "membership", "UPI"));
      pastStay(d, "h-ayd-1", -20, 2);
      on(d, -2, () => { book(d, "h-vns-2", 3, 1); book(d, "h-lko-1", 10, 1); });
    },
  },
  {
    phone: "9000000003", name: "Suresh Yadav", email: "suresh@example.com", kind: "member",
    what: { en: "Year ending in 19 days: expiring points, renew early with a free night, top-up closed", hi: "साल 19 दिन में खत्म: एक्सपायर होते पॉइंट्स, जल्दी रिन्यूअल और एक मुफ्त रात" },
    story: (d) => {
      on(d, -345, () => purchase(d, "membership", "Card"));
      pastStay(d, "h-vns-3", -200, 3, 5);
      pastStay(d, "h-lko-1", -100, 3, 4);
    },
  },
  {
    phone: "9000000004", name: "Farida Khan", email: "farida@example.com", kind: "member",
    what: { en: "Expired member: expired points, blocked booking, renewal", hi: "समाप्त सदस्यता: एक्सपायर पॉइंट्स, बुकिंग बंद, रिन्यूअल" },
    story: (d) => {
      on(d, -380, () => purchase(d, "membership", "UPI"));
      pastStay(d, "h-pry-2", -150, 2, 4);
    },
  },
  {
    phone: "9000000005", name: "Vikram Singh", email: "vikram@example.com", kind: "member",
    what: { en: "Waiting on a hotel, moved by MOS after a hotel failure, apology points", hi: "होटल की पुष्टि का इंतज़ार, होटल चूकने पर MOS ने बदला, क्षमा पॉइंट्स" },
    story: (d) => {
      on(d, -30, () => purchase(d, "membership", "UPI"));
      on(d, -1, () => {
        const moved = book(d, "h-vns-2", 3, 1);
        rebookAfterFailure(d, moved, "h-vns-3", "std", "MOS Operations");
        const failed = book(d, "h-lko-1", 4, 1);
        setBookingStatus(d, failed, "hotel_failure", "MOS Operations", "Hotel reported it is overbooked");
      });
      book(d, "h-vns-1", 4, 1, "dlx");
    },
  },
  { phone: "9000000011", name: "Ganga Darshan Residency", kind: "hotel", hotelId: "h-vns-1", what: { en: "Hotel that accepts or declines each request, rooms, payout (in Hindi)", hi: "होटल: हर अनुरोध स्वीकार या मना, कमरे, भुगतान" } },
  { phone: "9000000012", name: "Kashi Vishram Inn", kind: "hotel", hotelId: "h-vns-2", what: { en: "Hotel with instant confirmation, arrivals and check-in (in Hindi)", hi: "तुरंत कन्फर्म होने वाला होटल, आगमन और चेक-इन" } },
  { phone: "9000000021", name: "MOS Admin", kind: "admin", what: { en: "Rules, members, points adjustment, hotels, payments, support, economics", hi: "नियम, सदस्य, पॉइंट्स, होटल, भुगतान, सहायता" } },
];

export const testAccount = (phone: string) => TEST_ACCOUNTS.find((a) => a.phone === phone);
// The member a friend's code belongs to, or why it cannot be used.
export function findReferrer(d: State, raw: string): { phone: string; name: string; code: string } | "refUnknown" | "refSelf" {
  const code = raw.trim().toUpperCase();
  if (code === refCodeFor(d.member.name, d.accountId)) return "refSelf";
  for (const [phone, p] of Object.entries(d.parked)) if (p.member.membership && refCodeFor(p.member.name, phone) === code) return { phone, name: p.member.name, code };
  const a = TEST_ACCOUNTS.find((x) => x.kind === "member" && x.story && refCodeFor(x.name, x.phone) === code);
  return a ? { phone: a.phone, name: a.name, code } : "refUnknown";
}
export const prettyPhone = (p: string) => `+91 ${p.slice(0, 5)} ${p.slice(5)}`;

// Makes another member the one signed in. The previous member's points, history
// and bookings are put aside untouched, and come back when they sign in again.
export function switchMember(d: State, phone: string) {
  if (d.accountId === phone) return;
  const prev = d.accountId;
  d.parked[prev] = { member: d.member, lots: d.lots, ledger: d.ledger, compare: d.compare, notifSeen: d.notifSeen };
  for (const b of d.bookings) if (b.memberId === "me") b.memberId = `acc-${prev}`;
  d.accountId = phone;
  const saved = d.parked[phone];
  if (saved) {
    delete d.parked[phone];
    Object.assign(d, saved);
    for (const b of d.bookings) if (b.memberId === `acc-${phone}`) b.memberId = "me";
    return;
  }
  const acc = testAccount(phone);
  const member: Member = { name: acc?.name ?? "", phone: prettyPhone(phone), email: acc?.email ?? "", membership: null };
  Object.assign(d, { member, lots: [], ledger: [], compare: [], notifSeen: "" });
  if (acc?.story) {
    member.marketingConsent = false;
    acc.story(d);
    runExpiry(d);
    // the story was written in the past, so put the shared lists back in date order
    d.audit.sort((a, b) => b.ts.localeCompare(a.ts));
    d.payments.sort((a, b) => b.ts.localeCompare(a.ts));
    d.ledger.sort((a, b) => b.ts.slice(0, 10).localeCompare(a.ts.slice(0, 10)) || b.id.localeCompare(a.id));
  }
}

export function signInMember(d: State, phone: string, details?: { name: string; email: string; marketing: boolean }) {
  switchMember(d, phone);
  d.staff = null;
  d.signedIn = true;
  d.member.phone = prettyPhone(phone);
  if (details) {
    d.member.name = details.name.trim() || d.member.name;
    d.member.email = details.email.trim();
    d.member.marketingConsent = details.marketing;
  }
  auditLog(d, d.member.name, `Signed in with OTP (${d.member.phone})${details ? ", consent recorded" : ""}`);
}

// Has this number finished signing up before?
export const isKnown = (d: State, phone: string) =>
  d.accountId === phone ? d.member.marketingConsent !== undefined : !!d.parked[phone] ? d.parked[phone].member.marketingConsent !== undefined : !!testAccount(phone)?.story;
