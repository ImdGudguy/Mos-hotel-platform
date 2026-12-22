"use client";
import { useEffect, useRef, useState } from "react";
import { useStore } from "@/lib/store";
import { CITIES } from "@/lib/data";
import { addDays, inr, pts, rule } from "@/lib/engine";
import { go, qs } from "@/lib/router";
import { Button, cx, Field, inputCls, Ornament, PhotoImg, Reveal, SectionHead } from "@/components/ui";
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

// Moves an element a fraction of the scroll distance for a gentle parallax.
// Off for people who prefer reduced motion.
function useParallax(factor = 0.15) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.parentElement!.getBoundingClientRect();
      const mid = r.top + r.height / 2 - window.innerHeight / 2;
      // The image is scaled up 12%, so it can move about 5.5% of its height either way without showing an edge.
      const lim = r.height * 0.055;
      const y = Math.max(-lim, Math.min(lim, -mid * factor));
      el.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) scale(1.12)`;
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); cancelAnimationFrame(raf); };
  }, [factor]);
  return ref;
}

function CityStory({ cityId, flip, index }: { cityId: string; flip: boolean; index: number }) {
  const { s, t, b } = useStore();
  const c = CITIES.find((x) => x.id === cityId)!;
  const n = s.hotels.filter((h) => h.cityId === c.id && h.status === "active").length;
  const other = s.lang === "en" ? c.name.hi : c.name.en;
  const open = () => go("/search" + qs({ city: c.id, in: addDays(s.today, 3), out: addDays(s.today, 4), g: 2 }));
  return (
    <Reveal>
      <article className="grid items-center gap-8 md:grid-cols-12 md:gap-12">
        <button onClick={open} className={cx("group relative block aspect-[4/3] overflow-hidden rounded-[28px] shadow-[var(--shadow-lift)] md:col-span-7", flip && "md:order-2")} aria-label={b(c.name)}>
          <div className="absolute inset-0 transition duration-[1.4s] ease-out group-hover:scale-[1.04]">
            <PhotoImg photo={CITY_PHOTOS[c.id].card} w={1600} sizes="(max-width: 768px) 100vw, 60vw" fallback={<CityScene cityId={c.id} />} />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-[#0b2012]/40 to-transparent opacity-0 transition duration-500 group-hover:opacity-100" />
          <span className="absolute left-5 top-5 font-display text-6xl text-white/90 drop-shadow-sm">{String(index + 1).padStart(2, "0")}</span>
        </button>
        <div className={cx("md:col-span-5", flip && "md:order-1")}>
          <div className="font-display text-2xl text-gold-500">{other}</div>
          <h3 className="mt-1 font-display text-5xl text-brand-800 sm:text-6xl">{b(c.name)}</h3>
          <div className="mt-4 h-px w-16 bg-gold-400" />
          <p className="mt-5 text-[17px] font-light leading-relaxed text-stone-700">{b(c.story)}</p>
          <ul className="mt-6 space-y-2.5">
            {c.highlights.map((h) => (
              <li key={h.en} className="flex items-start gap-3 text-[15px] text-stone-700">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rotate-45 bg-gold-400" />
                {b(h)}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Button onClick={open}>{t("exploreCity")} · {b(c.name)}</Button>
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-gold-500">{n} {t("partnerHotels")}</span>
          </div>
        </div>
      </article>
    </Reveal>
  );
}

export function Home() {
  const { s, t, b } = useStore();
  const isMember = s.member.membership?.status === "active";
  const activeHotels = s.hotels.filter((h) => h.status === "active").length;
  const nightsPerYear = Math.floor(rule(s, "membership_points") / rule(s, "single_night_points"));
  const heroPar = useParallax(0.25);
  const endPar = useParallax(0.12);
  const why = [
    { icon: "check", title: t("promise1t"), body: t("promise1") },
    { icon: "swap", title: t("promise2t"), body: t("promise2") },
    { icon: "undo", title: t("promise3t"), body: t("promise3") },
    { icon: "star", title: t("promise4t"), body: t("promise4") },
  ];
  const steps = [t("step1"), t("step2"), t("step3")];

  return (
    <div className="space-y-24 sm:space-y-32">
      {/* Cinematic hero, edge to edge */}
      <section className="full-bleed -mt-6 sm:-mt-10">
        <div className="grain relative flex min-h-[82svh] items-end overflow-hidden sm:min-h-[90svh]">
          <div ref={heroPar} className="ken-burns-off absolute inset-0 will-change-transform">
            <PhotoImg photo={HERO_PHOTO} w={2600} sizes="100vw" eager fallback={<VaranasiScene title="Varanasi ghats at dusk" align="bottom" />} />
          </div>
          <div className="absolute inset-0 bg-gradient-to-r from-[#08170d]/90 via-[#0b2012]/55 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#08170d]/85 via-transparent to-[#08170d]/30" />
          <div className="relative z-[2] mx-auto w-full max-w-6xl px-5 pb-40 pt-28 text-white sm:px-4 sm:pb-48">
            <Reveal>
              <span className="eyebrow !text-gold-300">{t("heroEyebrow")}</span>
              <h1 className="mt-5 max-w-3xl text-[3rem] text-ivory sm:text-[5.25rem]">{t("heroTitle")}</h1>
              <p className="mt-6 max-w-xl text-[16px] font-light leading-relaxed text-white/85 sm:text-lg">{t("heroSub")}</p>
              <div className="mt-9 flex flex-wrap items-center gap-5">
                {!isMember && (
                  <Button variant="gold" onClick={() => go("/plans")}>
                    {t("joinNow")} · {inr(rule(s, "membership_price"))} + GST
                  </Button>
                )}
                <button onClick={() => document.getElementById("cities")?.scrollIntoView({ behavior: "smooth" })} className="link-draw pb-1 text-sm font-medium tracking-wide text-white/90">
                  {t("exploreCity")} ↓
                </button>
              </div>
            </Reveal>
          </div>
        </div>
        <div className="relative z-10 mx-auto -mt-28 max-w-6xl px-4 sm:-mt-32">
          <Reveal delay={150}>
            <div className="rounded-[26px] bg-white p-5 ring-1 ring-gold-200/70 shadow-[0_40px_80px_-40px_rgba(8,26,14,0.55)] sm:p-7">
              <div className="mb-4 flex items-baseline justify-between gap-4">
                <div className="font-display text-2xl text-brand-800">{t("whereTo")}</div>
                <Ornament className="hidden sm:flex" />
              </div>
              <SearchForm />
            </div>
          </Reveal>
        </div>
      </section>

      {/* Stats band */}
      <Reveal>
        <section className="grid grid-cols-2 sm:grid-cols-4">
          {[
            { n: String(CITIES.length), l: t("statCities") },
            { n: String(activeHotels), l: t("statHotels") },
            { n: pts(rule(s, "membership_points")), l: t("statPoints") },
            { n: `${nightsPerYear}`, l: t("statNights") },
          ].map((x, i) => (
            <div key={x.l} className={cx("px-4 py-5 text-center", i > 0 && "sm:border-l sm:border-gold-200", i % 2 === 1 && "border-l border-gold-200 sm:border-l")}>
              <div className="font-display text-5xl text-brand-800 tabular-nums sm:text-6xl">{x.n}</div>
              <div className="mt-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-500">{x.l}</div>
            </div>
          ))}
        </section>
      </Reveal>

      {/* Editorial city stories */}
      <section id="cities" className="scroll-mt-24">
        <Reveal><SectionHead eyebrow={t("heroEyebrow")} title={b({ en: "Four cities, one membership", hi: "चार शहर, एक सदस्यता" })} /></Reveal>
        <div className="space-y-20 sm:space-y-28">
          {CITIES.map((c, i) => <CityStory key={c.id} cityId={c.id} flip={i % 2 === 1} index={i} />)}
        </div>
      </section>

      {/* How it works */}
      <section>
        <Reveal><SectionHead title={t("howItWorks")} /></Reveal>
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
        <section className="grain relative overflow-hidden rounded-[32px] bg-[radial-gradient(110%_120%_at_100%_0%,#1a4529_0%,#0f2c19_60%,#091a0f_100%)] text-white">
          <div className="relative z-[2] grid items-center gap-12 p-8 sm:p-16 md:grid-cols-2">
            <div>
              <span className="eyebrow !text-gold-300">{t("membership")}</span>
              <h2 className="mt-3 text-5xl text-ivory sm:text-6xl">{t("cardTitle")}</h2>
              <Ornament className="mt-5 !justify-start" light />
              <p className="mt-5 font-light leading-relaxed text-white/75">{t("cardSub")}</p>
              <ul className="mt-6 space-y-3">
                {[t("cardPoint1"), t("cardPoint2"), t("cardPoint3")].map((x) => (
                  <li key={x} className="flex items-center gap-3 text-sm text-white/90">
                    <span className="grid h-6 w-6 place-items-center rounded-full ring-1 ring-gold-300/60 text-gold-300"><Ico name="check" className="h-3.5 w-3.5" /></span>
                    {x}
                  </li>
                ))}
              </ul>
              <Button variant="gold" className="mt-9" onClick={() => go(isMember ? "/wallet" : "/plans")}>
                {isMember ? t("goWallet") : `${t("joinNow")} · ${inr(rule(s, "membership_price"))} + GST`}
              </Button>
            </div>
            <div className="flex justify-center md:justify-end">
              <MemberCard sample={!isMember} className="rotate-[-6deg] transition duration-700 hover:rotate-0 hover:scale-[1.03]" />
            </div>
          </div>
        </section>
      </Reveal>

      {/* The MOS promise */}
      <section className="relative">
        <Reveal><SectionHead eyebrow={t("promiseEyebrow")} title={t("promiseTitle")} /></Reveal>
        <div className="grid gap-px overflow-hidden rounded-[28px] bg-gold-200/70 ring-1 ring-gold-200/70 sm:grid-cols-2 lg:grid-cols-4">
          {why.map((w, i) => (
            <Reveal key={w.title} delay={i * 90} className="h-full">
              <div className="group h-full bg-white p-7 transition duration-500 hover:bg-ivory sm:p-8">
                <div className="flex items-center justify-between">
                  <span className="grid h-12 w-12 place-items-center rounded-full bg-brand-800 text-gold-300 ring-4 ring-gold-100 transition duration-500 group-hover:scale-105"><Ico name={w.icon} className="h-5 w-5" /></span>
                  <span className="font-display text-4xl text-gold-200 tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                </div>
                <h3 className="mt-6 font-display text-[1.7rem] leading-tight text-brand-800">{w.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-stone-600">{w.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <p className="mt-4 text-center text-xs text-stone-500">{t("pendingPolicy")}</p>
      </section>

      {/* Closing band, edge to edge */}
      <section className="full-bleed">
        <div className="grain relative flex min-h-[60svh] items-center overflow-hidden">
          <div ref={endPar} className="absolute inset-0 will-change-transform">
            <PhotoImg photo={CITY_PHOTOS.varanasi.banner} w={2600} sizes="100vw" fallback={<CityScene cityId="ayodhya" />} />
          </div>
          <div className="absolute inset-0 bg-gradient-to-r from-[#08170d]/90 via-[#0b2012]/60 to-[#0b2012]/20" />
          <div className="relative z-[2] mx-auto w-full max-w-6xl px-5 py-20 text-white sm:px-4">
            <Reveal>
              <span className="eyebrow !text-gold-300">MOS · My Own Space</span>
              <h2 className="mt-3 max-w-2xl text-5xl text-ivory sm:text-7xl">{t("ctaTitle")}</h2>
              <p className="mt-4 max-w-md font-light text-white/80">{t("ctaSub")}</p>
              <Button variant="gold" className="mt-8" onClick={() => go("/search")}>
                <Ico name="search" className="h-4 w-4" /> {t("search")}
              </Button>
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  );
}
