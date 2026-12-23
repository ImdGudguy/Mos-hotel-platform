// Unit economics of one membership, for the Admin "Economics" page.
// Pure functions so the owner can test pricing before changing any rule.
import { rule } from "./engine";
import type { State } from "./types";

export type Plan = {
  key: string;
  label: string;
  price: number; // ₹, excl. GST
  points: number;
  single: number; // points per night, single-night stay
  consecutive: number; // points per night, 2+ nights
  payout: number; // ₹ per room-night
  peakPct: number; // % of normal points on peak nights
  peakPayout: number; // ₹ per room-night on peak nights
  thirdCharge: number;
  thirdPayout: number;
  gstPct: number;
};

export type Assumptions = {
  usedPct: number; // share of points used before expiry
  singleShare: number; // share of nights booked as single-night stays
  peakShare: number; // share of nights on peak dates
  thirdShare: number; // share of nights with a third guest
  gatewayPct: number; // payment gateway fee
  servicePerMember: number; // SMS, WhatsApp, support and hosting per member per year, ₹
};

export const DEFAULT_ASSUMPTIONS: Assumptions = { usedPct: 80, singleShare: 60, peakShare: 10, thirdShare: 15, gatewayPct: 2, servicePerMember: 400 };

export function livePlan(s: State): Plan {
  return {
    key: "live", label: "Rules as set now", price: rule(s, "membership_price"), points: rule(s, "membership_points"),
    single: rule(s, "single_night_points"), consecutive: rule(s, "consecutive_points"), payout: rule(s, "hotel_payout"),
    peakPct: rule(s, "peak_enabled") ? rule(s, "peak_points_pct") : 100, peakPayout: rule(s, "peak_enabled") ? rule(s, "peak_payout") : rule(s, "hotel_payout"),
    thirdCharge: rule(s, "third_guest_charge"), thirdPayout: rule(s, "third_guest_payout"), gstPct: rule(s, "gst_pct"),
  };
}

// The plans compared on the Economics page. "stated" is requirement v1.3 as MOS gave it.
export function plans(s: State): Plan[] {
  const live = livePlan(s);
  const stated: Plan = { ...live, key: "stated", label: "MOS stated rules (v1.3)", single: 1000, consecutive: 2000, payout: 700, peakPct: 100, peakPayout: 700, price: 10000, points: 15000 };
  const rec: Plan = { ...stated, key: "rec", label: "Decided: flat 1,500 with peak dates", single: 1500, consecutive: 1500, peakPct: 150, peakPayout: 1000 };
  const tiers: Plan = { ...stated, key: "tiers", label: "Keep two rates, single night at 1,500", single: 1500, consecutive: 2000, peakPct: 150, peakPayout: 1000 };
  const yatra: Plan = { ...rec, key: "yatra", label: "Yatra plan, decided rates", price: rule(s, "starter_price"), points: rule(s, "starter_points") };
  const launch: Plan = { ...rec, key: "launch", label: "Launch pass, 15 nights in 90 days", price: rule(s, "launch_price"), points: rule(s, "launch_points"), peakPct: 100, peakPayout: rule(s, "hotel_payout") };
  return [live, stated, rec, tiers, yatra, launch];
}

export function run(p: Plan, a: Assumptions) {
  const single = a.singleShare / 100;
  const peak = a.peakShare / 100;
  const avgPts = (single * p.single + (1 - single) * p.consecutive) * (1 + peak * (p.peakPct / 100 - 1));
  const pointsUsed = (p.points * a.usedPct) / 100;
  const nights = avgPts > 0 ? pointsUsed / avgPts : 0;
  const hotel = nights * ((1 - peak) * p.payout + peak * p.peakPayout);
  const thirdNights = (nights * a.thirdShare) / 100;
  const thirdCash = thirdNights * p.thirdCharge;
  const thirdNet = thirdNights * (p.thirdCharge - p.thirdPayout);
  const gateway = ((p.price * (1 + p.gstPct / 100) + thirdCash) * a.gatewayPct) / 100;
  const costs = gateway + a.servicePerMember;
  const contribution = p.price + thirdNet - hotel - costs;
  return { nights, hotel, thirdNet, gateway, costs, contribution, marginPct: p.price ? (contribution / p.price) * 100 : 0 };
}

// Worst case: every point used, on whichever kind of night costs MOS the most per point.
export function worstCase(p: Plan, a: Assumptions) {
  const options: Assumptions[] = [];
  for (const singleShare of [0, 100]) for (const peakShare of [0, 100]) options.push({ ...a, usedPct: 100, singleShare, peakShare, thirdShare: 0 });
  return options.map((o) => run(p, o)).reduce((w, r) => (r.contribution < w.contribution ? r : w));
}

// Share of points used at which the membership stops making money, holding the other assumptions.
export function breakEvenUse(p: Plan, a: Assumptions) {
  const at0 = run(p, { ...a, usedPct: 0 }).contribution;
  const at100 = run(p, { ...a, usedPct: 100 }).contribution;
  if (at100 >= 0) return null; // profitable even at full use
  return Math.max(0, Math.min(100, (at0 / (at0 - at100)) * 100));
}
