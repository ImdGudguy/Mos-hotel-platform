import { DEFAULT_RULES, HOTELS, PEAKS, SEED_TODAY } from "./data";
import { addDays, diffDays } from "./engine";
import type { Booking, BookingStatus, Payment, State } from "./types";

// Sample activity from other (fictional) members so the hotel portal and
// Admin Panel have something to show on first open.
const others: [string, string, string, number, number, number, BookingStatus][] = [
  // name, hotel, room, check-in offset, nights, guests, status
  ["Ramesh Tiwari", "h-vns-1", "std", 0, 1, 2, "confirmed"],
  ["Sunita Verma", "h-vns-1", "std", 2, 2, 2, "pending"],
  ["Anil Mishra", "h-vns-1", "dlx", 5, 1, 3, "pending"],
  ["Priya Srivastava", "h-vns-1", "std", -6, 1, 2, "completed"],
  ["Deepak Yadav", "h-vns-1", "std", -10, 2, 2, "completed"],
  ["Kavita Singh", "h-vns-1", "std", -3, 1, 2, "no_show"],
  ["Manoj Gupta", "h-ayd-1", "std", 1, 1, 2, "pending"],
  ["Rekha Pandey", "h-ayd-1", "std", -4, 2, 3, "completed"],
  ["Vikas Chauhan", "h-pry-1", "std", 3, 2, 2, "confirmed"],
  ["Neha Agarwal", "h-pry-1", "dlx", -8, 1, 2, "completed"],
  ["Sanjay Dubey", "h-lko-1", "std", 0, 1, 2, "checked_in"],
  ["Pooja Rai", "h-lko-2", "std", -12, 2, 2, "completed"],
];

const names = ["Ramesh Tiwari", "Sunita Verma", "Anil Mishra", "Priya Srivastava", "Deepak Yadav", "Kavita Singh", "Manoj Gupta", "Rekha Pandey", "Vikas Chauhan", "Neha Agarwal", "Sanjay Dubey", "Pooja Rai", "Arvind Shukla", "Meena Tripathi"];

export function seedState(): State {
  const today = SEED_TODAY;
  let seq = 0;
  const id = (p: string) => `${p}-${String(++seq).padStart(5, "0")}`;

  const payments: Payment[] = names.map((n, i) => {
    const amount = i % 5 === 4 ? 5000 : 10000;
    const gst = Math.round(amount * 0.18);
    return {
      id: id("PAY"), ts: `${addDays(today, -40 + i * 3)}T1${i % 10}:15:00`, type: amount === 5000 ? "topup" : "membership",
      amount, gst, total: amount + gst, method: i % 3 === 0 ? "Card" : "UPI", status: "success",
      invoiceNo: `MOS/26-27/${String(i + 1).padStart(4, "0")}`, memberName: n,
    } as Payment;
  }).reverse();

  const bookings: Booking[] = others.map(([name, hotelId, room, off, nights, guests, status]) => {
    const checkIn = addDays(today, off);
    const created = addDays(checkIn, -Math.max(1, Math.min(6, off + 6)));
    const b: Booking = {
      id: id("MOS"), memberId: "m-" + name.split(" ")[0].toLowerCase(), memberName: name, hotelId, roomTypeId: room,
      checkIn, checkOut: addDays(checkIn, nights), nights, guests, guestName: name,
      points: 1500 * nights, cashCharge: guests > 2 ? 1000 * nights : 0, holds: [], status,
      createdAt: `${created < today ? created : today}T09:30:00`, escalated: false, idConsent: true,
      history: [{ ts: `${created}T09:30:00`, status: "pending", actor: name, note: "Booking requested" }], ruleVersion: 1,
    };
    if (status !== "pending") b.history.push({ ts: `${created}T10:05:00`, status: "confirmed", actor: "Hotel" });
    if (status === "pending" && diffDays(today, checkIn) <= 1) {
      b.escalated = true;
      b.history.push({ ts: `${today}T08:00:00`, status: "escalated", actor: "System", note: "Hotel did not respond by the deadline" });
    }
    if (["checked_in", "completed", "no_show"].includes(status)) b.history.push({ ts: `${checkIn}T12:30:00`, status, actor: "Hotel" });
    if (status === "no_show") b.hotelSharePct = 50;
    if (status === "completed") b.rating = { stars: 4 + (name.length % 2), text: "" };
    return b;
  });

  return {
    today,
    lang: "en",
    role: "member",
    activeHotelId: "h-vns-1",
    member: { name: "Aman Sharma", phone: "+91 90000 00001", email: "aman@example.com", membership: null },
    lots: [],
    ledger: [],
    bookings,
    payments,
    hotels: structuredClone(HOTELS),
    availabilityOverrides: {},
    blackouts: { [`h-vns-1|${addDays(today, 6)}`]: true },
    rules: structuredClone(DEFAULT_RULES),
    ruleVersion: 1,
    peaks: structuredClone(PEAKS),
    audit: [{ ts: `${today}T09:00:00`, actor: "System", action: "Prototype loaded with sample data" }],
    compare: [],
    seq,
    signedIn: false,
    accountId: "9000000001",
    parked: {},
    staff: null,
    tickets: [],
    referrals: [],
    refCode: "",
    notifSeen: "",
  };
}
