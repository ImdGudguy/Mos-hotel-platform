"use client";
import { useState } from "react";
import type { ReactNode } from "react";
import { useStore } from "@/lib/store";
import { AMENITIES, CITIES } from "@/lib/data";
import { addDays, diffDays, fmtDate, hotelAvailable, priceStay, pts, rangeLeft } from "@/lib/engine";
import { go, qs, type Route } from "@/lib/router";
import type { Hotel, State } from "@/lib/types";
import { Badge, Button, Card, cx, HotelArt, Notice, PageTitle, PhotoImg, Verified } from "@/components/ui";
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

export function Search({ route }: { route: Route }) {
  const { s, t, b } = useStore();
  const p = readSearch(s, route.q);
  const nights = diffDays(p.checkIn, p.checkOut);
  const price = priceStay(s, nights, Math.min(p.guests, 2), 2);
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
        <div className="absolute inset-0"><PhotoImg photo={CITY_PHOTOS[p.city].banner} w={1800} eager fallback={<CityScene cityId={p.city} />} /></div>
        <div className="absolute inset-0 bg-gradient-to-b from-[#1c060c]/70 to-[#1c060c]/25" />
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
                    <h3 className="font-display text-2xl text-brand-800">{b(h.name)}</h3>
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
                    <div className="mt-3 text-sm">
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

export function HotelDetail({ route }: { route: Route }) {
  const { s, t, b } = useStore();
  const h = s.hotels.find((x) => x.id === route.path[1]);
  if (!h) return <Notice tone="rose">Hotel not found.</Notice>;
  const p = readSearch(s, route.q);
  const nights = diffDays(p.checkIn, p.checkOut);
  const isMember = s.member.membership?.status === "active";
  const city = CITIES.find((c) => c.id === h.cityId)!;
  return (
    <div className="space-y-6">
      <button onClick={() => go("/search" + qs({ city: h.cityId, in: p.checkIn, out: p.checkOut, g: p.guests }))} className="text-sm font-semibold text-brand-700">
        ← {t("back")}
      </button>
      <div className="-mx-4 grid h-64 grid-cols-3 grid-rows-2 gap-2 overflow-hidden sm:mx-0 sm:h-[26rem] sm:rounded-[28px]">
        <div className="col-span-3 row-span-2 sm:col-span-2"><HotelArt hotel={h} className="h-full" w={1400} /></div>
        <div className="hidden sm:block"><HotelArt hotel={h} variant="city" className="h-full" w={700} /></div>
        <div className="hidden sm:block"><HotelArt hotel={h} offset={2} className="h-full" w={700} /></div>
      </div>
      <div className="overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-[var(--shadow-card)]">
        <div className="p-5">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-4xl text-brand-800 sm:text-5xl">{b(h.name)}</h1>
            <Badge tone="brand">{t(h.category)}</Badge>
            <Verified />
          </div>
          <p className="mt-1 text-sm text-stone-600">{b(h.area)}, {b(city.name)} · {h.distanceKm} {t("fromLandmark")} {b(h.landmark)}</p>
          <p className="mt-3 text-stone-700">{b(h.description)}</p>
          <div className="mt-3 flex gap-2">
            <a className="text-sm font-semibold text-brand-700 underline" href={`https://www.google.com/maps/search/${encodeURIComponent(h.area.en + ", " + city.name.en)}`} target="_blank" rel="noreferrer">
              Map ↗
            </a>
          </div>
        </div>
      </div>

      {!isMember && <Notice>{t("membersOnly")} <button className="font-bold underline" onClick={() => go("/plans")}>{t("joinNow")}</button></Notice>}

      <section>
        <h2 className="mb-1 text-3xl text-brand-800">{t("rooms")}</h2>
        <p className="mb-3 text-sm text-stone-600">{fmtDate(p.checkIn, s.lang)} → {fmtDate(p.checkOut, s.lang)} · {nights} {nights > 1 ? t("nights") : t("night")} · {p.guests} {t("guests")}</p>
        <div className="grid gap-3 md:grid-cols-2">
          {h.rooms.map((r) => {
            const left = rangeLeft(s, h.id, r.id, p.checkIn, p.checkOut);
            const fits = r.maxGuests + (r.allowsExtraGuest ? 1 : 0) >= p.guests;
            const price = priceStay(s, nights, p.guests, r.maxGuests);
            return (
              <Card key={r.id} className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-bold">{b(r.name)}</div>
                    <div className="text-xs text-stone-600">{t("upTo")} {r.maxGuests} {t("guestsIncluded")}</div>
                    {r.allowsExtraGuest && <div className="text-xs text-stone-600">{t("extraGuestAllowed")}</div>}
                  </div>
                  <div className="text-right">
                    <div className="font-display text-3xl text-brand-800 tabular-nums">{pts(price.points)}</div>
                    <div className="text-xs text-stone-500">{t("points")} {t("forStay")}</div>
                    {price.cash > 0 && <div className="text-xs font-semibold text-stone-700">+ ₹{price.cash.toLocaleString("en-IN")} {t("extraGuestCharge")}</div>}
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <span className={left > 0 && fits ? "text-sm font-semibold text-emerald-700" : "text-sm font-semibold text-rose-700"}>
                    {left > 0 && fits ? `${left} ${t("roomsLeft")}` : t("soldOut")}
                  </span>
                  <Button
                    size="sm"
                    disabled={!isMember || left < 1 || !fits}
                    onClick={() => go(`/book/${h.id}/${r.id}` + qs({ in: p.checkIn, out: p.checkOut, g: p.guests }))}
                  >
                    {t("bookThis")}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <Card className="p-4">
          <h2 className="mb-4 text-2xl text-brand-800">{t("amenities")}</h2>
          <ul className="grid grid-cols-2 gap-2.5 text-sm text-stone-700">
            {h.amenities.map((a) => <li key={a} className="flex items-center gap-2"><span className="grid h-9 w-9 place-items-center rounded-full bg-gold-100 text-brand-700 ring-1 ring-gold-200"><Ico name={a} className="h-4 w-4" /></span>{b(AMENITIES[a])}</li>)}
          </ul>
        </Card>
        <Card className="p-4">
          <h2 className="mb-4 text-2xl text-brand-800">{t("policies")}</h2>
          <ul className="space-y-1 text-sm text-stone-700">
            <li>{t("checkInTime")}: {h.checkIn}</li>
            <li>{t("checkOutTime")}: {h.checkOut}</li>
            <li>{t("idRequired")}</li>
            <li>{t("cancelTerms")} <Badge tone="amber">{t("pendingPolicy")}</Badge></li>
          </ul>
        </Card>
      </section>
    </div>
  );
}

export function Compare({ route }: { route: Route }) {
  const { s, t, b, act } = useStore();
  const p = readSearch(s, route.q);
  const nights = diffDays(p.checkIn, p.checkOut);
  const list = s.compare.map((id) => s.hotels.find((h) => h.id === id)!).filter(Boolean);
  const price = priceStay(s, nights, Math.min(p.guests, 2), 2);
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
    [t("pointsPerNight"), (h) => `${pts(price.perNight)} (${pts(price.points)} ${t("forStay")})`],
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
