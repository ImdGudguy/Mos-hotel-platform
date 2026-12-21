export type Lang = "en" | "hi";
export type Role = "member" | "hotel" | "admin";

export type Bi = { en: string; hi: string };

export interface City {
  id: string;
  name: Bi;
  tagline: Bi;
  hue: number; // placeholder art colour
  story: Bi;
  highlights: Bi[];
}

export interface RoomType {
  id: string;
  name: Bi;
  maxGuests: number; // included guests
  allowsExtraGuest: boolean;
  allotment: number; // rooms committed to MOS per night
}

export interface Hotel {
  id: string;
  cityId: string;
  name: Bi;
  area: Bi;
  category: "budget" | "standard" | "premium";
  amenities: string[]; // keys into AMENITIES
  description: Bi;
  checkIn: string;
  checkOut: string;
  phone: string;
  rooms: RoomType[];
  status: "active" | "under_review" | "suspended";
  distanceKm: number; // to the main landmark
  landmark: Bi;
}

export type LotSource = "membership" | "topup" | "renewal" | "adjustment";

export interface PointLot {
  id: string;
  source: LotSource;
  points: number; // originally credited
  remaining: number; // available (not held, not used, not expired)
  expires: string; // ISO date, points usable through this date
  createdAt: string;
}

export type LedgerType = "credit" | "hold" | "release" | "debit" | "expire" | "adjust";

export interface LedgerEntry {
  id: string;
  ts: string; // ISO date-time
  type: LedgerType;
  points: number; // signed effect on available balance
  ref: string; // booking / payment / adjustment id
  lotId?: string;
  note: string;
  actor: string;
}

export type BookingStatus =
  | "pending"
  | "confirmed"
  | "checked_in"
  | "completed"
  | "no_show"
  | "rejected"
  | "auto_cancelled"
  | "cancelled"
  | "hotel_failure";

export interface BookingEvent {
  ts: string;
  status: BookingStatus | "escalated" | "cancel_requested";
  actor: string;
  note?: string;
}

export interface Booking {
  id: string;
  memberId: string; // "me" = the demo member
  memberName: string;
  hotelId: string;
  roomTypeId: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  guests: number;
  guestName: string;
  points: number;
  cashCharge: number; // e.g. third guest, incl. nothing else
  holds: { lotId: string; points: number }[];
  status: BookingStatus;
  createdAt: string;
  escalated: boolean;
  idConsent: boolean;
  history: BookingEvent[];
  ruleVersion: number;
}

export type PaymentType = "membership" | "topup" | "renewal" | "booking_cash" | "refund";

export interface Payment {
  id: string;
  ts: string;
  type: PaymentType;
  amount: number; // before GST
  gst: number;
  total: number;
  method: "UPI" | "Card" | "Net banking" | "Offline" ;
  status: "success" | "failed" | "refunded";
  invoiceNo: string;
  ref?: string;
  memberName: string;
}

export interface Member {
  name: string;
  phone: string;
  email: string;
  membership: null | { start: string; end: string; status: "active" | "expired" };
  marketingConsent?: boolean;
  deletionRequested?: string; // date requested
}

export interface Ticket {
  id: string;
  ts: string;
  category: "booking" | "payment" | "points" | "hotel" | "other";
  subject: string;
  message: string;
  bookingId?: string;
  status: "open" | "in_progress" | "resolved";
  replies: { ts: string; from: string; text: string }[];
}

export type RuleStatus = "stated" | "pending" | "approved";

export interface Rule {
  key: string;
  label: string;
  value: number;
  unit: string;
  status: RuleStatus;
  note: string;
}

export interface AuditEntry {
  ts: string;
  actor: string;
  action: string;
}

export interface State {
  today: string; // simulated date for the prototype
  lang: Lang;
  role: Role;
  activeHotelId: string; // which hotel the partner portal shows
  member: Member;
  lots: PointLot[];
  ledger: LedgerEntry[];
  bookings: Booking[];
  payments: Payment[];
  hotels: Hotel[];
  availabilityOverrides: Record<string, number>; // `${hotelId}|${roomId}|${date}` -> rooms
  blackouts: Record<string, boolean>; // `${hotelId}|${date}`
  rules: Rule[];
  ruleVersion: number;
  audit: AuditEntry[];
  compare: string[]; // hotel ids
  seq: number;
  signedIn: boolean;
  tickets: Ticket[];
  notifSeen: string; // ISO timestamp of the last time the bell was opened
}
