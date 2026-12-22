"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { ReactNode } from "react";
import { useStore } from "@/lib/store";
import { AMENITIES, CITIES } from "@/lib/data";
import { addDays, diffDays, fmtDate, hotelAvailable, instantFor, peaksInStay, priceStay, pts, rangeLeft, rule } from "@/lib/engine";
import { go, qs, type Route } from "@/lib/router";
import type { Hotel, State } from "@/lib/types";
import { Badge, Button, Card, cx, HotelArt, Notice, Ornament, PageTitle, PhotoImg, Reveal, Verified } from "@/components/ui";
import { CITY_PHOTOS } from "@/lib/photos";
import { SearchForm } from "./Home";
import { CityScene, Ico, RoomScene } from "@/components/art";

const hueOf = (h: Hotel) => CITIES.find((c) => c.id === h.cityId)!.hue;

function readSearch(s: State, q: URLSearchParams) {
  const checkIn = q.get("in") ?? addDays(s.today, 3);
  let checkOut = q.get("out") ?? addDays(checkIn, 1);
  if (checkOut <= checkIn) checkOut = addDays(checkIn, 1);
  return { city: q.get("city") ?? "varanasi", checkIn, checkOut, guests: Number(q.get("g") ?? 2) };
}

function CompareToggle({ id }: { id: string }) {
  const { s, act, t } = useStore();
  const on = s.compare.includes(id);
  const full = !on && s.compare.length >= 3;
  return (
    <Button
      size="sm"
      variant={on ? "ghost" : "secondary"}
      disabled={full}
      className="whitespace-nowrap"
      onClick={() => act((d) => void (d.compare = on ? d.compare.filter((x) => x !== id) : [...d.compare, id]))}
      title={full ? "Maximum 3 hotels" : undefined}
    >
      {on ? `✓ ${t("inCompare")}` : `+ ${t("addCompare")}`}
    </Button>
  );
}

export function Rating({ h, light }: { h: Hotel; light?: boolean }) {
  const { t } = useStore();
  return (
    <span className={cx("inline-flex items-center gap-1 text-sm", light ? "text-white" : "text-stone-700")} title={`${h.rating.count} ${t("ratedStays")}`}>
      <span className="text-gold-400">★</span>
      <b className="tabular-nums">{h.rating.avg.toFixed(1)}</b>
      <span className={cx("text-xs", light ? "text-white/70" : "text-stone-500")}>({h.rating.count})</span>
    </span>
  );
}

export function ConfirmChip({ h }: { h: Hotel }) {
  const { s, t, b } = useStore();
  return instantFor(s, h) ? (
    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200"><Ico name="check" className="h-3.5 w-3.5" />{t("instantConfirm")}</span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-full bg-ivory px-2.5 py-1 text-xs font-medium text-stone-700 ring-1 ring-stone-200"><Ico name="clock" className="h-3.5 w-3.5 text-gold-500" />{b({ en: `Hotel confirms within ${rule(s, "confirm_hours")} hrs`, hi: `होटल ${rule(s, "confirm_hours")} घंटे में कन्फर्म करेगा` })}</span>
  );
}

export function PeakNote({ cityId, checkIn, checkOut }: { cityId: string; checkIn: string; checkOut: string }) {
  const { s, t, b } = useStore();
  const peaks = peaksInStay(s, cityId, checkIn, checkOut);
  if (!peaks.length) return null;
  return (
    <div className="flex items-start gap-3 rounded-2xl bg-gradient-to-r from-gold-100 to-ivory px-4 py-3 text-sm text-brand-800 ring-1 ring-gold-300">
      <Ico name="star" className="mt-0.5 h-4 w-4 shrink-0 text-gold-500" />
      <span>
        <b>{t("peakDates")}: {peaks.map((p) => b(p.name)).join(", ")}.</b>{" "}
        {b({ en: `Nights in this period use ${rule(s, "peak_points_pct")}% of the usual points. Partner hotels keep rooms open for members on these dates.`, hi: `इस अवधि की रातों पर सामान्य के ${rule(s, "peak_points_pct")}% पॉइंट्स लगते हैं। इन तारीखों पर पार्टनर होटल सदस्यों के लिए कमरे खुले रखते हैं।` })}
      </span>
    </div>
  );
}

