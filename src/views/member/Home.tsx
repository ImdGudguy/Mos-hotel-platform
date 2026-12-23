"use client";
import { Fragment, useEffect, useRef, useState, type CSSProperties } from "react";
import { useStore } from "@/lib/store";
import { CITIES } from "@/lib/data";
import { addDays, inr, pts, rule } from "@/lib/engine";
import { go, qs } from "@/lib/router";
import { Button, cx, Field, inputCls, PhotoImg } from "@/components/ui";
import { calm, Embers, River, Tilt, useCount } from "@/components/motion";
import { CITY_PHOTOS, HERO_PHOTO } from "@/lib/photos";
import { CityScene, Ico, VaranasiScene } from "@/components/art";
import { KashiDay } from "@/components/KashiDay";
import { play } from "@/lib/sound";
import { Doorman, type Pose } from "@/components/Doorman";
import { HotelStrip, OfferDeck } from "@/components/Offers";
import { MemberCard } from "@/components/MemberCard";

export function SearchForm({ initial, dark }: { initial?: { city?: string; in?: string; out?: string; g?: string }; dark?: boolean }) {
  const { s, t, b } = useStore();
  const [city, setCity] = useState(initial?.city ?? "varanasi");
  const [checkIn, setIn] = useState(initial?.in ?? addDays(s.today, 3));
  const [checkOut, setOut] = useState(initial?.out ?? addDays(s.today, 4));
  const [guests, setGuests] = useState(initial?.g ?? "2");
  return (
    <form
      className={cx("grid grid-cols-2 gap-x-5 gap-y-3 md:grid-cols-[1.4fr_1fr_1fr_0.7fr_auto] md:items-end", dark && "on-dark")}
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
        <Button type="submit" variant={dark ? "gold" : "primary"} className="h-[46px] w-full whitespace-nowrap !px-3 md:!px-7">
          <Ico name="search" className="h-4 w-4" /> {t("search")}
        </Button>
      </div>
    </form>
  );
}

let introSeen = false; // the opening plays once per visit

function Words({ text, delay }: { text: string; delay: number }) {
  return (
    <span className="words" style={{ "--d": `${delay}s` } as CSSProperties}>
      {text.split(" ").map((w, i) => (
        <Fragment key={i}><span><span style={{ "--i": i } as CSSProperties}>{w}</span></span>{" "}</Fragment>
      ))}
    </span>
  );
}

function Hero() {
  const { s, t } = useStore();
  const isMember = s.member.membership?.status === "active";
  const [intro] = useState(() => !introSeen);
  const [drawing, setDrawing] = useState(intro);
  useEffect(() => {
    introSeen = true;
    const id = setTimeout(() => setDrawing(false), 3300); // drops the opening styles
    return () => clearTimeout(id);
  }, []);
  const d = intro ? 2.3 : 0.1;
  return (
    <section className={cx("relative overflow-hidden bg-night text-white", drawing && "intro")}>
      <div className="hero-photo absolute inset-0">
        <div className="hero-drift absolute inset-0">
          <PhotoImg photo={HERO_PHOTO} w={2600} sizes="100vw" eager fallback={<VaranasiScene title="Varanasi ghats at dusk" align="bottom" />} />
        </div>
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgb(8_23_13/0.82),rgb(8_23_13/0.35)_55%,transparent_80%)] max-md:bg-[linear-gradient(0deg,rgb(8_23_13/0.7),rgb(8_23_13/0.62)_70%,transparent_88%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(0deg,rgb(8_23_13/0.95),rgb(8_23_13/0.35)_42%,transparent_65%,rgb(8_23_13/0.55))]" />
        <Embers className="absolute inset-0 h-full w-full" />
      </div>
      {drawing && (
        <svg viewBox="0 0 100 100" className="intro-mark" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path pathLength={1} className="ln" d="M10 43 L50 9 L90 43" stroke="#f3f6f0" strokeWidth="3" />
          <circle pathLength={1} className="ln" style={{ animationDelay: "0.2s" }} cx="50" cy="56" r="28" stroke="#d4ac3b" strokeWidth="2" />
          <path pathLength={1} className="ln" style={{ animationDelay: "0.4s" }} d="M40 81.5 V49 a10 10 0 0 1 20 0 V81.5" stroke="#d4ac3b" strokeWidth="1.8" />
          <g className="key" stroke="#eedb9e" strokeWidth="1.7">
            <circle pathLength={1} className="ln" style={{ animationDelay: "0.5s" }} cx="50" cy="52.5" r="4.4" />
            <path pathLength={1} className="ln" style={{ animationDelay: "0.55s" }} d="M50 57 V73" />
            <path pathLength={1} className="ln" style={{ animationDelay: "0.8s" }} d="M50 66.5 H53.6" />
            <path pathLength={1} className="ln" style={{ animationDelay: "0.8s" }} d="M50 70.5 H53.6" />
          </g>
        </svg>
      )}
      <div className="relative mx-auto flex min-h-[100svh] max-w-[1500px] flex-col justify-end px-5 pb-24 pt-28 sm:px-8 sm:pb-10">
        <h1 key={s.lang} className="max-w-[17ch] text-[clamp(2.7rem,min(6.2vw,11vh),7rem)] text-white"><Words text={t("heroTitle")} delay={d} /></h1>
        <div className="soft-in mt-5 flex flex-wrap items-center gap-x-8 gap-y-5 sm:mt-7" style={{ "--d": `${d + 0.7}s` } as CSSProperties}>
          <p className="max-w-lg text-[17px] leading-relaxed text-white/85">{t("cardSub")}</p>
          {!isMember && <Button variant="gold" onClick={() => go("/plans")}>{t("joinNow")}, {inr(rule(s, "membership_price"))} + GST</Button>}
        </div>
        <div className="soft-in mt-8 border-t border-white/25 pt-5 sm:mt-12" style={{ "--d": `${d + 1}s` } as CSSProperties}>
          <SearchForm dark />
        </div>
      </div>
    </section>
  );
}

