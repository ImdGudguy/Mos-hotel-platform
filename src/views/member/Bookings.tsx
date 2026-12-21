"use client";
import { useState } from "react";
import { useRunAct, useStore } from "@/lib/store";
import { CITIES } from "@/lib/data";
import { available, createBooking, diffDays, eligibility, fmtDate, inr, priceStay, pts, rule, setBookingStatus } from "@/lib/engine";
import { back, go, type Route } from "@/lib/router";
import { Badge, Button, Card, cx, Field, HotelArt, inputCls, Modal, Notice, PageTitle, StatusBadge } from "@/components/ui";
import { Ico } from "@/components/art";
import type { TKey } from "@/lib/i18n";
import type { BookingStatus } from "@/lib/types";

export function Book({ route }: { route: Route }) {
  const { s, t, b } = useStore();
  const run = useRunAct();
  const [, hotelId, roomId] = route.path;
  const h = s.hotels.find((x) => x.id === hotelId);
  const room = h?.rooms.find((r) => r.id === roomId);
  const checkIn = route.q.get("in") ?? s.today;
  const checkOut = route.q.get("out") ?? checkIn;
  const guests = Number(route.q.get("g") ?? 2);
  const [name, setName] = useState(s.member.name);
  const [agree, setAgree] = useState(false);
  const [consent, setConsent] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  if (!h || !room) return <Notice tone="rose">Room not found.</Notice>;

  const nights = diffDays(checkIn, checkOut);
  const price = priceStay(s, nights, guests, room.maxGuests);
  const issues = eligibility(s, checkIn, checkOut, price.points);
  const blocking = issues.filter((i) => !i.pendingRule);
  const warnings = issues.filter((i) => i.pendingRule);
  const city = CITIES.find((c) => c.id === h.cityId)!;

  return (
    <div className="mx-auto max-w-2xl">
      <button onClick={() => back()} className="mb-3 text-sm font-semibold text-brand-700">← {t("back")}</button>
      <PageTitle title={t("reviewBooking")} />
      <Card className="overflow-hidden p-0">
        <div className="relative h-36 sm:h-44">
          <HotelArt hotel={h} className="absolute inset-0" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
          <div className="absolute bottom-3 left-4 right-4 text-white">
            <div className="font-display text-2xl leading-tight sm:text-3xl">{b(h.name)}</div>
            <div className="flex items-center gap-1 text-sm text-white/85"><Ico name="pin" className="h-4 w-4" /> {b(h.area)}, {b(city.name)}</div>
          </div>
        </div>
        <div className="p-5">
        <dl className="grid grid-cols-2 gap-3 text-sm">
          <div><dt className="text-xs text-stone-500">{t("checkIn")}</dt><dd className="font-semibold">{fmtDate(checkIn, s.lang)} · {h.checkIn}</dd></div>
          <div><dt className="text-xs text-stone-500">{t("checkOut")}</dt><dd className="font-semibold">{fmtDate(checkOut, s.lang)} · {h.checkOut}</dd></div>
          <div><dt className="text-xs text-stone-500">{t("roomType")}</dt><dd className="font-semibold">{b(room.name)}</dd></div>
          <div><dt className="text-xs text-stone-500">{t("guests")}</dt><dd className="font-semibold">{guests} · {nights} {nights > 1 ? t("nights") : t("night")}</dd></div>
        </dl>

        <div className="mt-5 space-y-2 rounded-lg bg-stone-50 p-4 text-sm">
          <div className="flex justify-between"><span>{pts(price.perNight)} × {nights} {nights > 1 ? t("nights") : t("night")}</span><span className="font-semibold">{pts(price.points)} {t("points")}</span></div>
          {price.cash > 0 && (
            <div className="flex justify-between"><span>{t("extraGuestCharge")} <Badge tone="amber">{t("pendingPolicy")}</Badge></span><span className="font-semibold">{inr(price.cash)}</span></div>
          )}
          <div className="flex justify-between border-t border-stone-200 pt-2 font-bold"><span>{t("pointsToHold")}</span><span className="text-brand-700">{pts(price.points)}</span></div>
          <div className="flex justify-between text-stone-600"><span>{t("afterBooking")}</span><span>{pts(Math.max(0, available(s) - price.points))}</span></div>
        </div>
        <p className="mt-3 text-sm text-stone-600">{t("holdExplain")}</p>

        <div className="mt-5 space-y-3">
          <Field label={t("guestName")}>
            <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <label className="flex items-start gap-2 text-sm">
            <input type="checkbox" className="mt-1" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
            <span>{t("idConsent")}</span>
          </label>
          <label className="flex items-start gap-2 text-sm">
            <input type="checkbox" className="mt-1" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
            <span>{t("agreeTerms")}: {t("cancelTerms")} <Badge tone="amber">{t("pendingPolicy")}</Badge></span>
          </label>
        </div>

        {blocking.map((i) => (
          <div key={i.code} className="mt-3"><Notice tone="rose">{t(`err_${i.code}` as TKey)}{i.code === "notEnoughPoints" || i.code === "notMember" || i.code === "beyondMembership" ? <> <button className="font-bold underline" onClick={() => go("/plans")}>{t("membership")}</button></> : null}</Notice></div>
        ))}
        {warnings.map((i) => (
          <div key={i.code} className="mt-3"><Notice>{t(`err_${i.code}` as TKey)} {t("ruleDraft")}</Notice></div>
        ))}
        {err && <div className="mt-3"><Notice tone="rose">{t(`err_${err}` as TKey) ?? err}</Notice></div>}

        <Button
          className="mt-5 w-full"
          disabled={!agree || !consent || !name.trim() || blocking.length > 0}
          onClick={() => {
            const r = run((d) => createBooking(d, { hotelId: h.id, roomTypeId: room.id, checkIn, checkOut, guests, guestName: name.trim(), idConsent: consent }));
            if (r.err) setErr(r.err);
            else go(`/booking/${r.val}?new=1`);
          }}
        >
          {t("confirmBooking")} · {pts(price.points)} {t("points")}{price.cash > 0 ? ` + ${inr(price.cash)}` : ""}
        </Button>
        </div>
      </Card>
    </div>
  );
}

