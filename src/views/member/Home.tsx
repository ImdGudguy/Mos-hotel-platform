"use client";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { CITIES } from "@/lib/data";
import { addDays, inr, pts, rule } from "@/lib/engine";
import { go, qs } from "@/lib/router";
import { Button, Field, inputCls } from "@/components/ui";
import { CityScene, Ico, VaranasiScene } from "@/components/art";
import { MemberCard } from "@/components/MemberCard";

export function SearchForm({ initial, compact }: { initial?: { city?: string; in?: string; out?: string; g?: string }; compact?: boolean }) {
  const { s, t, b } = useStore();
  const [city, setCity] = useState(initial?.city ?? "varanasi");
  const [checkIn, setIn] = useState(initial?.in ?? addDays(s.today, 3));
  const [checkOut, setOut] = useState(initial?.out ?? addDays(s.today, 4));
  const [guests, setGuests] = useState(initial?.g ?? "2");
  return (
    <form
      className="grid grid-cols-2 gap-3 md:grid-cols-[1.4fr_1fr_1fr_0.7fr_auto] md:items-end"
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
      <div className="flex items-end">
        <Button type="submit" className={compact ? "w-full" : "w-full md:h-[42px] md:px-6"}>
          <Ico name="search" className="h-4 w-4" /> {t("search")}
        </Button>
      </div>
    </form>
  );
}

