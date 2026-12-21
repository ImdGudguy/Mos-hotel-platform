"use client";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { CITIES } from "@/lib/data";
import { addDays, inr, pts, rule } from "@/lib/engine";
import { go, qs } from "@/lib/router";
import { Button, Field, inputCls, PhotoImg, Reveal } from "@/components/ui";
import { CITY_PHOTOS, HERO_PHOTO } from "@/lib/photos";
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
        <Button type="submit" className={compact ? "w-full whitespace-nowrap !px-4" : "w-full whitespace-nowrap !px-4 md:h-[44px] md:!px-6"}>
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
  const steps = [t("step1"), t("step2"), t("step3")];

  return (
    <div className="space-y-20 sm:space-y-28">
      {/* Hero */}
      <section className="-mx-4 -mt-6 sm:mx-0 sm:mt-0">
        <div className="relative overflow-hidden sm:rounded-[28px]">
          <div className="ken-burns absolute inset-0 origin-center">
            <PhotoImg photo={HERO_PHOTO} w={2000} eager fallback={<VaranasiScene title="Varanasi ghats at dusk" align="bottom" />} />
          </div>
          <div className="absolute inset-0 bg-gradient-to-r from-[#1c060c]/92 via-[#2a0a14]/60 to-[#2a0a14]/10" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1c060c]/70 via-transparent to-transparent" />
          <div className="relative px-6 pb-32 pt-14 text-white sm:px-14 sm:pb-40 sm:pt-24">
            <Reveal>
              <span className="eyebrow !text-gold-300">{t("heroEyebrow")}</span>
              <h1 className="mt-4 max-w-2xl text-[2.75rem] text-ivory sm:text-[4.25rem]">{t("heroTitle")}</h1>
              <div className="mt-5 h-px w-24 bg-gradient-to-r from-gold-300 to-transparent" />
              <p className="mt-5 max-w-lg text-[15px] font-light leading-relaxed text-white/85 sm:text-lg">{t("heroSub")}</p>
              {!isMember && (
                <Button variant="gold" className="mt-8" onClick={() => go("/plans")}>
                  {t("joinNow")} · {inr(rule(s, "membership_price"))} + GST
                </Button>
              )}
            </Reveal>
          </div>
        </div>
        <Reveal delay={150} className="relative z-10 mx-4 -mt-20 sm:mx-10 sm:-mt-24">
          <div className="rounded-3xl bg-white p-5 ring-1 ring-gold-200/70 shadow-[var(--shadow-lift)] sm:p-6">
            <div className="mb-4 font-display text-xl text-brand-800">{t("whereTo")}</div>
            <SearchForm />
          </div>
        </Reveal>
      </section>

      {/* Stats band */}
      <Reveal>
        <section className="grid grid-cols-2 divide-gold-200 rounded-3xl bg-white py-6 ring-1 ring-gold-200/60 sm:grid-cols-4 sm:divide-x">
          {[
            { n: String(CITIES.length), l: t("statCities") },
            { n: String(activeHotels), l: t("statHotels") },
            { n: pts(rule(s, "membership_points")), l: t("statPoints") },
            { n: `${nightsPerYear}`, l: t("statNights") },
          ].map((x) => (
            <div key={x.l} className="px-4 py-3 text-center">
              <div className="font-display text-4xl text-brand-800 tabular-nums sm:text-5xl">{x.n}</div>
              <div className="mt-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-500">{x.l}</div>
            </div>
          ))}
        </section>
      </Reveal>

      {/* Cities */}
      <section>
        <Reveal className="mb-8 text-center">
          <span className="eyebrow">{t("heroEyebrow")}</span>
          <h2 className="mt-2 text-4xl text-brand-800 sm:text-5xl">{t("hotels")}</h2>
        </Reveal>
        <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
          {CITIES.map((c, i) => {
            const n = s.hotels.filter((h) => h.cityId === c.id && h.status === "active").length;
            return (
              <Reveal key={c.id} delay={i * 90}>
                <button
                  onClick={() => go("/search" + qs({ city: c.id, in: addDays(s.today, 3), out: addDays(s.today, 4), g: 2 }))}
                  className="card-lift group relative block aspect-[3/4] w-full overflow-hidden rounded-[22px] text-left shadow-[var(--shadow-card)] sm:aspect-[4/5]"
                >
                  <div className="absolute inset-0 transition duration-[1200ms] ease-out group-hover:scale-110">
                    <PhotoImg photo={CITY_PHOTOS[c.id].card} w={800} fallback={<CityScene cityId={c.id} title={c.name.en} />} />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1c060c]/85 via-[#1c060c]/10 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-4 text-white sm:p-5">
                    <div className="font-display text-2xl sm:text-3xl">{b(c.name)}</div>
                    <div className="mt-1 line-clamp-2 text-xs font-light text-white/80 sm:text-sm">{b(c.tagline)}</div>
                    <div className="mt-3 h-px w-10 bg-gold-300 transition-all duration-500 group-hover:w-20" />
                    <div className="mt-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-200">{n} {t("partnerHotels")}</div>
                  </div>
                </button>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* How it works */}
      <section>
        <Reveal className="mb-10 text-center">
          <h2 className="text-4xl text-brand-800 sm:text-5xl">{t("howItWorks")}</h2>
        </Reveal>
        <ol className="relative grid gap-10 md:grid-cols-3 md:gap-8">
          <div className="gold-rule absolute left-[16%] right-[16%] top-7 hidden md:block" aria-hidden />
          {steps.map((x, i) => (
            <Reveal key={i} delay={i * 120}>
              <li className="relative text-center">
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-white font-display text-2xl text-brand-800 ring-1 ring-gold-300 shadow-[var(--shadow-card)]">
                  {i + 1}
                </span>
                <p className="mx-auto mt-4 max-w-xs text-[15px] leading-relaxed text-stone-700">{x}</p>
              </li>
            </Reveal>
          ))}
        </ol>
      </section>

      {/* Membership spotlight */}
      <Reveal>
        <section className="relative overflow-hidden rounded-[28px] bg-[radial-gradient(110%_120%_at_100%_0%,#5e1826_0%,#2a0a12_60%,#16060a_100%)] text-white">
          <div className="grid items-center gap-10 p-7 sm:p-14 md:grid-cols-2">
            <div>
              <span className="eyebrow !text-gold-300">{t("membership")}</span>
              <h2 className="mt-3 text-4xl text-ivory sm:text-5xl">{t("cardTitle")}</h2>
              <p className="mt-4 font-light leading-relaxed text-white/75">{t("cardSub")}</p>
              <ul className="mt-6 space-y-3">
                {[t("cardPoint1"), t("cardPoint2"), t("cardPoint3")].map((x) => (
                  <li key={x} className="flex items-center gap-3 text-sm text-white/90">
                    <span className="grid h-6 w-6 place-items-center rounded-full ring-1 ring-gold-300/60 text-gold-300"><Ico name="check" className="h-3.5 w-3.5" /></span>
                    {x}
                  </li>
                ))}
              </ul>
              <Button variant="gold" className="mt-8" onClick={() => go(isMember ? "/wallet" : "/plans")}>
                {isMember ? t("goWallet") : `${t("joinNow")} · ${inr(rule(s, "membership_price"))} + GST`}
              </Button>
            </div>
            <div className="flex justify-center md:justify-end">
              <MemberCard sample={!isMember} className="rotate-[-5deg] transition duration-700 hover:rotate-0" />
            </div>
          </div>
        </section>
      </Reveal>

      {/* Why MOS */}
      <section>
        <Reveal className="mb-10 text-center">
          <h2 className="text-4xl text-brand-800 sm:text-5xl">{t("whyTitle")}</h2>
        </Reveal>
        <div className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {why.map((w, i) => (
            <Reveal key={w.title} delay={i * 90}>
              <div>
                <span className="grid h-12 w-12 place-items-center rounded-full bg-gold-100 text-brand-700 ring-1 ring-gold-200"><Ico name={w.icon} /></span>
                <h3 className="mt-4 font-display text-2xl text-brand-800">{w.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">{w.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Closing band */}
      <Reveal>
        <section className="relative overflow-hidden rounded-[28px]">
          <div className="absolute inset-0"><PhotoImg photo={CITY_PHOTOS.varanasi.banner} w={1800} fallback={<CityScene cityId="ayodhya" />} /></div>
          <div className="absolute inset-0 bg-gradient-to-r from-[#2a0a12]/92 via-[#2a0a12]/60 to-[#2a0a12]/20" />
          <div className="relative flex flex-col items-start gap-5 p-8 text-white sm:flex-row sm:items-center sm:justify-between sm:p-14">
            <div>
              <h2 className="text-4xl text-ivory sm:text-5xl">{t("ctaTitle")}</h2>
              <p className="mt-2 font-light text-white/80">{t("ctaSub")}</p>
            </div>
            <Button variant="gold" onClick={() => go("/search")}>
              <Ico name="search" className="h-4 w-4" /> {t("search")}
            </Button>
          </div>
        </section>
      </Reveal>
    </div>
  );
}