export function Search({ route }: { route: Route }) {
  const { s, t, b } = useStore();
  const p = readSearch(s, route.q);
  const nights = diffDays(p.checkIn, p.checkOut);
  const price = priceStay(s, nights, Math.min(p.guests, 2), 2, { cityId: p.city, checkIn: p.checkIn });
  const city = CITIES.find((c) => c.id === p.city)!;
  const [sort, setSort] = useState<"distance" | "category" | "name">("distance");
  const [cat, setCat] = useState<"all" | Hotel["category"]>("all");
  const [must, setMust] = useState<string[]>([]);
  const all = s.hotels.filter((h) => h.cityId === p.city && h.status === "active");
  const list = all.filter((h) => (cat === "all" || h.category === cat) && must.every((a) => h.amenities.includes(a)));
  const catRank = { premium: 0, standard: 1, budget: 2 } as const;
  const withAvail = list
    .map((h) => ({ h, ok: hotelAvailable(s, h, p.checkIn, p.checkOut, p.guests) }))
    .sort((a, b) =>
      Number(b.ok) - Number(a.ok) ||
      (sort === "distance" ? a.h.distanceKm - b.h.distanceKm : sort === "category" ? catRank[a.h.category] - catRank[b.h.category] : a.h.name[s.lang].localeCompare(b.h.name[s.lang])),
    );
  const filtering = cat !== "all" || must.length > 0;
  const qstr = qs({ in: p.checkIn, out: p.checkOut, g: p.guests });

  return (
    <div>
      <div className="relative -mx-4 mb-6 overflow-hidden sm:mx-0 sm:rounded-3xl">
        <div className="absolute inset-0"><PhotoImg photo={CITY_PHOTOS[p.city].banner} w={2600} sizes="100vw" eager fallback={<CityScene cityId={p.city} />} /></div>
        <div className="absolute inset-0 bg-gradient-to-b from-[#0b2012]/70 to-[#0b2012]/25" />
        <div className="relative px-4 pb-5 pt-10 sm:px-8 sm:pb-8 sm:pt-16">
          <span className="eyebrow !text-gold-200">{t("hotels")}</span>
          <h2 className="mb-5 mt-1 text-5xl text-ivory drop-shadow sm:text-6xl">{b(city.name)}</h2>
          <div className="rounded-3xl bg-white p-5 ring-1 ring-gold-200/70 shadow-[var(--shadow-lift)]">
            <SearchForm key={route.q.toString()} initial={{ city: p.city, in: p.checkIn, out: p.checkOut, g: String(p.guests) }} />
          </div>
        </div>
      </div>
      <PageTitle
        title={`${t("resultsIn")} ${b(city.name)}`}
        sub={`${fmtDate(p.checkIn, s.lang)} → ${fmtDate(p.checkOut, s.lang)} · ${nights} ${nights > 1 ? t("nights") : t("night")} · ${p.guests} ${t("guests")}`}
        right={s.compare.length > 0 && <Button variant="secondary" onClick={() => go("/compare" + qstr)}>{t("compareN")} ({s.compare.length})</Button>}
      />
      <div className="mb-5 flex flex-col gap-3 rounded-2xl bg-white p-3 ring-1 ring-stone-900/[0.04] shadow-[var(--shadow-card)] sm:flex-row sm:items-center sm:justify-between sm:p-4">
        <div className="flex flex-wrap items-center gap-2">
          {(["all", "premium", "standard", "budget"] as const).map((c) => (
            <button key={c} onClick={() => setCat(c)} className={cx("rounded-full px-3.5 py-1.5 text-sm font-medium transition", cat === c ? "bg-brand-800 text-gold-100" : "bg-ivory text-stone-700 ring-1 ring-stone-200 hover:ring-gold-300")}>
              {c === "all" ? t("allCategories") : t(c)}
            </button>
          ))}
          <span className="mx-1 hidden h-5 w-px bg-stone-200 sm:block" />
          {["parking", "breakfast", "lift", "veg", "family"].map((a) => {
            const on = must.includes(a);
            return (
              <button key={a} onClick={() => setMust((m) => (on ? m.filter((x) => x !== a) : [...m, a]))} aria-pressed={on} className={cx("inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium transition", on ? "bg-gold-100 text-brand-800 ring-1 ring-gold-400" : "text-stone-600 ring-1 ring-stone-200 hover:ring-gold-300")}>
                <Ico name={a} className="h-3.5 w-3.5" /> {b(AMENITIES[a])}
              </button>
            );
          })}
        </div>
        <label className="flex items-center gap-2 text-sm text-stone-600">
          <span className="whitespace-nowrap">{t("sortBy")}</span>
          <select className="rounded-full border border-stone-200 bg-ivory px-3 py-1.5 text-sm text-stone-800" value={sort} onChange={(e) => setSort(e.target.value as typeof sort)}>
            <option value="distance">{t("sortDistance")}</option>
            <option value="category">{t("sortCategory")}</option>
            <option value="name">{t("sortName")}</option>
          </select>
        </label>
      </div>
      <div className="mb-4"><PeakNote cityId={p.city} checkIn={p.checkIn} checkOut={p.checkOut} /></div>
      <p className="mb-3 text-xs font-medium uppercase tracking-[0.14em] text-stone-500">
        {t("showing")} {list.length} {t("of")} {all.length} {t("partnerHotels")}
        {filtering && <button className="ml-3 normal-case tracking-normal text-brand-700 underline underline-offset-2" onClick={() => { setCat("all"); setMust([]); }}>{t("clearFilters")}</button>}
      </p>
      {filtering && !list.length && <Notice tone="sky">{t("noMatch")}</Notice>}
      {list.length > 0 && withAvail.every((x) => !x.ok) && <Notice>{t("noResults")}</Notice>}
      <div className="mt-4 grid gap-4">
        {withAvail.map(({ h, ok }) => {
          const left = Math.max(...h.rooms.map((r) => rangeLeft(s, h.id, r.id, p.checkIn, p.checkOut)));
          return (
            <Card key={h.id} className={cx("card-lift group overflow-hidden", !ok && "opacity-60")}>
              <div className="flex flex-col sm:flex-row">
                <button onClick={() => go(`/hotel/${h.id}` + qstr)} className="relative h-44 shrink-0 sm:h-auto sm:w-72" aria-label={b(h.name)}>
                  <HotelArt hotel={h} className="absolute inset-0 transition duration-700 ease-out group-hover:scale-105" />
                  <span className="absolute left-3 top-3"><Verified light /></span>
                  <span className="absolute right-3 top-3 rounded-full bg-brand-800/80 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-gold-200 backdrop-blur">{t(h.category)}</span>
                  {ok && left <= 2 && <span className="absolute bottom-3 left-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-brand-800 shadow-sm">{left} {t(left === 1 ? "roomLeft" : "roomsLeft")}</span>}
                </button>
                <div className="flex flex-1 flex-col gap-4 p-4 sm:flex-row sm:items-stretch sm:justify-between sm:p-5">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <h3 className="font-display text-2xl text-brand-800">{b(h.name)}</h3>
                      <Rating h={h} />
                    </div>
                    <p className="mt-0.5 flex items-center gap-1 text-sm text-stone-600">
                      <Ico name="pin" className="h-4 w-4 text-gold-500" /> {b(h.area)} · {h.distanceKm} {t("fromLandmark")} {b(h.landmark)}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {h.amenities.slice(0, 5).map((a) => (
                        <span key={a} className="inline-flex items-center gap-1 rounded-full bg-ivory px-2.5 py-1 text-xs text-stone-700 ring-1 ring-stone-200/70">
                          <Ico name={a} className="h-3.5 w-3.5" /> {b(AMENITIES[a])}
                        </span>
                      ))}
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
                      <ConfirmChip h={h} />
                      {ok ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-700"><Ico name="check" className="h-4 w-4" /> {t("available")} · {left} {t(left === 1 ? "roomLeft" : "roomsLeft")}</span>
                      ) : (
                        <span className="font-semibold text-rose-700">{t("soldOut")}</span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-end justify-between gap-3 border-t border-stone-100 pt-3 sm:flex-col sm:items-end sm:border-0 sm:pt-0">
                    <div className="sm:text-right">
                      <div className="font-display text-4xl text-brand-800 tabular-nums">{pts(price.points)}</div>
                      <div className="text-xs text-stone-500">{t("points")} {t("forStay")}</div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <Button size="sm" onClick={() => go(`/hotel/${h.id}` + qstr)}>{t("viewHotel")}</Button>
                      <CompareToggle id={h.id} />
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

// The photos shown for a hotel: rooms first, then the city it is in.
function galleryOf(h: Hotel) {
  return [
    { variant: "room" as const, offset: 0 },
    { variant: "city" as const, offset: 0 },
    { variant: "room" as const, offset: 1 },
    { variant: "room" as const, offset: 2 },
    { variant: "room" as const, offset: 3 },
  ].map((x, i) => ({ ...x, key: `${h.id}-${i}` }));
}

function Lightbox({ hotel, start, onClose }: { hotel: Hotel; start: number; onClose: () => void }) {
  const { t, b } = useStore();
  const items = galleryOf(hotel);
  const [i, setI] = useState(start);
  const [x0, setX0] = useState<number | null>(null);
  const step = (d: number) => setI((v) => (v + d + items.length) % items.length);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = prev; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const it = items[i];
  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-[#06110a]/97 text-white" role="dialog" aria-modal="true" aria-label={b(hotel.name)}>
      <div className="flex items-center justify-between px-4 py-3 sm:px-8 sm:py-5">
        <div>
          <div className="font-display text-xl text-ivory sm:text-2xl">{b(hotel.name)}</div>
          <div className="text-[11px] uppercase tracking-[0.18em] text-gold-300">{t("photo")} {i + 1} / {items.length}</div>
        </div>
        <button onClick={onClose} className="grid h-11 w-11 place-items-center rounded-full ring-1 ring-white/25 transition hover:bg-white/10" aria-label={t("close")}>✕</button>
      </div>
      <div
        className="relative flex flex-1 items-center justify-center px-2 sm:px-20"
        onTouchStart={(e) => setX0(e.touches[0].clientX)}
        onTouchEnd={(e) => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1); setX0(null); }}
      >
        <div key={it.key} className="zoom-in relative aspect-[4/3] w-full max-w-5xl overflow-hidden rounded-xl sm:aspect-[16/10]">
          <HotelArt hotel={hotel} variant={it.variant} offset={it.offset} className="h-full" w={2000} sizes="(max-width: 640px) 100vw, 75vw" />
        </div>
        <button onClick={() => step(-1)} className="absolute left-2 top-1/2 hidden h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-2xl ring-1 ring-white/20 backdrop-blur transition hover:bg-white/20 sm:grid sm:left-6" aria-label={t("prevPhoto")}>‹</button>
        <button onClick={() => step(1)} className="absolute right-2 top-1/2 hidden h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-2xl ring-1 ring-white/20 backdrop-blur transition hover:bg-white/20 sm:grid sm:right-6" aria-label={t("nextPhoto")}>›</button>
      </div>
      <div className="flex justify-center gap-2 overflow-x-auto px-4 py-4 sm:py-6">
        {items.map((x, n) => (
          <button key={x.key} onClick={() => setI(n)} className={cx("h-14 w-20 shrink-0 overflow-hidden rounded-md ring-2 transition sm:h-16 sm:w-24", n === i ? "ring-gold-300" : "opacity-50 ring-transparent hover:opacity-90")} aria-label={`${t("photo")} ${n + 1}`}>
            <HotelArt hotel={hotel} variant={x.variant} offset={x.offset} className="h-full" w={300} sizes="100px" />
          </button>
        ))}
      </div>
      <p className="pb-4 text-center text-[11px] text-white/45">{t("illustrative")}</p>
    </div>
  );
}

export function HotelDetail({ route }: { route: Route }) {
  const { s, t, b } = useStore();
  const [shown, setShown] = useState<number | null>(null);
  const h = s.hotels.find((x) => x.id === route.path[1]);
  if (!h) return <Notice tone="rose">Hotel not found.</Notice>;
  const p = readSearch(s, route.q);
  const nights = diffDays(p.checkIn, p.checkOut);
  const isMember = s.member.membership?.status === "active";
  const city = CITIES.find((c) => c.id === h.cityId)!;
  const gallery = galleryOf(h);
  const rooms = h.rooms.map((r) => {
    const left = rangeLeft(s, h.id, r.id, p.checkIn, p.checkOut);
    const fits = r.maxGuests + (r.allowsExtraGuest ? 1 : 0) >= p.guests;
    return { r, left, fits, ok: left > 0 && fits, price: priceStay(s, nights, p.guests, r.maxGuests, { cityId: h.cityId, checkIn: p.checkIn }) };
  });
  const open = rooms.filter((x) => x.ok);
  const fromPrice = (open.length ? open : rooms).reduce((m, x) => Math.min(m, x.price.points), Infinity);
  const toRooms = () => document.getElementById("rooms")?.scrollIntoView({ behavior: "smooth", block: "start" });
  const backToSearch = () => go("/search" + qs({ city: h.cityId, in: p.checkIn, out: p.checkOut, g: p.guests }));

  const bookingPanel = (
    <div className="overflow-hidden rounded-[24px] bg-white ring-1 ring-gold-200/80 shadow-[0_30px_60px_-35px_rgba(10,32,18,0.5)]">
      <div className="grain relative bg-[radial-gradient(120%_140%_at_100%_0%,#1a4529_0%,#0f2c19_70%)] px-6 py-5 text-white">
        <div className="relative z-[2]">
          <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-300">{t("fromPts")}</div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="gold-text font-display text-5xl tabular-nums">{pts(fromPrice)}</span>
            <span className="text-sm text-white/70">{t("points")}</span>
          </div>
          <div className="text-xs text-white/60">{t("pointsPerStay")}</div>
        </div>
      </div>
      <div className="space-y-4 p-6">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-stone-500">{t("yourStay")}</div>
          <div className="mt-2 grid grid-cols-2 overflow-hidden rounded-xl ring-1 ring-stone-200">
            <div className="p-3"><div className="text-[10px] uppercase tracking-wider text-stone-500">{t("checkIn")}</div><div className="font-semibold text-brand-800">{fmtDate(p.checkIn, s.lang)}</div></div>
            <div className="border-l border-stone-200 p-3"><div className="text-[10px] uppercase tracking-wider text-stone-500">{t("checkOut")}</div><div className="font-semibold text-brand-800">{fmtDate(p.checkOut, s.lang)}</div></div>
            <div className="col-span-2 border-t border-stone-200 p-3 text-sm text-stone-700">{nights} {nights > 1 ? t("nights") : t("night")} · {p.guests} {t("guests")}</div>
          </div>
          <button onClick={backToSearch} className="link-draw mt-2 text-xs font-semibold text-brand-700">{t("changeDates")}</button>
        </div>
        <ConfirmChip h={h} />
        {isMember ? (
          <Button className="w-full" onClick={toRooms} disabled={!open.length}>{open.length ? t("chooseRoom") : t("soldOut")}</Button>
        ) : (
          <Button variant="gold" className="w-full" onClick={() => go("/plans")}>{t("joinNow")}</Button>
        )}
        <p className="flex gap-2 text-xs leading-relaxed text-stone-500"><Ico name="shield" className="h-4 w-4 shrink-0 text-gold-500" />{t("noHiddenFees")}</p>
      </div>
    </div>
  );

  return (
    <div className="pb-24 sm:pb-0">
      {/* Edge-to-edge gallery */}
      <section className="full-bleed -mt-6 sm:-mt-10">
        <div className="relative">
          {/* Phones: swipe through */}
          <div className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] sm:hidden">
            {gallery.map((g, n) => (
              <button key={g.key} onClick={() => setShown(n)} className="relative h-[62svh] w-full shrink-0 snap-center" aria-label={`${t("photo")} ${n + 1}`}>
                <HotelArt hotel={h} variant={g.variant} offset={g.offset} className="h-full" w={1200} sizes="100vw" />
                <span className="absolute bottom-4 right-4 rounded-full bg-black/45 px-3 py-1 text-xs text-white backdrop-blur">{n + 1} / {gallery.length}</span>
              </button>
            ))}
          </div>
          {/* Larger screens: mosaic */}
          <div className="hidden h-[72svh] max-h-[720px] min-h-[460px] grid-cols-4 grid-rows-2 gap-1.5 sm:grid">
            {gallery.map((g, n) => (
              <button key={g.key} onClick={() => setShown(n)} className={cx("group relative overflow-hidden", n === 0 && "col-span-2 row-span-2")} aria-label={`${t("photo")} ${n + 1}`}>
                <HotelArt hotel={h} variant={g.variant} offset={g.offset} className="h-full transition duration-[1.2s] ease-out group-hover:scale-[1.04]" w={n === 0 ? 2000 : 1000} sizes={n === 0 ? "50vw" : "25vw"} />
                <span className="absolute inset-0 bg-black/0 transition duration-500 group-hover:bg-black/10" />
              </button>
            ))}
          </div>
          <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/45 to-transparent" />
          <div className="absolute inset-x-0 top-0 mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
            <button onClick={backToSearch} className="rounded-full bg-white/90 px-4 py-2 text-sm font-semibold text-brand-800 shadow backdrop-blur transition hover:bg-white">← {t("back")}</button>
          </div>
          <div className="absolute inset-x-0 bottom-0 mx-auto hidden max-w-6xl justify-end px-4 pb-5 sm:flex">
            <button onClick={() => setShown(0)} className="flex items-center gap-2 rounded-full bg-white/95 px-5 py-2.5 text-sm font-semibold text-brand-800 shadow-lg ring-1 ring-gold-200 transition hover:bg-white">
              <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="2.5" y="2.5" width="6" height="6" rx="1" /><rect x="11.5" y="2.5" width="6" height="6" rx="1" /><rect x="2.5" y="11.5" width="6" height="6" rx="1" /><rect x="11.5" y="11.5" width="6" height="6" rx="1" /></svg>
              {t("viewPhotos")} ({gallery.length})
            </button>
          </div>
        </div>
      </section>

      <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_360px] lg:gap-14">
        <div className="min-w-0 space-y-16">
          {/* Title */}
          <header>
            <div className="flex flex-wrap items-center gap-3">
              <span className="eyebrow">{b(city.name)} · {b(h.area)}</span>
              <Verified />
            </div>
            <h1 className="mt-3 text-5xl text-brand-800 sm:text-6xl">{b(h.name)}</h1>
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-stone-600">
              <Badge tone="brand">{t(h.category)}</Badge>
              <Rating h={h} />
              <ConfirmChip h={h} />
              <span className="flex items-center gap-1.5"><Ico name="pin" className="h-4 w-4 text-gold-500" />{h.distanceKm} {t("fromLandmark")} {b(h.landmark)}</span>
              <a className="link-draw font-semibold text-brand-700" href={`https://www.google.com/maps/search/${encodeURIComponent(h.area.en + ", " + city.name.en)}`} target="_blank" rel="noreferrer">Map ↗</a>
            </div>
            <Ornament className="mt-8 !justify-start" />
            <p className="mt-6 max-w-2xl font-display text-[1.6rem] leading-snug text-brand-800">{b(h.description)}</p>
          </header>

          <PeakNote cityId={h.cityId} checkIn={p.checkIn} checkOut={p.checkOut} />
          {!isMember && <Notice>{t("membersOnly")} <button className="font-bold underline" onClick={() => go("/plans")}>{t("joinNow")}</button></Notice>}

          {/* Rooms */}
          <section id="rooms" className="scroll-mt-24">
            <div className="eyebrow">{t("rooms")}</div>
            <h2 className="mt-2 text-4xl text-brand-800">{t("chooseRoom")}</h2>
            <p className="mt-2 text-sm text-stone-600">{fmtDate(p.checkIn, s.lang)} → {fmtDate(p.checkOut, s.lang)} · {nights} {nights > 1 ? t("nights") : t("night")} · {p.guests} {t("guests")}</p>
            <div className="mt-6 space-y-5">
              {rooms.map(({ r, left, fits, ok, price }, n) => (
                <Reveal key={r.id} delay={n * 80}>
                  <article className="group grid overflow-hidden rounded-[22px] bg-white ring-1 ring-stone-200/80 shadow-[var(--shadow-card)] transition hover:ring-gold-300 sm:grid-cols-[240px_1fr]">
                    <div className="relative h-48 overflow-hidden sm:h-full">
                      <HotelArt hotel={h} offset={n + 1} className="absolute inset-0 transition duration-[1.2s] group-hover:scale-105" w={600} />
                    </div>
                    <div className="flex flex-col gap-4 p-5 sm:p-6">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="font-display text-2xl text-brand-800">{b(r.name)}</h3>
                          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-stone-600">
                            <span className="flex items-center gap-1.5"><Ico name="bed" className="h-3.5 w-3.5 text-gold-500" />{t("upTo")} {r.maxGuests} {t("guestsIncluded")}</span>
                            {r.allowsExtraGuest && <span className="flex items-center gap-1.5"><Ico name="family" className="h-3.5 w-3.5 text-gold-500" />{t("extraGuestAllowed")}</span>}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-display text-4xl leading-none text-brand-800 tabular-nums">{pts(price.points)}</div>
                          <div className="mt-1 text-[11px] text-stone-500">{t("points")} {t("forStay")}</div>
                          {price.cash > 0 && <div className="text-xs font-semibold text-stone-700">+ ₹{price.cash.toLocaleString("en-IN")} {t("extraGuestCharge")}</div>}
                        </div>
                      </div>
                      <div className="mt-auto flex items-center justify-between gap-3 border-t border-stone-100 pt-4">
                        <span className={ok ? "text-sm font-semibold text-emerald-700" : "text-sm font-semibold text-rose-700"}>
                          {ok ? `${left} ${left === 1 ? t("roomLeft") : t("roomsLeft")}` : t("soldOut")}
                        </span>
                        <Button size="sm" disabled={!isMember || !ok} onClick={() => go(`/book/${h.id}/${r.id}` + qs({ in: p.checkIn, out: p.checkOut, g: p.guests }))}>
                          {t("bookThis")}
                        </Button>
                      </div>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </section>

          {/* Amenities */}
          <section>
            <div className="eyebrow">{t("aboutStay")}</div>
            <h2 className="mt-2 text-4xl text-brand-800">{t("amenities")}</h2>
            <ul className="mt-6 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3">
              {h.amenities.map((a) => (
                <li key={a} className="flex items-center gap-3 text-sm text-stone-700">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-brand-700 ring-1 ring-gold-300 shadow-[var(--shadow-card)]"><Ico name={a} className="h-5 w-5" /></span>
                  {b(AMENITIES[a])}
                </li>
              ))}
            </ul>
          </section>

          {/* Nearby */}
          <section>
            <div className="eyebrow">{b(city.name)}</div>
            <h2 className="mt-2 text-4xl text-brand-800">{t("nearbyTitle")}</h2>
            <p className="mt-2 text-sm text-stone-600">{t("nearbySub")}</p>
            <div className="mt-6 grid gap-5 md:grid-cols-[1.1fr_1fr]">
              <div className="grain relative min-h-[240px] overflow-hidden rounded-[22px]">
                <PhotoImg photo={CITY_PHOTOS[h.cityId].card} w={900} fallback={<CityScene cityId={h.cityId} />} className="absolute inset-0" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#08170d]/90 via-[#08170d]/30 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 z-[2] p-6 text-white">
                  <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-300">{t("nearestLandmark")}</div>
                  <div className="mt-1 font-display text-3xl text-ivory">{b(h.landmark)}</div>
                  <div className="mt-1 text-sm text-white/80">{h.distanceKm} km</div>
                </div>
              </div>
              <div className="rounded-[22px] bg-white p-6 ring-1 ring-stone-200/80">
                <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-500">{t("inTheCity")}</div>
                <ul className="mt-4 divide-y divide-stone-100">
                  {city.highlights.map((x) => (
                    <li key={x.en} className="flex items-center gap-3 py-3 text-[15px] text-stone-700">
                      <Ico name="temple" className="h-5 w-5 shrink-0 text-gold-500" />{b(x)}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* Policies */}
          <section>
            <h2 className="text-4xl text-brand-800">{t("policies")}</h2>
            <dl className="mt-6 grid gap-px overflow-hidden rounded-[22px] bg-stone-200/70 ring-1 ring-stone-200/80 sm:grid-cols-2">
              <div className="bg-white p-5"><dt className="text-[11px] uppercase tracking-[0.16em] text-stone-500">{t("checkInTime")}</dt><dd className="mt-1 font-display text-2xl text-brand-800">{h.checkIn}</dd></div>
              <div className="bg-white p-5"><dt className="text-[11px] uppercase tracking-[0.16em] text-stone-500">{t("checkOutTime")}</dt><dd className="mt-1 font-display text-2xl text-brand-800">{h.checkOut}</dd></div>
              <div className="bg-white p-5 text-sm text-stone-700">{t("idRequired")}</div>
              <div className="bg-white p-5 text-sm text-stone-700">{b({ en: `Free cancellation up to ${rule(s, "free_cancel_days")} days before check-in. After that, ${rule(s, "late_cancel_forfeit_pct")}% of the points are kept.`, hi: `चेक-इन से ${rule(s, "free_cancel_days")} दिन पहले तक मुफ्त कैंसलेशन। उसके बाद ${rule(s, "late_cancel_forfeit_pct")}% पॉइंट्स कट जाते हैं।` })} <Badge tone="amber">{t("pendingPolicy")}</Badge></div>
              <div className="bg-white p-5 text-sm text-stone-700 sm:col-span-2">{t("promise2")}</div>
            </dl>
          </section>
        </div>

        {/* Sticky booking panel (desktop) */}
        <aside className="hidden lg:block">
          <div className="sticky top-28">{bookingPanel}</div>
        </aside>
      </div>

      {/* Phone and tablet: booking bar above the tab bar */}
      <div className="fixed inset-x-0 bottom-[calc(64px+env(safe-area-inset-bottom))] z-30 border-t border-gold-200 bg-white/95 px-4 py-3 backdrop-blur sm:bottom-0 lg:hidden">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <div>
            <div className="text-[10px] uppercase tracking-[0.16em] text-stone-500">{t("fromPts")}</div>
            <div className="font-display text-2xl leading-none text-brand-800 tabular-nums">{pts(fromPrice)} <span className="font-sans text-xs text-stone-500">{t("points")}</span></div>
          </div>
          {isMember ? (
            <Button size="sm" onClick={toRooms} disabled={!open.length}>{open.length ? t("chooseRoom") : t("soldOut")}</Button>
          ) : (
            <Button size="sm" variant="gold" onClick={() => go("/plans")}>{t("joinNow")}</Button>
          )}
        </div>
      </div>

      {shown !== null && createPortal(<Lightbox hotel={h} start={shown} onClose={() => setShown(null)} />, document.body)}
    </div>
  );
}

export function Compare({ route }: { route: Route }) {
  const { s, t, b, act } = useStore();
  const p = readSearch(s, route.q);
  const nights = diffDays(p.checkIn, p.checkOut);
  const list = s.compare.map((id) => s.hotels.find((h) => h.id === id)!).filter(Boolean);
  const priceFor = (h: Hotel) => priceStay(s, nights, Math.min(p.guests, 2), 2, { cityId: h.cityId, checkIn: p.checkIn });
  if (!list.length)
    return (
      <div>
        <PageTitle title={t("compareTitle")} />
        <Notice tone="sky">{t("compareEmpty")}</Notice>
        <Button className="mt-4" onClick={() => go("/search")}>{t("search")}</Button>
      </div>
    );
  const rows: [string, (h: Hotel) => ReactNode][] = [
    [t("area"), (h) => b(h.area)],
    [t("category"), (h) => t(h.category)],
    [t("distance"), (h) => `${h.distanceKm} km · ${b(h.landmark)}`],
    [t("pointsPerNight"), (h) => `${pts(priceFor(h).perNight)} (${pts(priceFor(h).points)} ${t("forStay")})`],
    ["★", (h) => `${h.rating.avg.toFixed(1)} (${h.rating.count})`],
    [t("instantConfirm"), (h) => (instantFor(s, h) ? "✓" : "–")],
    [t("available"), (h) => (hotelAvailable(s, h, p.checkIn, p.checkOut, p.guests) ? `✓ ${t("available")}` : t("soldOut"))],
    [t("roomTypes"), (h) => h.rooms.map((r) => b(r.name)).join(", ")],
    [t("checkInTime"), (h) => h.checkIn],
    ...Object.keys(AMENITIES).map((a) => [b(AMENITIES[a]), (h: Hotel) => (h.amenities.includes(a) ? "✓" : "–")] as [string, (h: Hotel) => ReactNode]),
  ];
  return (
    <div>
      <PageTitle title={t("compareTitle")} sub={`${fmtDate(p.checkIn, s.lang)} → ${fmtDate(p.checkOut, s.lang)} · ${p.guests} ${t("guests")}`} />
      {/* Fits the screen on phones: narrow label column, hotels share the rest */}
      <Card className="overflow-hidden">
        <table className="w-full table-fixed text-xs sm:text-sm">
          <colgroup>
            <col className="w-[5.5rem] sm:w-40" />
            {list.map((h) => <col key={h.id} />)}
          </colgroup>
          <thead>
            <tr className="border-b border-stone-200 bg-stone-50">
              <th className="p-2 sm:p-3" />
              {list.map((h) => (
                <th key={h.id} className="p-2 text-left align-top sm:p-3">
                  <div className="text-sm font-bold leading-snug">{b(h.name)}</div>
                  <div className="mt-2 flex flex-col items-start gap-1 sm:flex-row sm:gap-2">
                    <Button size="sm" className="!px-2.5 !py-1.5 text-xs whitespace-nowrap sm:text-sm" onClick={() => go(`/hotel/${h.id}` + qs({ in: p.checkIn, out: p.checkOut, g: p.guests }))}>{t("viewHotel")}</Button>
                    <button className="text-xs font-semibold text-brand-700" onClick={() => act((d) => void (d.compare = d.compare.filter((x) => x !== h.id)))}>{t("remove")}</button>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, f]) => (
              <tr key={label} className="border-b border-stone-100 last:border-0">
                <td className="p-2 font-semibold text-stone-500 sm:p-3">{label}</td>
                {list.map((h) => <td key={h.id} className="break-words p-2 sm:p-3">{f(h)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
