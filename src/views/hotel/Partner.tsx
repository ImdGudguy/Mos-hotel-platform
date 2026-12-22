"use client";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { addDays, fmtDate, inr, instantFor, payoutFor, peakOn, roomsLeft, rule, setBookingStatus, settles } from "@/lib/engine";
import { Badge, Button, Card, cx, Field, HotelArt, inputCls, Modal, Notice, PageTitle, StatusBadge, Table } from "@/components/ui";
import { Ico } from "@/components/art";
import type { Booking } from "@/lib/types";

function HotelPicker() {
  const { s, act, t, b } = useStore();
  return (
    <Field label={t("hp_hotel")} hint="Prototype only: a real hotel login sees only its own property.">
      <select className={inputCls} value={s.activeHotelId} onChange={(e) => act((d) => void (d.activeHotelId = e.target.value))}>
        {s.hotels.filter((h) => h.status === "active").map((h) => <option key={h.id} value={h.id}>{b(h.name)}</option>)}
      </select>
    </Field>
  );
}

function HotelHeader() {
  const { s, act, t, b } = useStore();
  const h = s.hotels.find((x) => x.id === s.activeHotelId)!;
  const mine = s.bookings.filter((x) => x.hotelId === h.id);
  const pending = mine.filter((x) => x.status === "pending").length;
  const arrivals = mine.filter((x) => ["confirmed", "checked_in"].includes(x.status) && x.checkIn <= s.today && x.checkOut > s.today).length;
  const due = mine.filter(settles).reduce((a, x) => a + payoutFor(s, x).total, 0);
  return (
    <div className="relative -mx-4 mb-6 overflow-hidden sm:mx-0 sm:rounded-3xl">
      <HotelArt hotel={h} className="absolute inset-0" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#0b2012]/92 via-[#0f2c19]/70 to-[#0f2c19]/30" />
      <div className="relative p-5 text-white sm:p-7">
        {s.staff?.hotelId === h.id ? <h1 className="text-3xl sm:text-4xl">{b(h.name)}</h1> : <><label className="block max-w-xs">
          <span className="mb-1 block text-xs font-semibold text-white/70">{t("hp_hotel")}</span>
          <select className="w-full rounded-xl border-0 bg-white/15 px-3 py-2 text-base font-bold text-white [&>option]:text-stone-900" value={s.activeHotelId} onChange={(e) => act((d) => void (d.activeHotelId = e.target.value))}>
            {s.hotels.filter((x) => x.status === "active").map((x) => <option key={x.id} value={x.id}>{b(x.name)}</option>)}
          </select>
        </label>
        <p className="mt-1 text-xs text-white/60">Prototype only: a real hotel login sees only its own property.</p></>}
        <div className="mt-5 grid grid-cols-3 gap-2 sm:max-w-lg sm:gap-3">
          {[
            { n: String(pending), l: t("hp_requests"), icon: "clock", hot: pending > 0 },
            { n: String(arrivals), l: t("hp_arrivals"), icon: "bed", hot: false },
            { n: inr(due), l: t("hp_due"), icon: "card", hot: false },
          ].map((x) => (
            <div key={x.l} className={cx("rounded-2xl p-3", x.hot ? "bg-gold-400/25 ring-1 ring-gold-300/60" : "bg-white/10")}>
              <Ico name={x.icon} className="h-4 w-4 text-white/80" />
              <div className="mt-1 text-xl font-extrabold tabular-nums sm:text-2xl">{x.n}</div>
              <div className="line-clamp-2 text-xs leading-tight text-white/75">{x.l}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function GuestLine({ bk }: { bk: Booking }) {
  const { s, t, b } = useStore();
  const h = s.hotels.find((x) => x.id === bk.hotelId)!;
  const room = h.rooms.find((r) => r.id === bk.roomTypeId)!;
  return (
    <div>
      <div className="font-semibold">{bk.guestName} <span className="font-mono text-xs text-stone-500">{bk.id}</span></div>
      <div className="text-sm text-stone-600">
        {fmtDate(bk.checkIn, s.lang)} → {fmtDate(bk.checkOut, s.lang)} · {bk.nights} {bk.nights > 1 ? t("nights") : t("night")} · {b(room.name)} · {bk.guests} {t("guests")}
      </div>
    </div>
  );
}

export function PartnerHome() {
  const { s, act, t, b } = useStore();
  const [rejecting, setRejecting] = useState<string | null>(null);
  const [reason, setReason] = useState("No room available");
  const mine = s.bookings.filter((x) => x.hotelId === s.activeHotelId);
  const requests = mine.filter((x) => x.status === "pending").sort((a, b) => a.checkIn.localeCompare(b.checkIn));
  const today = mine.filter((x) => (x.status === "confirmed" && x.checkIn === s.today) || x.status === "checked_in" || (x.status === "confirmed" && x.checkIn < s.today && x.checkOut >= s.today));
  const upcoming = mine.filter((x) => x.status === "confirmed" && x.checkIn > s.today).sort((a, b) => a.checkIn.localeCompare(b.checkIn));
  const hotelActor = "Hotel staff";

  return (
    <div className="space-y-8">
      <div><HotelHeader /></div>

      <section>
        <PageTitle title={t("hp_requests")} sub={t("hp_respondBy")} />
        {instantFor(s, s.hotels.find((x) => x.id === s.activeHotelId)!) && (
          <div className="mb-3"><Notice tone="emerald">{b({ en: "Your committed rooms are guaranteed to MOS, so bookings inside them arrive already confirmed. Requests here are only for rooms beyond your commitment.", hi: "आपके तय कमरे MOS के लिए पक्के हैं, इसलिए उनकी बुकिंग पहले से कन्फर्म आती है। यहां सिर्फ तय कमरों से ज़्यादा के अनुरोध आते हैं।" })}</Notice></div>
        )}
        {!requests.length && <Notice tone="sky">{t("hp_noRequests")}</Notice>}
        <div className="grid gap-3">
          {requests.map((bk) => (
            <Card key={bk.id} className={cx("p-4", bk.escalated && "border-rose-300")}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <GuestLine bk={bk} />
                <div className="flex gap-2">
                  <Button variant="danger" size="sm" onClick={() => setRejecting(bk.id)}>{t("hp_reject")}</Button>
                  <Button variant="success" size="sm" onClick={() => act((d) => setBookingStatus(d, bk.id, "confirmed", hotelActor))}>{t("hp_accept")}</Button>
                </div>
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {bk.escalated && <Badge tone="rose">{t("hp_escalated")}</Badge>}
                {bk.idConsent && <Badge tone="emerald">{t("hp_idShared")}</Badge>}
                {bk.guests > 2 && <Badge tone="violet">+1 {t("hp_extra")}</Badge>}
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-bold">{t("hp_arrivals")}</h2>
        {!today.length && <Notice tone="sky">{t("hp_noArrivals")}</Notice>}
        <div className="grid gap-3">
          {today.map((bk) => (
            <Card key={bk.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div><GuestLine bk={bk} /><div className="mt-1"><StatusBadge status={bk.status} /></div></div>
              <div className="flex gap-2">
                {bk.status === "confirmed" && (
                  <>
                    <Button size="sm" variant="secondary" onClick={() => act((d) => setBookingStatus(d, bk.id, "no_show", hotelActor))}>{t("hp_noShow")}</Button>
                    <Button size="sm" onClick={() => act((d) => setBookingStatus(d, bk.id, "checked_in", hotelActor))}>{t("hp_markIn")}</Button>
                  </>
                )}
                {bk.status === "checked_in" && <Button size="sm" onClick={() => act((d) => setBookingStatus(d, bk.id, "completed", hotelActor))}>{t("hp_markOut")}</Button>}
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-bold">{t("hp_upcoming")}</h2>
        <Card>
          <Table head={[t("hp_guestDetails"), ""]} rows={upcoming.map((bk) => [<GuestLine key="g" bk={bk} />, <StatusBadge key="s" status={bk.status} />])} empty="—" />
        </Card>
      </section>

      <Modal open={!!rejecting} onClose={() => setRejecting(null)} title={t("hp_reject")}>
        <Field label={t("hp_reason")}>
          <select className={inputCls} value={reason} onChange={(e) => setReason(e.target.value)}>
            <option>No room available</option>
            <option>Property maintenance</option>
            <option>Guest count not allowed</option>
            <option>Other</option>
          </select>
        </Field>
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setRejecting(null)}>{t("back")}</Button>
          <Button variant="danger" onClick={() => { act((d) => setBookingStatus(d, rejecting!, "rejected", hotelActor, reason)); setRejecting(null); }}>{t("hp_reject")}</Button>
        </div>
      </Modal>
    </div>
  );
}

export function PartnerAvailability() {
  const { s, act, t, b } = useStore();
  const h = s.hotels.find((x) => x.id === s.activeHotelId)!;
  const days = Array.from({ length: 14 }, (_, i) => addDays(s.today, i));
  const used = Object.keys(s.blackouts).filter((k) => k.startsWith(h.id + "|") && s.blackouts[k]).length;
  const cap = rule(s, "blackout_cap_days");
  return (
    <div>
      <HotelHeader />
      <PageTitle title={t("hp_availability")} sub={t("hp_availSub")} />
      <div className="mb-4 flex flex-wrap gap-3 text-sm">
        <span className={cx("rounded-full px-3 py-1.5 font-semibold ring-1", used >= cap ? "bg-rose-50 text-rose-800 ring-rose-200" : "bg-white text-brand-800 ring-gold-200")}>
          {b({ en: `Blackout days used: ${used} of ${cap} this year`, hi: `इस साल ब्लैकआउट दिन: ${cap} में से ${used}` })}
        </span>
        <span className="rounded-full bg-gold-100 px-3 py-1.5 font-semibold text-brand-800 ring-1 ring-gold-300">
          ★ {b({ en: `Peak nights pay ${inr(rule(s, "peak_payout"))}`, hi: `पीक रातों पर ${inr(rule(s, "peak_payout"))} भुगतान` })}
        </span>
      </div>
      {h.rooms.map((r) => (
        <Card key={r.id} className="mb-4 p-4">
          <div className="mb-3 font-bold">{b(r.name)} <span className="text-sm font-normal text-stone-500">· {r.allotment} {t("hp_rooms")} / {t("night")}</span></div>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
            {days.map((d) => {
              const blocked = !!s.blackouts[`${h.id}|${d}`];
              const peak = peakOn(s, h.cityId, d);
              const left = roomsLeft(s, h.id, r.id, d);
              const key = `${h.id}|${r.id}|${d}`;
              const base = s.availabilityOverrides[key] ?? r.allotment;
              return (
                <div key={d} className={cx("rounded-lg border p-2 text-center", blocked ? "border-rose-200 bg-rose-50" : peak ? "border-gold-300 bg-gold-100/50" : "border-stone-200")} title={peak ? b(peak.name) : undefined}>
                  <button className="w-full text-xs font-semibold text-stone-600 disabled:cursor-not-allowed" disabled={!blocked && used >= cap} onClick={() => act((x) => void (x.blackouts[`${h.id}|${d}`] = !blocked))} title="Toggle blackout">
                    {peak && <span className="text-gold-500">★ </span>}
                    {fmtDate(d, s.lang).split(" ").slice(0, 2).join(" ")}
                  </button>
                  {blocked ? (
                    <div className="mt-1 text-xs font-bold text-rose-700">{t("hp_blocked")}</div>
                  ) : (
                    <div className="mt-1 flex items-center justify-center gap-1">
                      <button className="h-6 w-6 rounded bg-stone-100 text-sm" onClick={() => act((x) => void (x.availabilityOverrides[key] = Math.max(0, base - 1)))} aria-label="Fewer rooms">−</button>
                      <span className="w-5 text-sm font-bold tabular-nums">{base}</span>
                      <button className="h-6 w-6 rounded bg-stone-100 text-sm" onClick={() => act((x) => void (x.availabilityOverrides[key] = base + 1))} aria-label="More rooms">+</button>
                    </div>
                  )}
                  {!blocked && <div className="mt-1 text-xs text-stone-500">{left} {t("available").toLowerCase()}</div>}
                </div>
              );
            })}
          </div>
        </Card>
      ))}
      <p className="text-xs text-stone-500">Every change is time-stamped in the MOS activity log in the real system.</p>
    </div>
  );
}

export function PartnerSettlement() {
  const { s, t, b } = useStore();
  const done = s.bookings.filter((x) => x.hotelId === s.activeHotelId && settles(x));
  const total = done.reduce((a, x) => a + payoutFor(s, x).total, 0);
  const kindLabel = (x: (typeof done)[number]) => {
    const p = payoutFor(s, x);
    if (p.kind === "share") return b({ en: `${x.status === "no_show" ? "No-show" : "Late cancellation"}: ${p.pct}% of payout`, hi: `${x.status === "no_show" ? "नहीं आए" : "देर से रद्द"}: भुगतान का ${p.pct}%` });
    if (p.kind === "penalty") return b({ en: "Hotel failure deduction", hi: "होटल विफलता कटौती" });
    if (p.peakNights) return b({ en: `${p.peakNights} peak night${p.peakNights > 1 ? "s" : ""}`, hi: `${p.peakNights} पीक रात` });
    return null;
  };
  return (
    <div>
      <HotelHeader />
      <PageTitle title={t("hp_settlement")} sub={t("hp_settleSub")} right={<div className="text-right"><div className="text-xs text-stone-500">{t("hp_due")}</div><div className="text-2xl font-bold text-brand-700">{inr(total)}</div></div>} />
      <Card>
        <Table
          head={[t("hp_stay"), t("hp_base"), t("hp_extra"), t("total")]}
          rows={done.map((x) => {
            const p = payoutFor(s, x);
            const note = kindLabel(x);
            return [
              <div key="g"><GuestLine bk={x} />{note && <div className="mt-1"><Badge tone={p.kind === "penalty" ? "rose" : p.kind === "share" ? "amber" : "brand"}>{note}</Badge></div>}</div>,
              inr(p.base),
              p.extraPay ? inr(p.extraPay) : p.deduction ? <span key="d" className="text-rose-700">−{inr(p.deduction)}</span> : "—",
              <b key="t" className={p.total < 0 ? "text-rose-700" : ""}>{inr(p.total)}</b>,
            ];
          })}
          empty="—"
        />
      </Card>
      <p className="mt-3 text-xs text-stone-500">{b({ en: `Paid every ${rule(s, "settlement_cycle_days")} days by bank transfer. Taxes on payout follow each hotel's GST status, set by MOS Admin.`, hi: `हर ${rule(s, "settlement_cycle_days")} दिन में बैंक ट्रांसफर से भुगतान। भुगतान पर टैक्स हर होटल की GST स्थिति के अनुसार।` })} <Badge tone="amber">{t("pendingPolicy")}</Badge></p>
    </div>
  );
}