export function MyBookings() {
  const { s, t, b } = useStore();
  const mine = s.bookings.filter((x) => x.memberId === "me");
  return (
    <div>
      <PageTitle title={t("myBookings")} />
      {!mine.length && <Notice tone="sky">{t("noBookings")} <button className="font-bold underline" onClick={() => go("/search")}>{t("findHotel")}</button></Notice>}
      <div className="grid gap-3">
        {mine.map((x) => {
          const h = s.hotels.find((y) => y.id === x.hotelId)!;
          return (
            <button key={x.id} onClick={() => go(`/booking/${x.id}`)} className="text-left">
              <Card className="card-lift flex items-center gap-4 overflow-hidden p-0 pr-4">
                <HotelArt hotel={h} className="h-24 w-24 shrink-0 sm:h-28 sm:w-36" />
                <div className="min-w-0 flex-1 py-3">
                  <div className="font-display text-xl text-brand-800">{b(h.name)}</div>
                  <div className="text-sm text-stone-600">{fmtDate(x.checkIn, s.lang)} → {fmtDate(x.checkOut, s.lang)} · {x.guests} {t("guests")}</div>
                  <div className="mt-1 font-mono text-xs text-stone-500">{x.id}</div>
                </div>
                <div className="shrink-0 text-right">
                  <StatusBadge status={x.status} />
                  <div className="mt-1 text-sm font-semibold">{pts(x.points)} {t("points")}</div>
                </div>
              </Card>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function BookingDetail({ route }: { route: Route }) {
  const { s, t, b } = useStore();
  const run = useRunAct();
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [pdfNote, setPdfNote] = useState(false);
  const bk = s.bookings.find((x) => x.id === route.path[1]);
  if (!bk) return <Notice tone="rose">Booking not found.</Notice>;
  const h = s.hotels.find((y) => y.id === bk.hotelId)!;
  const room = h.rooms.find((r) => r.id === bk.roomTypeId)!;
  const city = CITIES.find((c) => c.id === h.cityId)!;
  const isNew = route.q.get("new") === "1";
  const canCancel = ["pending", "confirmed"].includes(bk.status) && bk.checkIn >= s.today;
  const freeWindow = diffDays(s.today, bk.checkIn) >= rule(s, "free_cancel_days");

  return (
    <div className="mx-auto max-w-2xl">
      <button onClick={() => go("/bookings")} className="mb-3 text-sm font-semibold text-brand-700">← {t("myBookings")}</button>
      {isNew && bk.status === "pending" && (
        <div className="mb-4"><Notice tone="emerald"><b>{t("requested")}.</b> {t("requestedSub")}</Notice></div>
      )}
      <Card className="overflow-hidden">
        <div className="relative h-44 text-white">
          <HotelArt hotel={h} className="absolute inset-0" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
          <div className="absolute right-4 top-4"><StatusBadge status={bk.status} /></div>
          <div className="absolute bottom-4 left-5 right-5">
            <div className="eyebrow !text-gold-300">{t("voucher")}</div>
            <div className="font-display text-2xl leading-tight sm:text-3xl">{b(h.name)}</div>
            <div className="text-sm text-white/85">{b(h.area)}, {b(city.name)}</div>
          </div>
        </div>
        <div className="relative h-0 border-t-2 border-dashed border-stone-200">
          <span className="absolute -left-3 -top-3 h-6 w-6 rounded-full bg-ivory" />
          <span className="absolute -right-3 -top-3 h-6 w-6 rounded-full bg-ivory" />
        </div>
        <div className="grid grid-cols-2 gap-4 p-5 text-sm">
          <div><div className="text-xs text-stone-500">{t("bookingId")}</div><div className="font-mono font-bold">{bk.id}</div></div>
          <div><div className="text-xs text-stone-500">{t("guestName")}</div><div className="font-semibold">{bk.guestName}</div></div>
          <div><div className="text-xs text-stone-500">{t("checkIn")}</div><div className="font-semibold">{fmtDate(bk.checkIn, s.lang)} · {h.checkIn}</div></div>
          <div><div className="text-xs text-stone-500">{t("checkOut")}</div><div className="font-semibold">{fmtDate(bk.checkOut, s.lang)} · {h.checkOut}</div></div>
          <div><div className="text-xs text-stone-500">{t("roomType")}</div><div className="font-semibold">{b(room.name)} · {bk.guests} {t("guests")}</div></div>
          <div><div className="text-xs text-stone-500">{t("pointsCap")}</div><div className="font-semibold">{pts(bk.points)}{bk.cashCharge ? ` + ${inr(bk.cashCharge)}` : ""}</div></div>
          <div className="col-span-2"><div className="text-xs text-stone-500">{t("hotelPhone")}</div><div className="font-semibold">{bk.status === "confirmed" || bk.status === "checked_in" ? h.phone : "—"}</div></div>
        </div>
        {bk.status === "confirmed" && (
          <div className="border-t border-stone-200 p-5">
            <Button variant="secondary" onClick={() => setPdfNote(true)}>{t("downloadVoucher")}</Button>
            {pdfNote && <p className="mt-2 text-xs text-stone-500">Prototype: the live site generates a PDF voucher here and sends it by SMS, WhatsApp and email.</p>}
          </div>
        )}
      </Card>

      <BookingTracker status={bk.status} />

      <h2 className="mb-2 mt-6 font-bold">{t("timeline")}</h2>
      <Card className="p-4">
        <ol className="space-y-3">
          {bk.history.map((e, i) => (
            <li key={i} className="flex gap-3 text-sm">
              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand-500" />
              <div>
                <div className="font-semibold">{e.status === "escalated" ? "MOS team following up with hotel" : e.status === "cancel_requested" ? "Cancellation requested" : t(`st_${e.status}`)}</div>
                <div className="text-xs text-stone-500">{fmtDate(e.ts.slice(0, 10), s.lang)} {e.ts.slice(11, 16)} · {e.actor}{e.note ? ` · ${e.note}` : ""}</div>
              </div>
            </li>
          ))}
        </ol>
      </Card>

      {canCancel && (
        <Button variant="danger" className="mt-5" onClick={() => setConfirmCancel(true)}>{t("cancelBooking")}</Button>
      )}
      <Modal open={confirmCancel} onClose={() => setConfirmCancel(false)} title={t("cancelBooking")}>
        <Notice tone={bk.status === "pending" || freeWindow ? "emerald" : "rose"}>
          {bk.status === "pending" || freeWindow ? `${t("freeCancelNote")}: ${pts(bk.points)} ${t("points")} ↩` : t("lateCancelNote")}
        </Notice>
        <p className="mt-2 text-xs text-stone-500"><Badge tone="amber">{t("pendingPolicy")}</Badge></p>
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setConfirmCancel(false)}>{t("back")}</Button>
          <Button variant="danger" onClick={() => { run((d) => setBookingStatus(d, bk.id, "cancelled", d.member.name, "Cancelled by member")); setConfirmCancel(false); }}>{t("cancelBooking")}</Button>
        </div>
      </Modal>
    </div>
  );
}

// Four-step tracker: requested → hotel confirmed → stay → completed.
function BookingTracker({ status }: { status: BookingStatus }) {
  const { t } = useStore();
  const failed = ["rejected", "auto_cancelled", "cancelled", "hotel_failure", "no_show"].includes(status);
  const reached = { pending: 0, confirmed: 1, checked_in: 2, completed: 3 } as Record<string, number>;
  const at = failed ? 0 : reached[status] ?? 0;
  const steps = [t("trk_requested"), t("trk_confirmed"), t("trk_stay"), t("trk_done")];
  return (
    <div className="mt-6 rounded-2xl bg-white p-5 ring-1 ring-stone-900/[0.04] shadow-[var(--shadow-card)]">
      <ol className="flex items-start">
        {steps.map((label, i) => {
          const done = !failed && i <= at;
          const current = !failed && i === at && status !== "completed";
          return (
            <li key={label} className="relative flex flex-1 flex-col items-center text-center">
              {i > 0 && <span className={cx("absolute right-1/2 top-4 h-[2px] w-full -translate-y-1/2", !failed && i <= at ? "bg-gold-400" : "bg-stone-200")} aria-hidden />}
              <span
                className={cx(
                  "relative z-10 grid h-8 w-8 place-items-center rounded-full text-xs font-bold",
                  failed && i === 0 ? "bg-rose-100 text-rose-700 ring-1 ring-rose-300" : done ? "bg-brand-800 text-gold-200" : "bg-white text-stone-400 ring-1 ring-stone-200",
                  current && "ring-4 ring-gold-200",
                )}
              >
                {failed && i === 0 ? "✕" : done && !current ? "✓" : i + 1}
              </span>
              <span className={cx("mt-2 text-[11px] font-medium leading-tight sm:text-xs", done ? "text-brand-800" : "text-stone-500")}>{label}</span>
            </li>
          );
        })}
      </ol>
      {failed && <p className="mt-3 text-center text-sm font-medium text-rose-700">{t(`st_${status}`)}</p>}
    </div>
  );
}
