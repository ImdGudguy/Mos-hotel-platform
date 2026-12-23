"use client";
import type { ReactNode } from "react";
import { useState } from "react";
import { useRunAct, useStore } from "@/lib/store";
import { CITIES } from "@/lib/data";
import { adjustPoints, auditLog, available, escalate, fmtDate, heldPoints, inr, nowTs, payoutFor, priceStay, pts, purchase, rangeLeft, rebookAfterFailure, rule, setBookingStatus, settles } from "@/lib/engine";
import { breakEvenUse, DEFAULT_ASSUMPTIONS, plans, run, worstCase, type Assumptions } from "@/lib/economics";
import { go } from "@/lib/router";
import { Badge, Button, Card, cx, Field, inputCls, Modal, Notice, PageTitle, Stat, StatusBadge, Table } from "@/components/ui";
import type { Booking, BookingStatus, Rule, RuleGroup, RuleStatus } from "@/lib/types";
import { addDays as addD, diffDays } from "@/lib/engine";

const OPS = "MOS Ops (Ritu)";
const ADMIN = "MOS Admin (Owner)";

function hotelName(s: ReturnType<typeof useStore>["s"], id: string) {
  return s.hotels.find((h) => h.id === id)?.name.en ?? id;
}

export function Dashboard() {
  const { s } = useStore();
  const pays = s.payments.filter((p) => p.status !== "failed");
  const sum = (type: string) => pays.filter((p) => p.type === type).reduce((a, p) => a + p.amount, 0);
  const memberships = s.payments.filter((p) => ["launch", "membership", "starter", "renewal"].includes(p.type)).length;
  const pending = s.bookings.filter((b) => b.status === "pending");
  const overdue = pending.filter((b) => b.escalated);
  // Sample liability: points sold to sample members minus points they have used, plus the demo member's wallet.
  const othersSold = s.payments.filter((p) => p.memberName !== s.member.name).reduce((a, p) => a + (p.type === "launch" ? 22500 : p.type === "topup" ? 5000 : p.type === "membership" || p.type === "renewal" ? 15000 : 0), 0);
  const othersUsed = s.bookings.filter((b) => b.memberId !== "me" && !["rejected", "auto_cancelled", "cancelled"].includes(b.status)).reduce((a, b) => a + b.points, 0);
  const liability = othersSold - othersUsed + available(s) + heldPoints(s);
  const payoutDue = s.bookings.filter(settles).reduce((a, b) => a + payoutFor(s, b).total, 0);
  const econ = run(plans(s)[0], DEFAULT_ASSUMPTIONS);
  const worst = worstCase(plans(s)[0], DEFAULT_ASSUMPTIONS);
  const byCity = CITIES.map((c) => ({ c, n: s.bookings.filter((b) => s.hotels.find((h) => h.id === b.hotelId)?.cityId === c.id).length }));
  const max = Math.max(1, ...byCity.map((x) => x.n));
  const weeks = Array.from({ length: 6 }, (_, i) => {
    const start = addD(s.today, -7 * (6 - i) + 1);
    const total = s.payments
      .filter((p) => ["launch", "membership", "starter", "renewal", "topup"].includes(p.type) && p.status !== "failed")
      .filter((p) => { const d = diffDays(start, p.ts.slice(0, 10)); return d >= 0 && d < 7; })
      .reduce((a, p) => a + p.amount, 0);
    return { start, total };
  });
  const maxWeek = Math.max(1, ...weeks.map((w) => w.total));
  const groups: { k: string; label: string; c: string; st: BookingStatus[] }[] = [
    { k: "p", label: "Awaiting hotel", c: "#d4ac3b", st: ["pending"] },
    { k: "c", label: "Confirmed / in-house", c: "#10b981", st: ["confirmed", "checked_in"] },
    { k: "d", label: "Completed", c: "#74202f", st: ["completed"] },
    { k: "x", label: "Cancelled / no-show", c: "#a8a29e", st: ["cancelled", "rejected", "auto_cancelled", "no_show", "hotel_failure"] },
  ];
  const totalB = Math.max(1, s.bookings.length);
  let off = 0;
  const donut = groups.map((g) => {
    const n = s.bookings.filter((b) => g.st.includes(b.status)).length;
    const pct = (n / totalB) * 100;
    const r = { ...g, n, pct, off };
    off += pct;
    return r;
  });

  return (
    <div className="space-y-6">
      <PageTitle title="Dashboard" sub={`As of ${fmtDate(s.today)} · sample data`} />
      {overdue.length > 0 && (
        <Notice tone="rose">
          <b>{overdue.length} booking{overdue.length > 1 ? "s" : ""}</b> past the hotel confirmation deadline. <button className="font-bold underline" onClick={() => go("/admin/ops")}>Open operations queue</button>
        </Notice>
      )}
      <button onClick={() => go("/admin/economics")} className="block w-full text-left">
        <div className={cx("grain relative overflow-hidden rounded-2xl p-5 text-white shadow-[var(--shadow-lift)] sm:p-6", worst.contribution < 0 ? "bg-[radial-gradient(120%_140%_at_100%_0%,#5b1d1d_0%,#2a0f0f_80%)]" : "bg-[radial-gradient(120%_140%_at_100%_0%,#1a4529_0%,#0f2c19_70%)]")}>
          <div className="relative z-[2] flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-300">Membership economics · rules as set now</div>
              <div className="mt-1 font-display text-4xl text-ivory sm:text-5xl">{inr(Math.round(econ.contribution))} <span className="font-sans text-base text-white/70">per member, typical</span></div>
              <div className="mt-1 text-sm text-white/75">{worst.contribution < 0 ? `A member who uses every point on single nights costs MOS ${inr(Math.round(-worst.contribution))}.` : `Still ${inr(Math.round(worst.contribution))} in the worst case, when every point is used.`}</div>
            </div>
            <span className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold ring-1 ring-white/25">Open economics →</span>
          </div>
        </div>
      </button>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Memberships sold" value={memberships} sub={`Collections ${inr(sum("membership") + sum("renewal"))} excl. GST`} />
        <Stat label="Top-ups" value={inr(sum("topup"))} sub="excl. GST" />
        <Stat label="Bookings awaiting hotel" value={pending.length} sub={`${overdue.length} overdue`} tone={overdue.length ? "rose" : "amber"} />
        <Stat label="Points outstanding" value={pts(liability)} sub="Issued, not yet used or expired" tone="brand" />
        <Stat label="Hotel payouts due" value={inr(payoutDue)} sub="Completed stays" />
        <Stat label="Refunds" value={inr(-pays.filter((p) => p.type === "refund").reduce((a, p) => a + p.total, 0))} />
        <Stat label="Active hotels" value={s.hotels.filter((h) => h.status === "active").length} sub={`${s.hotels.filter((h) => h.status === "under_review").length} awaiting approval`} />
        <Stat label="Rules awaiting approval" value={s.rules.filter((r) => r.status === "pending").length} tone="amber" sub="Section 18 decisions" />
      </div>
      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Card className="p-5">
          <h2 className="font-bold">Collections by week</h2>
          <p className="text-xs text-stone-500">Membership, renewal and top-up, excl. GST · last 6 weeks</p>
          <div className="mt-5 flex h-44 items-end gap-3">
            {weeks.map((w) => (
              <div key={w.start} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                <span className="text-[11px] font-semibold tabular-nums text-stone-600">{w.total ? `₹${Math.round(w.total / 1000)}k` : ""}</span>
                <div className="w-full max-w-11 rounded-t-xl bg-gradient-to-t from-brand-700 to-gold-400" style={{ height: `${(w.total / maxWeek) * 100}%`, minHeight: w.total ? 4 : 0 }} />
                <span className="text-[11px] text-stone-500">{fmtDate(w.start).split(" ").slice(0, 2).join(" ")}</span>
              </div>
            ))}
          </div>
        </Card>
        <Card className="p-5">
          <h2 className="font-bold">Bookings by status</h2>
          <div className="mt-4 flex items-center gap-5">
            <svg viewBox="0 0 42 42" className="h-36 w-36 shrink-0 -rotate-90" aria-label="Bookings by status">
              <circle cx="21" cy="21" r="15.9" fill="none" stroke="#f5f5f4" strokeWidth="6" />
              {donut.map((d) => (
                <circle key={d.k} cx="21" cy="21" r="15.9" fill="none" stroke={d.c} strokeWidth="6" strokeDasharray={`${d.pct} ${100 - d.pct}`} strokeDashoffset={-d.off} />
              ))}
            </svg>
            <ul className="space-y-1.5 text-sm">
              {donut.map((d) => (
                <li key={d.k} className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full" style={{ background: d.c }} />{d.label}<b className="ml-auto pl-3 tabular-nums">{d.n}</b></li>
              ))}
            </ul>
          </div>
        </Card>
      </div>
      <Card className="p-5">
        <h2 className="mb-4 font-bold">Bookings by city</h2>
        <div className="space-y-3">
          {byCity.map(({ c, n }) => (
            <div key={c.id} className="flex items-center gap-3 text-sm">
              <span className="w-24 shrink-0 font-medium">{c.name.en}</span>
              <div className="h-6 flex-1 overflow-hidden rounded-lg bg-stone-100">
                <div className="h-6 rounded-lg bg-gradient-to-r from-brand-700 to-gold-400" style={{ width: `${(n / max) * 100}%` }} />
              </div>
              <span className="w-8 text-right font-semibold tabular-nums">{n}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function BookingRow({ b, children }: { b: Booking; children?: ReactNode }) {
  const { s } = useStore();
  return (
    <Card className={cx("p-4", b.escalated && "border-rose-300")}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-sm font-bold">{b.id}</span>
            <StatusBadge status={b.status} />
            {b.escalated && <Badge tone="rose">Overdue</Badge>}
          </div>
          <div className="mt-1 text-sm">{b.memberName} · {hotelName(s, b.hotelId)}</div>
          <div className="text-xs text-stone-500">{fmtDate(b.checkIn)} → {fmtDate(b.checkOut)} · {b.guests} guests · {pts(b.points)} pts{b.cashCharge ? ` + ${inr(b.cashCharge)}` : ""} · requested {fmtDate(b.createdAt.slice(0, 10))}</div>
        </div>
        <div className="flex flex-wrap gap-2">{children}</div>
      </div>
    </Card>
  );
}

export function Operations() {
  const { s, act } = useStore();
  const [failId, setFailId] = useState<string | null>(null);
  const pending = s.bookings.filter((b) => b.status === "pending").sort((a, b) => Number(b.escalated) - Number(a.escalated));
  const active = s.bookings.filter((b) => ["confirmed", "checked_in"].includes(b.status)).sort((a, b) => a.checkIn.localeCompare(b.checkIn));
  const failing = s.bookings.find((b) => b.id === failId);
  const failCity = failing && s.hotels.find((h) => h.id === failing.hotelId)?.cityId;
  const alternatives = failing
    ? s.hotels
        .filter((h) => h.cityId === failCity && h.status === "active" && h.id !== failing.hotelId)
        .flatMap((h) => h.rooms.filter((r) => r.maxGuests + (r.allowsExtraGuest ? 1 : 0) >= failing.guests && rangeLeft(s, h.id, r.id, failing.checkIn, failing.checkOut) > 0).map((r) => ({ h, r })))
        .sort((a, b) => b.h.rating.avg - a.h.rating.avg)
    : [];
  return (
    <div className="space-y-8">
      <PageTitle title="Operations" sub="Bookings waiting for hotels, escalations and hotel failures" />
      <section>
        <h2 className="mb-3 font-bold">Awaiting hotel confirmation ({pending.length})</h2>
        <div className="grid gap-3">
          {pending.map((b) => (
            <BookingRow key={b.id} b={b}>
              {!b.escalated && <Button size="sm" variant="secondary" onClick={() => act((d) => escalate(d, b.id))}>Simulate deadline passed</Button>}
              <Button size="sm" variant="danger" onClick={() => act((d) => setBookingStatus(d, b.id, "auto_cancelled", OPS, "No hotel response after follow-up"))}>Auto-cancel</Button>
              <Button size="sm" variant="success" onClick={() => act((d) => setBookingStatus(d, b.id, "confirmed", OPS, "Confirmed with hotel by phone"))}>Confirm by phone</Button>
            </BookingRow>
          ))}
          {!pending.length && <Notice tone="sky">Nothing waiting.</Notice>}
        </div>
      </section>
      <section>
        <h2 className="mb-3 font-bold">Upcoming and in-house ({active.length})</h2>
        <div className="grid gap-3">
          {active.map((b) => (
            <BookingRow key={b.id} b={b}>
              {b.fundedBy === "mos" && <Badge tone="sky">Moved by MOS</Badge>}
              <Button size="sm" variant="danger" onClick={() => setFailId(b.id)}>Hotel cannot host</Button>
            </BookingRow>
          ))}
        </div>
      </section>
      <Modal open={!!failId} onClose={() => setFailId(null)} title="Hotel cannot host the guest">
        {failing && (
          <div className="space-y-4">
            <p className="text-sm text-stone-700">Move the guest to another partner hotel at MOS&apos;s cost (their points move with them), or, if nothing is free, restore their points and add {pts(rule(s, "hotel_failure_bonus"))} apology points. Either way {hotelName(s, failing.hotelId)} has {inr(rule(s, "hotel_failure_penalty"))} deducted from its next settlement. <Badge tone="amber">Decision 17, pending</Badge></p>
            <div>
              <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-stone-500">Rooms free for {fmtDate(failing.checkIn)} → {fmtDate(failing.checkOut)}</div>
              <div className="grid gap-2">
                {alternatives.map(({ h, r }) => (
                  <div key={h.id + r.id} className="flex items-center justify-between gap-3 rounded-xl bg-ivory p-3 ring-1 ring-stone-200">
                    <div className="text-sm"><b>{h.name.en}</b> · {r.name.en}<div className="text-xs text-stone-500">{h.area.en} · ★ {h.rating.avg.toFixed(1)} · {h.category}</div></div>
                    <Button size="sm" onClick={() => { act((d) => void rebookAfterFailure(d, failing.id, h.id, r.id, OPS)); setFailId(null); }}>Move guest here</Button>
                  </div>
                ))}
                {!alternatives.length && <Notice tone="rose">No partner rooms free in this city for these dates.</Notice>}
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-stone-100 pt-4">
              <Button variant="secondary" onClick={() => setFailId(null)}>Back</Button>
              <Button variant="danger" onClick={() => { act((d) => setBookingStatus(d, failId!, "hotel_failure", OPS, "Hotel could not host guest; points restored with apology points")); setFailId(null); }}>Restore points instead</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

const STATUS_TONE: Record<RuleStatus, "emerald" | "amber" | "sky"> = { stated: "sky", pending: "amber", approved: "emerald" };

const GROUPS: { g: RuleGroup; title: string; sub: string }[] = [
  { g: "membership", title: "Membership and points", sub: "Plans, validity, renewal and refunds" },
  { g: "booking", title: "Booking", sub: "Points per night, guests and cancellation" },
  { g: "peak", title: "Peak dates", sub: "Melas, festivals and holidays" },
  { g: "hotel", title: "Hotel partners", sub: "Payouts, confirmation, failures and settlement" },
];

const fmtVal = (r: Rule) => (r.unit === "on/off" ? (r.value ? "On" : "Off") : r.value.toLocaleString("en-IN"));
const fmtRec = (r: Rule) => (r.recommended === undefined ? "—" : r.unit === "on/off" ? (r.recommended ? "On" : "Off") : r.recommended.toLocaleString("en-IN"));

export function Rules() {
  const { s, act } = useStore();
  const [edit, setEdit] = useState<Rule | null>(null);
  const [val, setVal] = useState(0);
  const [approved, setApproved] = useState(false);
  const differs = s.rules.filter((r) => r.recommended !== undefined && r.recommended !== r.value);
  const ppv = rule(s, "membership_price") / Math.max(1, rule(s, "membership_points")); // ₹ of membership fee behind each point
  const payout = rule(s, "hotel_payout");
  const lines = [
    { label: "1 night", nights: 1, guests: 2, peak: false },
    { label: "2 nights", nights: 2, guests: 2, peak: false },
    { label: "1 night, 3 guests", nights: 1, guests: 3, peak: false },
    { label: "1 peak night", nights: 1, guests: 2, peak: true },
  ].map((x) => {
    const p = priceStay(s, x.nights, x.guests, 2);
    const points = x.peak && rule(s, "peak_enabled") ? p.peakPerNight * x.nights : p.points;
    const value = Math.round(points * ppv) + p.cash;
    const cost = x.nights * ((x.peak && rule(s, "peak_enabled") ? rule(s, "peak_payout") : payout) + (x.guests > 2 ? rule(s, "third_guest_payout") : 0));
    return { ...x, points, cash: p.cash, value, cost, margin: value - cost };
  });
  const losing = lines.filter((l) => l.margin < 0);
  return (
    <div className="space-y-6">
      <PageTitle title="Rules" sub={`Every price, points value and deadline in one place. Rule version ${s.ruleVersion}. Bookings keep the version they were made under.`} right={<Button variant="secondary" onClick={() => go("/admin/economics")}>Test in Economics</Button>} />
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="Pending MOS approval" value={s.rules.filter((r) => r.status === "pending").length} tone="amber" sub="Draft values, off in production" />
        <Stat label="Differ from recommendation" value={differs.length} tone={differs.length ? "rose" : undefined} sub="Gap review, Dec 2026" />
        <Stat label="Membership value per point" value={`₹${ppv.toFixed(2)}`} tone="brand" sub="Fee ÷ points, excl. GST" />
      </div>
      {losing.length > 0 && (
        <Notice tone="rose">
          <b>Margin check:</b> {losing.map((l) => `${l.label} brings in ${inr(l.value)} of membership value but pays the hotel ${inr(l.cost)}`).join("; ")}. A member who books only these loses MOS money.
        </Notice>
      )}
      {GROUPS.map((grp) => (
        <section key={grp.g}>
          <div className="mb-2 flex items-baseline justify-between gap-3">
            <h2 className="font-display text-2xl text-brand-800">{grp.title}</h2>
            <span className="text-xs text-stone-500">{grp.sub}</span>
          </div>
          <Card>
            <Table
              head={["Rule", "Value", "Recommended", "Status", ""]}
              rows={s.rules.filter((r) => r.group === grp.g).map((r) => {
                const diff = r.recommended !== undefined && r.recommended !== r.value;
                return [
                  <div key="l" className="max-w-md"><div className="font-semibold">{r.label}</div>{r.why && <div className="mt-0.5 text-xs leading-snug text-stone-500">{r.why}</div>}<div className="mt-0.5 text-[11px] text-stone-400">{r.note}</div></div>,
                  <span key="v" className="whitespace-nowrap tabular-nums">{fmtVal(r)} <span className="text-xs text-stone-500">{r.unit === "on/off" ? "" : r.unit}</span></span>,
                  <span key="r" className={cx("whitespace-nowrap tabular-nums", diff ? "rounded-full bg-gold-100 px-2 py-0.5 font-semibold text-brand-800 ring-1 ring-gold-300" : "text-stone-500")}>{fmtRec(r)}</span>,
                  <Badge key="s" tone={STATUS_TONE[r.status]}>{r.status === "stated" ? "Stated by MOS" : r.status === "pending" ? "Pending approval" : "Approved"}</Badge>,
                  <Button key="e" size="sm" variant="ghost" onClick={() => { setEdit(r); setVal(r.value); setApproved(false); }}>Edit</Button>,
                ];
              })}
            />
          </Card>
        </section>
      ))}
      <Card className="p-5">
        <h2 className="mb-1 font-bold">Rule preview</h2>
        <p className="mb-3 text-sm text-stone-600">What sample bookings cost the member and pay the hotel under the current rules. Membership value is the share of the fee behind the points used.</p>
        <Table
          head={["Booking", "Points", "Cash", "Membership value", "Hotel payout", "Margin"]}
          rows={lines.map((l) => [l.label, pts(l.points), l.cash ? inr(l.cash) : "—", inr(l.value), inr(l.cost), <b key="m" className={l.margin < 0 ? "text-rose-700" : "text-emerald-700"}>{inr(l.margin)}</b>])}
        />
      </Card>
      <Card className="p-5">
        <h2 className="mb-1 font-bold">Peak calendar</h2>
        <p className="mb-3 text-sm text-stone-600">Nights in these ranges use {rule(s, "peak_points_pct")}% of normal points and pay hotels {inr(rule(s, "peak_payout"))}. {rule(s, "peak_enabled") ? "" : "Peak pricing is switched off."}</p>
        <Table
          head={["Period", "City", "Nights", ""]}
          rows={s.peaks.map((p) => [
            <b key="n">{p.name.en}</b>,
            p.cityId === "all" ? "All cities" : CITIES.find((c) => c.id === p.cityId)?.name.en,
            `${fmtDate(p.from)} → ${fmtDate(p.to)}`,
            p.confirmed ? <Badge key="c" tone="emerald">Dates confirmed</Badge> : <Badge key="c" tone="amber">Approximate, check panchang</Badge>,
          ])}
        />
      </Card>
      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit?.label ?? ""}>
        {edit && (
          <div className="space-y-4">
            {edit.unit === "on/off" ? (
              <Field label="Setting">
                <select className={inputCls} value={val} onChange={(e) => setVal(Number(e.target.value))}>
                  <option value={1}>On</option>
                  <option value={0}>Off</option>
                </select>
              </Field>
            ) : (
              <Field label={`Value (${edit.unit})`}>
                <input type="number" className={inputCls} value={val} onChange={(e) => setVal(Number(e.target.value))} />
              </Field>
            )}
            {edit.recommended !== undefined && edit.recommended !== val && (
              <button className="text-sm font-semibold text-brand-700 underline underline-offset-2" onClick={() => setVal(edit.recommended!)}>Use recommended: {fmtRec(edit)}</button>
            )}
            {edit.why && <p className="text-sm text-stone-600">{edit.why}</p>}
            {edit.status === "pending" && (
              <label className="flex items-start gap-2 text-sm">
                <input type="checkbox" className="mt-1" checked={approved} onChange={(e) => setApproved(e.target.checked)} />
                <span>MOS has approved this rule in writing. Mark it approved.</span>
              </label>
            )}
            <p className="text-xs text-stone-500">In production, activating a rule also needs a second Admin to approve (Section 5).</p>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setEdit(null)}>Cancel</Button>
              <Button
                onClick={() => {
                  act((d) => {
                    const r = d.rules.find((x) => x.key === edit.key)!;
                    const old = r.value;
                    r.value = val;
                    if (approved) r.status = "approved";
                    d.ruleVersion += 1;
                    auditLog(d, ADMIN, `Rule "${r.label}" ${old} → ${val}${approved ? ", marked approved" : ""} (v${d.ruleVersion})`);
                  });
                  setEdit(null);
                }}
              >
                Save
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

const SLIDERS: { k: keyof Assumptions; label: string; min: number; max: number; step: number; fmt: (n: number) => string; hint: string }[] = [
  { k: "usedPct", label: "Points used before expiry", min: 30, max: 100, step: 5, fmt: (n) => `${n}%`, hint: "The rest expire unused" },
  { k: "singleShare", label: "Nights booked as single-night stays", min: 0, max: 100, step: 5, fmt: (n) => `${n}%`, hint: "Darshan-and-go trips" },
  { k: "peakShare", label: "Nights on peak dates", min: 0, max: 50, step: 5, fmt: (n) => `${n}%`, hint: "Melas, festivals, holidays" },
  { k: "thirdShare", label: "Nights with a third guest", min: 0, max: 50, step: 5, fmt: (n) => `${n}%`, hint: "Adds cash margin" },
  { k: "gatewayPct", label: "Payment gateway fee", min: 0, max: 3, step: 0.25, fmt: (n) => `${n}%`, hint: "On the amount charged, incl. GST" },
  { k: "servicePerMember", label: "SMS, WhatsApp, support, hosting", min: 0, max: 1500, step: 50, fmt: (n) => inr(n), hint: "Per member per year" },
];

export function Economics() {
  const { s, act } = useStore();
  const [a, setA] = useState<Assumptions>(DEFAULT_ASSUMPTIONS);
  const all = plans(s);
  const [pick, setPick] = useState("live");
  const p = all.find((x) => x.key === pick) ?? all[0];
  const r = run(p, a);
  const w = worstCase(p, a);
  const be = breakEvenUse(p, a);
  const parts = [
    { label: "Hotel payouts", v: r.hotel, c: "bg-stone-400" },
    { label: "Gateway and service", v: r.costs, c: "bg-gold-400" },
    { label: r.contribution >= 0 ? "Contribution" : "Loss", v: Math.abs(r.contribution), c: r.contribution >= 0 ? "bg-brand-700" : "bg-rose-600" },
  ];
  const scale = Math.max(p.price + Math.max(0, r.thirdNet), r.hotel + r.costs);
  const applyRecommended = () =>
    act((d) => {
      for (const [k, v] of [["single_night_points", 1500], ["consecutive_points", 1500], ["gap_nights", 0]] as const) {
        const x = d.rules.find((y) => y.key === k)!;
        x.value = v;
        x.status = "approved";
      }
      d.ruleVersion += 1;
      auditLog(d, ADMIN, `Set the decided booking rates (flat 1,500 points, gap rule off), v${d.ruleVersion}`);
    });
  const restoreStated = () =>
    act((d) => {
      for (const [k, v, st] of [["single_night_points", 1000, "stated"], ["consecutive_points", 2000, "stated"], ["gap_nights", 1, "pending"]] as const) {
        const x = d.rules.find((y) => y.key === k)!;
        x.value = v;
        x.status = st;
      }
      d.ruleVersion += 1;
      auditLog(d, ADMIN, `Restored MOS stated booking rates, v${d.ruleVersion}`);
    });
  return (
    <div className="space-y-6">
      <PageTitle title="Membership economics" sub="What one membership earns after hotel payouts and running costs. Change the assumptions to test a plan before changing any rule. Figures exclude GST." />
      <div className="flex flex-wrap gap-2">
        {all.map((x) => (
          <button key={x.key} onClick={() => setPick(x.key)} className={cx("rounded-full px-4 py-2 text-sm font-medium transition", pick === x.key ? "bg-brand-800 text-gold-100" : "bg-white text-stone-700 ring-1 ring-stone-200 hover:ring-gold-300")}>
            {x.label}
          </button>
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <Stat label="Membership fee" value={inr(p.price)} sub={`${pts(p.points)} points`} />
            <Stat label="Nights delivered" value={r.nights.toFixed(1)} sub={`At ${a.usedPct}% of points used`} />
            <Stat label="Contribution" value={inr(Math.round(r.contribution))} tone={r.contribution < 0 ? "rose" : "brand"} sub={`${r.marginPct.toFixed(0)}% of the fee`} />
            <Stat label="Worst case" value={inr(Math.round(w.contribution))} tone={w.contribution < 0 ? "rose" : "brand"} sub={`Every point used, ${w.nights.toFixed(1)} nights`} />
          </div>
          <Card className="p-5">
            <h2 className="font-bold">Where the fee goes</h2>
            <p className="text-xs text-stone-500">Per membership, typical member{r.thirdNet > 0 ? `, plus ${inr(Math.round(r.thirdNet))} margin on third-guest charges` : ""}</p>
            <div className="mt-4 flex h-10 overflow-hidden rounded-xl bg-stone-100">
              {parts.map((x) => (
                <div key={x.label} className={cx("h-full transition-all duration-500", x.c)} style={{ width: `${(x.v / scale) * 100}%` }} title={`${x.label}: ${inr(Math.round(x.v))}`} />
              ))}
            </div>
            <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm">
              {parts.map((x) => <li key={x.label} className="flex items-center gap-2"><span className={cx("h-2.5 w-2.5 rounded-full", x.c)} />{x.label} <b className="tabular-nums">{inr(Math.round(x.v))}</b></li>)}
            </ul>
            <p className="mt-4 text-sm text-stone-600">
              {be === null
                ? "On this night mix the plan makes money even if members use every point. Check the worst case above for members who book only the cheapest nights."
                : `This plan stops making money once members use more than ${be.toFixed(0)}% of their points on the night mix above.`}
            </p>
          </Card>
          <Card className="p-5">
            <h2 className="mb-1 font-bold">Plans side by side</h2>
            <p className="mb-3 text-xs text-stone-500">Same assumptions for every plan.</p>
            <Table
              head={["Plan", "Most nights", "Typical", "Worst case"]}
              rows={all.map((x) => {
                const rr = run(x, a);
                const ww = worstCase(x, a);
                return [
                  <button key="n" className={cx("text-left font-semibold", x.key === pick && "text-brand-700")} onClick={() => setPick(x.key)}>{x.label}</button>,
                  Math.floor(x.points / Math.min(x.single, x.consecutive)),
                  <span key="t" className={rr.contribution < 0 ? "text-rose-700" : ""}>{inr(Math.round(rr.contribution))} · {rr.marginPct.toFixed(0)}%</span>,
                  <b key="w" className={ww.contribution < 0 ? "text-rose-700" : "text-emerald-700"}>{inr(Math.round(ww.contribution))}</b>,
                ];
              })}
            />
            <p className="mt-3 text-xs text-stone-500">Unused points that expire stay with MOS. How that revenue is recognized, and how membership and stays are taxed, is for the CA to confirm (Decision 15).</p>
          </Card>
        </div>
        <Card className="h-fit p-5">
          <h2 className="font-bold">Assumptions</h2>
          <p className="mb-4 text-xs text-stone-500">Sample values. Replace them with real data after launch.</p>
          <div className="space-y-5">
            {SLIDERS.map((x) => (
              <label key={x.k} className="block">
                <div className="flex items-baseline justify-between gap-2 text-sm"><span className="font-medium text-stone-700">{x.label}</span><b className="tabular-nums text-brand-800">{x.fmt(a[x.k])}</b></div>
                <input type="range" className="mt-1.5 w-full accent-[#143b21]" min={x.min} max={x.max} step={x.step} value={a[x.k]} onChange={(e) => setA((v) => ({ ...v, [x.k]: Number(e.target.value) }))} />
                <div className="text-[11px] text-stone-500">{x.hint}</div>
              </label>
            ))}
            <Button variant="ghost" size="sm" onClick={() => setA(DEFAULT_ASSUMPTIONS)}>Reset assumptions</Button>
          </div>
          <div className="mt-6 space-y-2 border-t border-stone-100 pt-5">
            <p className="text-xs text-stone-600">MOS adopted the flat 1,500 points a night on 22 Dec 2026. To show the owner the difference, switch the whole demo back to the v1.3 rates and then return.</p>
            <Button className="w-full" variant="secondary" onClick={restoreStated}>Show v1.3 rates in the demo</Button>
            <Button className="w-full" onClick={applyRecommended}>Back to decided rates</Button>
          </div>
        </Card>
      </div>
    </div>
  );
}

export function Members() {
  const { s, act } = useStore();
  const run = useRunAct();
  const [adj, setAdj] = useState(false);
  const [delta, setDelta] = useState(500);
  const [reason, setReason] = useState("");
  const [checker, setChecker] = useState("");
  const [offline, setOffline] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const m = s.member;
  const others = Array.from(new Set(s.payments.map((p) => p.memberName))).filter((n) => n !== m.name);
  return (
    <div className="space-y-6">
      <PageTitle title="Members & points" />
      <Card className="p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="text-lg font-bold">{m.name} <Badge tone="brand">Demo member</Badge></div>
            <div className="text-sm text-stone-600">{m.phone} · {m.email}</div>
            <div className="mt-1 text-sm">
              {m.membership ? <>Membership {m.membership.status} · {fmtDate(m.membership.start)} to {fmtDate(m.membership.end)}</> : "No membership"}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => setOffline(true)}>Record offline payment</Button>
            <Button onClick={() => { setAdj(true); setErr(null); }}>Manual adjustment</Button>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
          <Stat label="Available" value={pts(available(s))} tone="brand" />
          <Stat label="On hold" value={pts(heldPoints(s))} tone="amber" />
          <Stat label="Lots" value={s.lots.length} />
          <Stat label="Ledger entries" value={s.ledger.length} />
        </div>
      </Card>
      <div>
        <h2 className="mb-2 font-bold">Points ledger</h2>
        <p className="mb-2 text-xs text-stone-500">Entries are never edited or deleted. Corrections are new entries.</p>
        <Card>
          <Table
            head={["When", "Type", "Points", "Ref", "Note", "By"]}
            rows={s.ledger.map((e) => [
              <span key="w" className="whitespace-nowrap text-xs">{e.ts.replace("T", " ").slice(0, 16)}</span>,
              e.type,
              <span key="p" className={cx("font-semibold tabular-nums", e.points > 0 ? "text-emerald-700" : e.points < 0 ? "text-rose-700" : "")}>{e.points > 0 ? "+" : ""}{pts(e.points)}</span>,
              <span key="r" className="font-mono text-xs">{e.ref}</span>,
              <span key="n" className="text-xs">{e.note}</span>,
              <span key="a" className="text-xs">{e.actor}</span>,
            ])}
            empty="No points activity yet. Buy a membership on the Member site."
          />
        </Card>
      </div>
      <div>
        <h2 className="mb-2 font-bold">Referrals</h2>
        <p className="mb-2 text-xs text-stone-500">One level only. Free nights are added after the friend&apos;s refund window closes.</p>
        <Card>
          <Table
            head={["Joined", "New member", "Invited by", "Code", "Free nights", "Status"]}
            rows={s.referrals.map((r) => [
              fmtDate(r.joined), r.friendName, r.byName, <span key="c" className="font-mono text-xs">{r.code}</span>,
              r.status === "waiting" ? `Due ${fmtDate(r.due)}` : r.status === "cancelled" ? "None" : `${r.friendName}: ${r.gaveFriend}, ${r.byName}: ${r.gaveOwner}`,
              <Badge key="s" tone={r.status === "done" ? "emerald" : r.status === "waiting" ? "amber" : "stone"}>{r.status}</Badge>,
            ])}
            empty="No one has joined with a friend's code yet."
          />
        </Card>
      </div>
      <div>
        <h2 className="mb-2 font-bold">Other members (sample)</h2>
        <Card className="p-4 text-sm text-stone-700">{others.join(" · ")}</Card>
      </div>

      <Modal open={adj} onClose={() => setAdj(false)} title="Manual points adjustment">
        <div className="space-y-3">
          <Field label="Points (+ to add, − to remove)"><input type="number" className={inputCls} value={delta} onChange={(e) => setDelta(Number(e.target.value))} /></Field>
          <Field label="Reason (mandatory)"><input className={inputCls} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Goodwill for hotel failure on MOS-00012" /></Field>
          <Field label="Approved by (second Admin)" hint="Maker-checker: the person approving must be different from you."><input className={inputCls} value={checker} onChange={(e) => setChecker(e.target.value)} placeholder="e.g. Finance Admin" /></Field>
          {err && <Notice tone="rose">{err}</Notice>}
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setAdj(false)}>Cancel</Button>
            <Button
              disabled={!reason.trim() || !checker.trim() || delta === 0}
              onClick={() => {
                if (delta < 0 && -delta > available(s)) return setErr("Cannot remove more than the available balance.");
                act((d) => adjustPoints(d, delta, reason.trim(), ADMIN, checker.trim()));
                setAdj(false);
                setReason("");
                setChecker("");
              }}
            >
              Submit adjustment
            </Button>
          </div>
        </div>
      </Modal>
      <Modal open={offline} onClose={() => setOffline(false)} title="Record offline payment">
        <p className="mb-3 text-sm text-stone-600">For cash or bank transfer received outside the gateway. Creates the same invoice and points as an online payment. Proof upload is required in the real system.</p>
        {err && <div className="mb-3"><Notice tone="rose">{err}</Notice></div>}
        <div className="grid gap-2">
          {(["membership", "renewal", "topup"] as const).map((p) => (
            <Button key={p} variant="secondary" onClick={() => {
              const r = run((d) => purchase(d, p, "Offline"));
              if (r.err) setErr(r.err); else { setErr(null); setOffline(false); }
            }}>
              {p === "membership" ? "New membership" : p === "renewal" ? "Renewal" : "Top-up"} for {m.name}
            </Button>
          ))}
        </div>
      </Modal>
    </div>
  );
}

export function Hotels() {
  const { s, act } = useStore();
  return (
    <div>
      <PageTitle title="Hotels" sub="Approve, suspend and review partner properties. Instant confirmation is for hotels that guarantee their committed rooms in the agreement." />
      <Card>
        <Table
          head={["Hotel", "City", "Rooms / night", "Confirmation", "Rating", "Failures", "Status", ""]}
          rows={s.hotels.map((h) => [
            <div key="n"><div className="font-semibold">{h.name.en}</div><div className="text-xs text-stone-500">{h.area.en} · {h.phone}</div></div>,
            CITIES.find((c) => c.id === h.cityId)!.name.en,
            h.rooms.map((r) => `${r.name.en}: ${r.allotment}`).join(", "),
            <button
              key="c"
              className={cx("rounded-full px-2.5 py-1 text-xs font-semibold ring-1", h.confirmMode === "instant" ? "bg-emerald-50 text-emerald-800 ring-emerald-200" : "bg-white text-stone-700 ring-stone-200")}
              onClick={() => act((d) => { const x = d.hotels.find((y) => y.id === h.id)!; x.confirmMode = x.confirmMode === "instant" ? "request" : "instant"; auditLog(d, ADMIN, `${h.name.en}: confirmation set to ${x.confirmMode}`); })}
              title="Click to switch"
            >
              {h.confirmMode === "instant" ? "Instant (guaranteed)" : "On request"}
            </button>,
            <span key="r" className="whitespace-nowrap">★ {h.rating.avg.toFixed(1)} <span className="text-xs text-stone-500">({h.rating.count})</span></span>,
            <span key="f" className={cx("tabular-nums", (h.failures ?? 0) >= 3 ? "font-bold text-rose-700" : "")}>{h.failures ?? 0}{(h.failures ?? 0) >= 3 ? " · review" : ""}</span>,
            <Badge key="s" tone={h.status === "active" ? "emerald" : h.status === "under_review" ? "amber" : "rose"}>{h.status.replace("_", " ")}</Badge>,
            <div key="a" className="flex gap-2">
              {h.status !== "active" && <Button size="sm" onClick={() => act((d) => { d.hotels.find((x) => x.id === h.id)!.status = "active"; auditLog(d, ADMIN, `Approved hotel ${h.name.en}`); })}>Approve</Button>}
              {h.status === "active" && <Button size="sm" variant="danger" onClick={() => act((d) => { d.hotels.find((x) => x.id === h.id)!.status = "suspended"; auditLog(d, ADMIN, `Suspended hotel ${h.name.en}`); })}>Suspend</Button>}
            </div>,
          ])}
        />
      </Card>
    </div>
  );
}

export function Payments() {
  const { s } = useStore();
  const [recon, setRecon] = useState<null | { ok: number; flagged: number }>(null);
  return (
    <div>
      <PageTitle
        title="Payments"
        sub="Membership, renewal, top-up, booking charges and refunds"
        right={<Button variant="secondary" onClick={() => setRecon({ ok: s.payments.length, flagged: 0 })}>Run reconciliation</Button>}
      />
      {recon && <div className="mb-4"><Notice tone="emerald">Reconciliation against gateway settlement: {recon.ok} matched, {recon.flagged} flagged. (Simulated)</Notice></div>}
      <Card>
        <Table
          head={["Date", "Member", "Type", "Amount", "GST", "Total", "Method", "Invoice", "Status"]}
          rows={s.payments.map((p) => [
            <span key="d" className="whitespace-nowrap text-xs">{fmtDate(p.ts.slice(0, 10))}</span>,
            p.memberName,
            p.type.replace("_", " "),
            inr(p.amount),
            inr(p.gst),
            <b key="t">{inr(p.total)}</b>,
            p.method,
            <span key="i" className="font-mono text-xs">{p.invoiceNo}</span>,
            <Badge key="s" tone={p.status === "success" ? "emerald" : p.status === "refunded" ? "sky" : "rose"}>{p.status}</Badge>,
          ])}
        />
      </Card>
    </div>
  );
}

export function Settlement() {
  const { s, act } = useStore();
  const [paid, setPaid] = useState<Record<string, string>>({});
  const rows = s.hotels
    .map((h) => {
      const done = s.bookings.filter((b) => b.hotelId === h.id && settles(b));
      const stays = done.filter((b) => b.status === "completed").length;
      const deductions = done.reduce((a, b) => a + payoutFor(s, b).deduction, 0);
      return { h, n: done.length, stays, deductions, total: done.reduce((a, b) => a + payoutFor(s, b).total, 0) };
    })
    .filter((r) => r.n > 0);
  return (
    <div>
      <PageTitle title="Hotel settlement" sub={`Payout for this ${rule(s, "settlement_cycle_days")}-day cycle: completed stays, the hotel's share of late cancellations and no-shows, less any hotel-failure deductions. MOS pays by bank transfer and records the reference.`} />
      <Card>
        <Table
          head={["Hotel", "Lines", "Deductions", "Payout", "Status"]}
          rows={rows.map((r) => [
            r.h.name.en,
            `${r.n} (${r.stays} stays)`,
            r.deductions ? <span key="d" className="text-rose-700">−{inr(r.deductions)}</span> : "—",
            <b key="t">{inr(r.total)}</b>,
            paid[r.h.id] ? (
              <Badge key="p" tone="emerald">Paid · {paid[r.h.id]}</Badge>
            ) : (
              <Button key="b" size="sm" onClick={() => {
                const ref = `UTR${Math.floor(100000000 + Math.random() * 899999999)}`;
                setPaid((x) => ({ ...x, [r.h.id]: ref }));
                act((d) => auditLog(d, ADMIN, `Marked settlement paid for ${r.h.name.en}: ${inr(r.total)}, ref ${ref}`));
              }}>Mark paid</Button>
            ),
          ])}
        />
      </Card>
    </div>
  );
}

export function Audit() {
  const { s } = useStore();
  return (
    <div>
      <PageTitle title="Activity log" sub="Every change to money, points, bookings, rules and hotels" />
      <Card>
        <Table head={["When", "Who", "What"]} rows={s.audit.map((a) => [<span key="w" className="whitespace-nowrap text-xs">{a.ts.replace("T", " ").slice(0, 16)}</span>, a.actor, a.action])} />
      </Card>
      <p className="mt-2 text-xs text-stone-500">Generated {nowTs(s).replace("T", " ")}</p>
    </div>
  );
}

export function Support() {
  const { s, act } = useStore();
  const [reply, setReply] = useState<Record<string, string>>({});
  const tone = { open: "amber", in_progress: "sky", resolved: "emerald" } as const;
  return (
    <div>
      <PageTitle title="Support" sub="Member requests from the Help page. Replies go to the member by SMS, WhatsApp and in-app." />
      {!s.tickets.length && <Notice tone="sky">No requests yet. Raise one from Member site → Help.</Notice>}
      <div className="grid gap-3">
        {s.tickets.map((k) => (
          <Card key={k.id} className="p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2"><span className="font-mono text-sm font-bold">{k.id}</span><Badge tone={tone[k.status]}>{k.status.replace("_", " ")}</Badge></div>
                <div className="mt-1 font-semibold">{k.subject}</div>
                <div className="text-xs text-stone-500">{k.from ?? s.member.name} · {k.category}{k.bookingId ? ` · ${k.bookingId}` : ""} · {k.ts.replace("T", " ").slice(0, 16)}</div>
              </div>
              <select
                className="rounded-full border border-gold-300 bg-white px-3 py-1.5 text-sm"
                value={k.status}
                onChange={(e) => act((d) => { const x = d.tickets.find((y) => y.id === k.id)!; x.status = e.target.value as typeof k.status; auditLog(d, ADMIN, `${k.id} marked ${x.status}`); })}
                aria-label="Ticket status"
              >
                <option value="open">Open</option>
                <option value="in_progress">In progress</option>
                <option value="resolved">Resolved</option>
              </select>
            </div>
            <p className="mt-3 rounded-xl bg-ivory p-3 text-sm text-stone-700">{k.message}</p>
            {k.replies.map((r, i) => <p key={i} className="mt-2 text-sm"><b>{r.from}:</b> {r.text}</p>)}
            <div className="mt-3 flex gap-2">
              <input className={inputCls} placeholder="Write a reply" value={reply[k.id] ?? ""} onChange={(e) => setReply((x) => ({ ...x, [k.id]: e.target.value }))} />
              <Button
                disabled={!(reply[k.id] ?? "").trim()}
                onClick={() => {
                  const text = (reply[k.id] ?? "").trim();
                  act((d) => {
                    const x = d.tickets.find((y) => y.id === k.id)!;
                    x.replies.push({ ts: nowTs(d), from: "MOS Support", text });
                    if (x.status === "open") x.status = "in_progress";
                    auditLog(d, OPS, `Replied to ${k.id}`);
                  });
                  setReply((x) => ({ ...x, [k.id]: "" }));
                }}
              >
                Reply
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