export function Home() {
  const { s, t, b } = useStore();
  const isMember = s.member.membership?.status === "active";
  const activeHotels = s.hotels.filter((h) => h.status === "active").length;
  const nightsPerYear = Math.floor(rule(s, "membership_points") / rule(s, "single_night_points"));
  const why = [
    { icon: "shield", title: t("why1t"), body: t("why1") },
    { icon: "temple", title: t("why2t"), body: t("why2") },
    { icon: "language", title: t("why3t"), body: t("why3") },
    { icon: "card", title: t("why4t"), body: t("why4") },
  ];
  const steps = [
    { icon: "card", text: t("step1") },
    { icon: "search", text: t("step2") },
    { icon: "check", text: t("step3") },
  ];

  return (
    <div className="space-y-14 sm:space-y-20">
      {/* Hero */}
      <section className="-mx-4 sm:mx-0">
        <div className="relative overflow-hidden sm:rounded-3xl">
          <div className="absolute inset-0">
            <VaranasiScene title="Varanasi ghats at dusk" align="bottom" />
          </div>
          <div className="absolute inset-0 bg-gradient-to-r from-[#2a1033]/90 via-[#2a1033]/55 to-transparent" />
          <div className="relative px-5 pb-28 pt-10 text-white sm:px-10 sm:pb-36 sm:pt-16 md:pb-40">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur">
              <Ico name="pin" className="h-3.5 w-3.5" /> {t("heroEyebrow")}
            </span>
            <h1 className="mt-4 max-w-xl text-[2rem] font-extrabold leading-[1.08] tracking-tight sm:text-5xl">{t("heroTitle")}</h1>
            <p className="mt-3 max-w-lg text-[15px] text-white/85 sm:text-lg">{t("heroSub")}</p>
            {!isMember && (
              <Button variant="secondary" className="mt-6 border-0 bg-white text-brand-800 hover:bg-amber-50" onClick={() => go("/plans")}>
                {t("joinNow")} · {inr(rule(s, "membership_price"))} + GST
              </Button>
            )}
          </div>
        </div>
        <div className="relative z-10 mx-4 -mt-20 rounded-2xl border border-stone-200/70 bg-white p-4 shadow-[var(--shadow-lift)] sm:mx-8 sm:-mt-24 sm:p-5">
          <div className="mb-3 text-sm font-bold text-stone-800">{t("whereTo")}</div>
          <SearchForm />
        </div>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          { n: String(CITIES.length), l: t("statCities") },
          { n: String(activeHotels), l: t("statHotels") },
          { n: pts(rule(s, "membership_points")), l: t("statPoints") },
          { n: `${nightsPerYear}`, l: t("statNights") },
        ].map((x) => (
          <div key={x.l} className="rounded-2xl bg-gradient-to-br from-brand-50 to-amber-50 px-4 py-4 ring-1 ring-brand-100">
            <div className="text-3xl font-extrabold tracking-tight text-brand-700 tabular-nums">{x.n}</div>
            <div className="text-sm font-medium text-stone-600">{x.l}</div>
          </div>
        ))}
      </section>

      {/* Cities */}
      <section>
        <h2 className="mb-5 text-2xl font-bold tracking-tight sm:text-3xl">{t("hotels")}</h2>
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {CITIES.map((c) => {
            const n = s.hotels.filter((h) => h.cityId === c.id && h.status === "active").length;
            return (
              <button
                key={c.id}
                onClick={() => go("/search" + qs({ city: c.id, in: addDays(s.today, 3), out: addDays(s.today, 4), g: 2 }))}
                className="card-lift group relative aspect-[3/4] overflow-hidden rounded-2xl text-left shadow-[var(--shadow-card)] sm:aspect-[4/5]"
              >
                <div className="absolute inset-0 transition duration-500 group-hover:scale-105">
                  <CityScene cityId={c.id} title={c.name.en} />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-3 text-white sm:p-4">
                  <div className="text-lg font-bold sm:text-2xl">{b(c.name)}</div>
                  <div className="line-clamp-2 text-xs text-white/85 sm:text-sm">{b(c.tagline)}</div>
                  <div className="mt-2 inline-flex items-center rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur">
                    {n} {t("partnerHotels")} →
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* How it works */}
      <section>
        <h2 className="mb-5 text-2xl font-bold tracking-tight sm:text-3xl">{t("howItWorks")}</h2>
        <ol className="grid gap-4 md:grid-cols-3">
          {steps.map((x, i) => (
            <li key={i} className="relative rounded-2xl border border-stone-200/80 bg-white p-5 shadow-[var(--shadow-card)]">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-600 text-white shadow-sm shadow-brand-700/30">
                  <Ico name={x.icon} />
                </span>
                <span className="text-xs font-bold uppercase tracking-wider text-brand-700">{i + 1}</span>
              </div>
              <p className="mt-3 text-[15px] text-stone-700">{x.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Membership spotlight */}
      <section className="overflow-hidden rounded-3xl bg-stone-900 text-white">
        <div className="grid items-center gap-8 p-6 sm:p-10 md:grid-cols-2">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-4xl">{t("cardTitle")}</h2>
            <p className="mt-3 text-white/75">{t("cardSub")}</p>
            <ul className="mt-5 space-y-2.5">
              {[t("cardPoint1"), t("cardPoint2"), t("cardPoint3")].map((x) => (
                <li key={x} className="flex items-center gap-2.5 text-sm">
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-amber-400/20 text-amber-300"><Ico name="check" className="h-4 w-4" /></span>
                  {x}
                </li>
              ))}
            </ul>
            <Button className="mt-6" onClick={() => go(isMember ? "/wallet" : "/plans")}>
              {isMember ? t("goWallet") : `${t("joinNow")} · ${inr(rule(s, "membership_price"))} + GST`}
            </Button>
          </div>
          <div className="flex justify-center md:justify-end">
            <MemberCard sample={!isMember} className="rotate-[-4deg]" />
          </div>
        </div>
      </section>

      {/* Why MOS */}
      <section>
        <h2 className="mb-5 text-2xl font-bold tracking-tight sm:text-3xl">{t("whyTitle")}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {why.map((w) => (
            <div key={w.title} className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-[var(--shadow-card)]">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-700 ring-1 ring-brand-100"><Ico name={w.icon} /></span>
              <h3 className="mt-3 font-bold">{w.title}</h3>
              <p className="mt-1 text-sm text-stone-600">{w.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Closing band */}
      <section className="relative overflow-hidden rounded-3xl">
        <div className="absolute inset-0"><CityScene cityId="ayodhya" align="bottom" /></div>
        <div className="absolute inset-0 bg-gradient-to-r from-brand-800/90 to-brand-600/40" />
        <div className="relative flex flex-col items-start gap-4 p-6 text-white sm:flex-row sm:items-center sm:justify-between sm:p-10">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{t("ctaTitle")}</h2>
            <p className="mt-1 text-white/85">{t("ctaSub")}</p>
          </div>
          <Button variant="secondary" className="border-0 bg-white text-brand-800" onClick={() => go("/search")}>
            <Ico name="search" className="h-4 w-4" /> {t("search")}
          </Button>
        </div>
      </section>
      <p className="-mt-10 text-center text-xs text-stone-400 sm:-mt-14">{t("illustrative")}</p>
    </div>
  );
}