function CityDoor({ cityId, open, onPoint, onLeave }: { cityId: string; open: boolean; onPoint: () => void; onLeave: () => void }) {
  const { s, t, b } = useStore();
  const c = CITIES.find((x) => x.id === cityId)!;
  const n = s.hotels.filter((h) => h.cityId === c.id && h.status === "active").length;
  const other = s.lang === "en" ? c.name.hi : c.name.en;
  const ref = useRef<HTMLDivElement>(null);
  // Phones have no cursor: a door opens in the middle of the screen and closes as it leaves.
  const [near, setNear] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: "-46% 0px -34% 0px" });
    io.observe(ref.current!.querySelector(".arch")!);
    return () => io.disconnect();
  }, []);
  const wide = useWide();
  const isOpen = wide ? open : near || calm();
  return (
    <div
      ref={ref}
      className={cx("city door-col group min-w-0", isOpen && "open")}
      onPointerEnter={(e) => { if (e.pointerType === "mouse") onPoint(); }}
      onPointerLeave={(e) => { if (e.pointerType === "mouse") onLeave(); }}
    >
      <button
        onClick={() => go("/search" + qs({ city: c.id, in: addDays(s.today, 3), out: addDays(s.today, 4), g: 2 }))}
        onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) onPoint(); }}
        onBlur={onLeave}
        className="block w-full text-left outline-offset-8"
        aria-label={`${b(c.name)}, ${n} ${t("partnerHotels")}`}
      >
        <div className="relative">
          <div className="arch door relative h-[112vw] max-h-[600px] bg-[#06110a] lg:h-[50vh]">
            <div className="door-photo absolute inset-0"><PhotoImg photo={CITY_PHOTOS[c.id].card} w={1600} sizes="(max-width: 1024px) 100vw, 30vw" fallback={<CityScene cityId={c.id} />} /></div>
            <div className={cx("absolute inset-0 bg-night transition-opacity duration-1000", isOpen ? "opacity-0" : "opacity-60")} aria-hidden />
            <div className="leaf leaf-l" aria-hidden><span className="knob right-[7%]" /></div>
            <div className="leaf leaf-r" aria-hidden><span className="knob left-[7%]" /></div>
          </div>
          {!wide && <Doorman pose={isOpen ? "open" : "greet"} className="absolute -left-3 bottom-[-6px] h-[58%]" />}
          <div className="spill pointer-events-none absolute inset-x-0 top-full h-20" aria-hidden />
        </div>
        <div className="relative pt-5">
          <div className="flex items-baseline justify-between gap-3">
            <span className={cx("font-display text-[clamp(2rem,2.7vw,2.9rem)] leading-none transition-colors duration-500", isOpen ? "text-gold-200" : "text-white")}>{b(c.name)}</span>
            <span className="font-display text-lg text-gold-300">{other}</span>
          </div>
          <p className="mt-3 line-clamp-3 text-[15px] leading-relaxed text-white/75 lg:line-clamp-2">{b(c.story)}</p>
          <span className="link-draw mt-3 inline-block pb-0.5 text-[15px] font-medium text-gold-200">{t("exploreCity")} ({n})</span>
        </div>
      </button>
    </div>
  );
}

