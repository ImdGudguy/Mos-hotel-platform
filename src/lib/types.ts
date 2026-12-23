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
  // "instant": rooms in the committed allotment are guaranteed, so MOS confirms at once.
  // "request": the hotel accepts or declines within the confirmation deadline.
  confirmMode: "instant" | "request";
  rating: { avg: number; count: number }; // sample guest ratings
  failures?: number; // hotel failures on confirmed bookings (strikes)
}

// A date range where demand is high (festivals, melas, holidays).
export interface PeakPeriod {
  id: string;
  cityId: string; // "all" for every city
  name: Bi;
  from: string; // first night, inclusive
  to: string; // last night, inclusive
  confirmed: boolean; // false = approximate dates, to confirm with the panchang
}

export type LotSource = "membership" | "starter" | "topup" | "renewal" | "adjustment" | "carry" | "goodwill" | "launch" | "referral" | "gift";

export interface PointLot {
  id: string;
  source: LotSource;
  points: number; // originally credited
  remaining: number; // available (not held, not used, not expired)
  expires: string; // ISO date, points usable through this date
  createdAt: string;
}

export type LedgerType = "credit" | "hold" | "release" | "debit" | "expire" | "adjust" | "carry";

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
  peakNights?: number; // nights priced at the peak rate
  forfeited?: number; // points kept by MOS on a late cancellation
  hotelSharePct?: number; // % of payout the hotel earns on a late cancellation or no-show
  penalty?: number; // ₹ deducted from the hotel's settlement for a hotel failure
  fundedBy?: "mos"; // stay moved to another hotel at MOS's cost
  rebookOf?: string; // original booking id when MOS rebooked after a hotel failure
  rating?: { stars: number; text: string };
}

export type PaymentType = "launch" | "membership" | "starter" | "topup" | "renewal" | "booking_cash" | "refund";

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
  membership: null | { start: string; end: string; status: "active" | "expired"; plan?: "annual" | "starter" | "launch" };
  marketingConsent?: boolean;
  deletionRequested?: string; // date requested
}

// One friend who joined with one member's code. There is no second level.
export interface Referral {
  id: string;
  code: string;
  by: string; // account (phone) of the member who shared the code
  byName: string;
  friend: string; // account (phone) of the new member
  friendName: string;
  payId: string;
  joined: string;
  due: string; // the day both free nights are added, once the refund window has closed
  status: "waiting" | "done" | "cancelled";
  gaveOwner?: "given" | "capped" | "inactive";
  gaveFriend?: "given" | "inactive";
}

export interface Ticket {
  id: string;
  ts: string;
  category: "booking" | "payment" | "points" | "hotel" | "other";
  owner?: string; // account (phone) that raised it
  from?: string; // name shown to the MOS team
  subject: string;
  message: string;
  bookingId?: string;
  status: "open" | "in_progress" | "resolved";
  replies: { ts: string; from: string; text: string }[];
}

export type RuleStatus = "stated" | "pending" | "approved";

export type RuleGroup = "membership" | "booking" | "peak" | "hotel" | "policy";

export interface Rule {
  key: string;
  label: string;
  value: number;
  unit: string; // "on/off" rules use 1 = on, 0 = off
  status: RuleStatus;
  note: string;
  group: RuleGroup;
  recommended?: number; // the value proposed in the gap review, for the owner to decide
  why?: string; // one line on why the recommended value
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
  peaks: PeakPeriod[];
  audit: AuditEntry[];
  compare: string[]; // hotel ids
  seq: number;
  signedIn: boolean;
  accountId: string; // phone number of the member whose data is loaded
  parked: Record<string, { member: Member; lots: PointLot[]; ledger: LedgerEntry[]; compare: string[]; notifSeen: string }>; // other members, by phone
  staff: null | { name: string; phone: string; hotelId?: string }; // signed-in hotel or admin login
  tickets: Ticket[];
  referrals: Referral[];
  refCode: string; // a friend's code from an invite link, waiting for checkout
  notifSeen: string; // ISO timestamp of the last time the bell was opened
}
