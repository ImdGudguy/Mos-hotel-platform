"use client";
import type { ReactNode } from "react";
import { useState } from "react";
import { useRunAct, useStore } from "@/lib/store";
import { CITIES } from "@/lib/data";
import { adjustPoints, auditLog, available, escalate, fmtDate, heldPoints, inr, nowTs, payoutFor, priceStay, pts, purchase, setBookingStatus } from "@/lib/engine";
import { go } from "@/lib/router";
import { Badge, Button, Card, cx, Field, inputCls, Modal, Notice, PageTitle, Stat, StatusBadge, Table } from "@/components/ui";
import type { Booking, BookingStatus, Rule, RuleStatus } from "@/lib/types";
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
  const memberships = s.payments.filter((p) => p.type === "membership" || p.type === "renewal").length;
  const pending = s.bookings.filter((b) => b.status === "pending");
  const overdue = pending.filter((b) => b.escalated);
  // Sample liability: points sold to sample members minus points they have used, plus the demo member's wallet.
  const othersSold = s.payments.filter((p) => p.memberName !== s.member.name).reduce((a, p) => a + (p.type === "topup" ? 5000 : p.type === "membership" || p.type === "renewal" ? 15000 : 0), 0);
  const othersUsed = s.bookings.filter((b) => b.memberId !== "me" && !["rejected", "auto_cancelled", "cancelled"].includes(b.status)).reduce((a, b) => a + b.points, 0);
  const liability = othersSold - othersUsed + available(s) + heldPoints(s);
  const payoutDue = s.bookings.filter((b) => b.status === "completed").reduce((a, b) => a + payoutFor(s, b).total, 0);
  const byCity = CITIES.map((c) => ({ c, n: s.bookings.filter((b) => s.hotels.find((h) => h.id === b.hotelId)?.cityId === c.id).length }));
  const max = Math.max(1, ...byCity.map((x) => x.n));
  const weeks = Array.from({ length: 6 }, (_, i) => {
    const start = addD(s.today, -7 * (6 - i) + 1);
    const total = s.payments
      .filter((p) => ["membership", "renewal", "topup"].includes(p.type) && p.status !== "failed")
      .filter((p) => { const d = diffDays(start, p.ts.slice(0, 10)); return d >= 0 && d < 7; })
      .reduce((a, p) => a + p.amount, 0);
    return { start, total };
  });
  const maxWeek = Math.max(1, ...weeks.map((w) => w.total));
  const groups: { k: string; label: string; c: string; st: BookingStatus[] }[] = [
    { k: "p", label: "Awaiting hotel", c: "#c9a25a", st: ["pending"] },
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
              <Button size="sm" variant="danger" onClick={() => setFailId(b.id)}>Report hotel failure</Button>
            </BookingRow>
          ))}
        </div>
      </section>
      <Modal open={!!failId} onClose={() => setFailId(null)} title="Report hotel failure">
        <p className="text-sm text-stone-700">The hotel could not host a confirmed guest. The prototype restores the member's points and refunds any cash charge. Rebooking and compensation follow the hotel-failure policy (Decision 17, pending).</p>
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setFailId(null)}>Back</Button>
          <Button variant="danger" onClick={() => { act((d) => setBookingStatus(d, failId!, "hotel_failure", OPS, "Hotel could not host guest")); setFailId(null); }}>Confirm hotel failure</Button>
        </div>
      </Modal>
    </div>
  );
}

const STATUS_TONE: Record<RuleStatus, "emerald" | "amber" | "sky"> = { stated: "sky", pending: "amber", approved: "emerald" };

export function Rules() {
  const { s, act } = useStore();
  const [edit, setEdit] = useState<Rule | null>(null);
  const [val, setVal] = useState(0);
  const [approved, setApproved] = useState(false);
  const preview = [1, 2, 3].map((n) => ({ n, ...priceStay(s, n, 3, 2) }));
  return (
    <div className="space-y-6">
      <PageTitle title="Rules" sub={`Every price, points value and deadline in one place. Rule version ${s.ruleVersion}. Bookings keep the version they were made under.`} />
      <Notice>
        <b>Pending</b> rules are drafts from requirement v1.3. They need written approval from MOS before going live in production (Section 18).
      </Notice>
      <Card>
        <Table
          head={["Rule", "Value", "Status", "Reference", ""]}
          rows={s.rules.map((r) => [
            <span key="l" className="font-semibold">{r.label}</span>,
            <span key="v" className="tabular-nums">{r.value.toLocaleString("en-IN")} <span className="text-xs text-stone-500">{r.unit}</span></span>,
            <Badge key="s" tone={STATUS_TONE[r.status]}>{r.status === "stated" ? "Stated by MOS" : r.status === "pending" ? "Pending approval" : "Approved"}</Badge>,
            <span key="n" className="text-xs text-stone-500">{r.note}</span>,
            <Button key="e" size="sm" variant="ghost" onClick={() => { setEdit(r); setVal(r.value); setApproved(false); }}>Edit</Button>,
          ])}
        />
      </Card>
      <Card className="p-5">
        <h2 className="mb-1 font-bold">Rule preview</h2>
        <p className="mb-3 text-sm text-stone-600">What a 3-guest booking costs under the current rules.</p>
        <Table
          head={["Nights", "Points", "3rd guest charge", "Hotel payout"]}
          rows={preview.map((p) => [p.n, pts(p.points), inr(p.cash), inr(p.n * (s.rules.find((r) => r.key === "hotel_payout")!.value + s.rules.find((r) => r.key === "third_guest_payout")!.value))])}
        />
      </Card>
      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit?.label ?? ""}>
        {edit && (
          <div className="space-y-4">
            <Field label={`Value (${edit.unit})`}>
              <input type="number" className={inputCls} value={val} onChange={(e) => setVal(Number(e.target.value))} />
            </Field>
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
      <PageTitle title="Hotels" sub="Approve, suspend and review partner properties" />
      <Card>
        <Table
          head={["Hotel", "City", "Rooms / night", "Status", ""]}
          rows={s.hotels.map((h) => [
            <div key="n"><div className="font-semibold">{h.name.en}</div><div className="text-xs text-stone-500">{h.area.en} · {h.phone}</div></div>,
            CITIES.find((c) => c.id === h.cityId)!.name.en,
            h.rooms.map((r) => `${r.name.en}: ${r.allotment}`).join(", "),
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
      const done = s.bookings.filter((b) => b.hotelId === h.id && b.status === "completed");
      return { h, n: done.length, total: done.reduce((a, b) => a + payoutFor(s, b).total, 0) };
    })
    .filter((r) => r.n > 0);
  return (
    <div>
      <PageTitle title="Hotel settlement" sub="Payout for completed stays this cycle. MOS pays by bank transfer and records the reference." />
      <Card>
        <Table
          head={["Hotel", "Completed stays", "Payout", "Status"]}
          rows={rows.map((r) => [
            r.h.name.en,
            r.n,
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
                <div className="text-xs text-stone-500">{s.member.name} · {k.category}{k.bookingId ? ` · ${k.bookingId}` : ""} · {k.ts.replace("T", " ").slice(0, 16)}</div>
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