function useWide() {
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const q = window.matchMedia("(min-width: 1024px)");
    const on = () => setWide(q.matches);
    on();
    q.addEventListener("change", on);
    return () => q.removeEventListener("change", on);
  }, []);
  return wide;
}

// The darbaan looks after the four doors. Point at one and he comes over while it
// opens; move away and it closes. Left alone, he walks the row and opens each in turn.
function CityDoors() {
  const { t } = useStore();
  const row = useRef<HTMLDivElement>(null);
  const wide = useWide();
  const [seen, setSeen] = useState(false);
  const [point, setPoint] = useState<number | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const [man, setMan] = useState<{ x: number; ms: number; pose: Pose; back: boolean }>({ x: -400, ms: 0, pose: "greet", back: false });
  const at = useRef({ i: -1, x: -400 });

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.45 });
    io.observe(row.current!);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!wide || !seen || calm()) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const after = (ms: number, fn: () => void) => void timers.push(setTimeout(fn, ms));
    // Walks to door i and returns how long that takes.
    const walk = (i: number, hurry: boolean) => {
      const door = row.current!.querySelectorAll<HTMLElement>(".door-col")[i];
      const x = door.offsetLeft - 30;
      const dist = Math.abs(x - at.current.x);
      const ms = dist < 4 ? 0 : Math.max(450, Math.min(hurry ? 850 : 1900, dist * (hurry ? 1.1 : 3.4)));
      if (ms) setMan({ x, ms, pose: "walk", back: x < at.current.x });
      at.current = { i, x };
      after(ms, () => setMan({ x, ms: 0, pose: "open", back: false }));
      return ms;
    };
    if (point !== null) {
      setOpen(point);
      play("door");
      walk(point, true);
    } else {
      setOpen(null);
      const round = (i: number) => {
        const ms = walk(i, false);
        after(ms + 150, () => setOpen(i));
        after(ms + 3400, () => { setOpen(null); setMan((m) => ({ ...m, pose: "greet" })); });
        after(ms + 5200, () => round((i + 1) % CITIES.length));
      };
      const first = at.current.i < 0;
      if (!first) after(150, () => setMan((m) => ({ ...m, ms: 0, pose: "greet" })));
      after(first ? 200 : 2200, () => round((at.current.i + 1) % CITIES.length));
    }
    return () => timers.forEach(clearTimeout);
  }, [wide, seen, point]);

  return (
    <section id="cities" className="overflow-x-clip bg-night text-white">
      <div className="mx-auto flex max-w-[1500px] flex-col justify-center px-5 py-20 sm:px-8 lg:min-h-screen">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-3 lg:mb-7">
          <h2 className="text-[clamp(2.6rem,5vw,5rem)] leading-none">{t("doorsTitle")}</h2>
          <p className="max-w-xs text-white/75">{t("doorsSub")}</p>
        </div>
        <div ref={row} className="relative flex flex-col gap-16 lg:flex-row lg:gap-10">
          {CITIES.map((c, i) => (
            <CityDoor key={c.id} cityId={c.id} open={open === i || (wide && calm())} onPoint={() => setPoint(i)} onLeave={() => setPoint((p) => (p === i ? null : p))} />
          ))}
          {wide && !calm() && (
            <div className="pointer-events-none absolute left-0 top-0 flex h-[50vh] max-h-[600px] items-end" style={{ transform: `translateX(${man.x}px)`, transition: `transform ${man.ms}ms cubic-bezier(0.35, 0, 0.55, 1)` }}>
              <Doorman pose={man.pose} back={man.back} className="mb-[-8px] h-[33vh] max-h-[390px]" />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

// The card on the left lives through the three steps you read on the right.
function CardStory() {
  const { s, t, b } = useStore();
  const isMember = s.member.membership?.status === "active";
  const full = rule(s, "membership_points"), night = rule(s, "single_night_points");
  const [step, setStep] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const items = [...ref.current!.querySelectorAll<HTMLElement>("[data-step]")];
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      const i = items.indexOf(e.target as HTMLElement);
      if (e.isIntersecting) setStep(i + 1);
      else if (i === 0 && e.boundingClientRect.top > 0) setStep(0);
    }), { rootMargin: "-50% 0px -42% 0px" });
    items.forEach((x) => io.observe(x));
    return () => io.disconnect();
  }, []);
  const balance = useCount(step === 0 ? 0 : step < 3 ? full : full - night);
  const turn = ["rotateY(-32deg) rotateX(14deg) rotateZ(-7deg)", "rotateY(-14deg) rotateX(8deg) rotateZ(-4deg)", "rotateY(16deg) rotateX(6deg) rotateZ(4deg)", "rotateY(0) rotateX(0) rotateZ(0)"][step];
  const steps = [t("step1"), t("step2"), t("step3")];
  return (
    <section className="bg-ivory">
      <div className="mx-auto max-w-[1500px] px-5 pt-24 sm:px-8 lg:pt-36">
        <h2 className="max-w-[14ch] text-[clamp(2.8rem,6vw,6rem)] leading-[1.02] text-brand-800">{t("cardTitle")}</h2>
        <div ref={ref} className="mt-10 grid gap-x-16 lg:mt-0 lg:grid-cols-2">
          <div className="sticky top-[64px] z-10 -mx-5 flex flex-col items-center self-start bg-gradient-to-b from-ivory from-85% to-transparent px-8 pb-10 pt-6 sm:mx-0 lg:top-0 lg:h-screen lg:justify-center lg:bg-none lg:pt-20">
            <Tilt className="w-full max-w-[300px] sm:max-w-[440px] xl:max-w-[540px]">
              <div className="transition-transform duration-1000 ease-[cubic-bezier(0.2,0.8,0.2,1)]" style={{ transform: turn }}>
                <MemberCard sample balance={balance} className="!max-w-none" />
              </div>
            </Tilt>
            <p className={cx("mt-7 h-6 text-brand-800 transition-opacity duration-500 lg:mt-12", step === 3 ? "opacity-100" : "opacity-0")} aria-hidden={step !== 3}>
              {b({ en: `One night in Kashi: ${pts(night)} points`, hi: `काशी में एक रात: ${pts(night)} पॉइंट्स` })}
            </p>
          </div>
          <ol className="relative">
            {steps.map((x, i) => (
              <li key={i} data-step className="flex min-h-[46vh] flex-col justify-center border-brand-800/15 lg:min-h-[78vh] lg:[&:not(:first-child)]:border-t">
                <span className={cx("font-display text-7xl transition-colors duration-700", step === i + 1 ? "text-gold-400" : "text-brand-200")}>{i + 1}</span>
                <p className={cx("mt-4 max-w-md text-[clamp(1.4rem,2vw,1.9rem)] leading-snug transition-colors duration-700", step === i + 1 ? "text-brand-800" : "text-brand-800/45")}>{x}</p>
                {i === 2 && <div className="mt-8"><Button onClick={() => go(isMember ? "/wallet" : "/plans")}>{isMember ? t("goWallet") : `${t("joinNow")}, ${inr(rule(s, "membership_price"))} + GST`}</Button></div>}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

export function Home() {
  const { t } = useStore();
  const promises = ([1, 2, 3, 4] as const).map((i) => ({ title: t(`promise${i}t`), body: t(`promise${i}`) }));
  return (
    <div>
      <Hero />
      <OfferDeck />
      <CityDoors />
      <KashiDay />
      <HotelStrip />
      <CardStory />

      <section className="bg-ivory">
        <div className="mx-auto max-w-[1500px] px-5 py-24 sm:px-8 lg:py-36">
          <h2 className="mb-10 text-[clamp(2.6rem,5vw,5rem)] leading-none text-brand-800 lg:mb-16">{t("promiseTitle")}</h2>
          <dl className="border-t border-brand-800/20">
            {promises.map((x) => (
              <div key={x.title} className="promise relative grid gap-x-16 gap-y-3 border-b border-brand-800/20 py-8 lg:grid-cols-2 lg:py-11">
                <dt className="relative font-display text-[clamp(1.8rem,3vw,2.9rem)] leading-tight text-brand-800">{x.title}</dt>
                <dd className="relative max-w-xl self-center text-[17px] leading-relaxed text-stone-700">{x.body}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-5 text-sm text-stone-500">{t("pendingPolicy")}</p>
        </div>
      </section>

      <section className="relative overflow-hidden bg-[linear-gradient(180deg,#0b2012_0%,#0b2012_7%,#133d2e_12%,#0a2219_55%,#0b2012_100%)] text-white">
        <River className="absolute inset-0 h-full w-full cursor-pointer touch-pan-y" label={t("riverAlt")} />
        <div className="pointer-events-none relative mx-auto flex min-h-[92svh] max-w-[1500px] flex-col items-center justify-center px-5 py-28 text-center sm:px-8">
          <h2 className="text-[clamp(3rem,7.5vw,7.5rem)] leading-[1.02] [text-shadow:0_4px_40px_rgb(6_17_10/0.9)]">{t("ctaTitle")}</h2>
          <p className="mt-5 text-lg text-white/85 [text-shadow:0_2px_16px_rgb(6_17_10/1)]">{t("riverHint")}</p>
          <Button variant="gold" className="pointer-events-auto mt-9" onClick={() => go("/search")}>{t("search")}</Button>
        </div>
      </section>
    </div>
  );
}
