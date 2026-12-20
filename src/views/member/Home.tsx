"use client";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { CITIES } from "@/lib/data";
import { addDays, inr, pts, rule } from "@/lib/engine";
import { go, qs } from "@/lib/router";
import { Button, Card, Field, inputCls } from "@/components/ui";

export function SearchForm({ initial }: { initial?: { city?: string; in?: string; out?: string; g?: string } }) {
  const { s, t, b } = useStore();
  const [city, setCity] = useState(initial?.city ?? "varanasi");
  const [checkIn, setIn] = useState(initial?.in ?? addDays(s.today, 3));
  const [checkOut, setOut] = useState(initial?.out ?? addDays(s.today, 4));
  const [guests, setGuests] = useState(initial?.g ?? "2");
  return (
    <form
      className="grid grid-cols-2 gap-3 md:grid-cols-5"
      onSubmit={(e) => {
        e.preventDefault();
        go("/search" + qs({ city, in: checkIn, out: checkOut > checkIn ? checkOut : addDays(checkIn, 1), g: guests }));
      }}
    >
      <div className="col-span-2 md:col-span-1">
        <Field label={t("city")}>
          <select className={inputCls} value={city} onChange={(e) => setCity(e.target.value)}>
            {CITIES.map((c) => (
              <option key={c.id} value={c.id}>{b(c.name)}</option>
            ))}
          </select>
        </Field>
      </div>
      <Field label={t("checkIn")}>
        <input type="date" className={inputCls} value={checkIn} min={s.today} onChange={(e) => {
          setIn(e.target.value);
          if (checkOut <= e.target.value) setOut(addDays(e.target.value, 1));
        }} />
      </Field>
      <Field label={t("checkOut")}>
        <input type="date" className={inputCls} value={checkOut} min={addDays(checkIn, 1)} onChange={(e) => setOut(e.target.value)} />
      </Field>
      <Field label={t("guests")}>
        <select className={inputCls} value={guests} onChange={(e) => setGuests(e.target.value)}>
          {[1, 2, 3].map((n) => (
            <option key={n} value={n}>{n}</option>
          ))}
        </select>
      </Field>
      <div className="col-span-2 flex items-end md:col-span-1">
        <Button type="submit" className="w-full">{t("search")}</Button>
      </div>
    </form>
  );
}

export function Home() {
  const { s, t, b } = useStore();
  const isMember = s.member.membership?.status === "active";
  return (
    <div className="space-y-10">
      <section className="overflow-hidden rounded-2xl bg-gradient-to-br from-brand-700 via-brand-600 to-amber-500 text-white">
        <div className="px-5 pb-6 pt-8 md:px-10 md:pt-12">
          <h1 className="max-w-2xl text-3xl font-extrabold leading-tight md:text-4xl">{t("heroTitle")}</h1>
          <p className="mt-3 max-w-2xl text-base text-white/90">{t("heroSub")}</p>
          {!isMember && (
            <Button variant="secondary" className="mt-5" onClick={() => go("/plans")}>
              {t("joinNow")} · {inr(rule(s, "membership_price"))} + GST
            </Button>
          )}
        </div>
        <div className="bg-white/95 p-4 text-stone-900 md:p-5">
          <SearchForm />
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-xl font-bold">{t("hotels")}</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CITIES.map((c) => {
            const n = s.hotels.filter((h) => h.cityId === c.id && h.status === "active").length;
            return (
              <button
                key={c.id}
                onClick={() => go("/search" + qs({ city: c.id, in: addDays(s.today, 3), out: addDays(s.today, 4), g: 2 }))}
                className="group overflow-hidden rounded-xl border border-stone-200 bg-white text-left transition hover:shadow-md"
              >
                <div className="h-28" style={{ background: `linear-gradient(135deg, hsl(${c.hue} 70% 55%), hsl(${(c.hue + 30) % 360} 60% 32%))` }} />
                <div className="p-4">
                  <div className="text-lg font-bold">{b(c.name)}</div>
                  <div className="text-sm text-stone-600">{b(c.tagline)}</div>
                  <div className="mt-2 text-xs font-semibold text-brand-700">{n} {t("partnerHotels")} →</div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-xl font-bold">{t("howItWorks")}</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {[t("step1"), t("step2"), t("step3")].map((x, i) => (
            <Card key={i} className="p-5">
              <div className="mb-2 grid h-8 w-8 place-items-center rounded-full bg-brand-100 font-bold text-brand-800">{i + 1}</div>
              <p className="text-sm text-stone-700">{x}</p>
            </Card>
          ))}
        </div>
        <p className="mt-3 text-xs text-stone-500">
          {pts(rule(s, "single_night_points"))} {t("points")} / {t("night")} · {pts(rule(s, "consecutive_points"))} {t("points")} / {t("night")} (2+ {t("nights")})
        </p>
      </section>
    </div>
  );
}
