"use client";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useStore } from "@/lib/store";
import { calm } from "./motion";
import { cx } from "./ui";

// Cards that move along by themselves and can be sent back and forth. The track
// is a native scroller, so a finger or trackpad moves it at full speed; script
// only decides which card is next. Touching anything stops the automatic turn.
export function Carousel({ label, heading, sub, count, children, center, dark, every = 6500 }: {
  label: string; heading: ReactNode; sub?: ReactNode; count: number; children: (active: number) => ReactNode; center?: boolean; dark?: boolean; every?: number;
}) {
  const { b } = useStore();
  const track = useRef<HTMLUListElement>(null);
  const [i, setI] = useState(0);
  const [end, setEnd] = useState(false);
  const [auto, setAuto] = useState(false);
  const [seen, setSeen] = useState(false);
  const [over, setOver] = useState(false);

  const spots = useCallback(() => {
    const el = track.current!;
    const max = el.scrollWidth - el.clientWidth;
    const pad = parseFloat(getComputedStyle(el).paddingLeft);
    return { max, at: ([...el.children] as HTMLElement[]).map((c) => Math.max(0, Math.min(max, center ? c.offsetLeft - (el.clientWidth - c.offsetWidth) / 2 : c.offsetLeft - pad))) };
  }, [center]);

  const to = useCallback((n: number) => {
    const { at } = spots();
    track.current!.scrollTo({ left: at[(n + count) % count], behavior: calm() ? "instant" : "smooth" });
  }, [spots, count]);

  useEffect(() => {
    setAuto(!calm());
    const el = track.current!;
    let raf = 0;
    const read = () => {
      raf = 0;
      const { at, max } = spots();
      const x = el.scrollLeft;
      setEnd(x >= max - 4);
      setI(at.reduce((best, v, k) => (Math.abs(v - x) < Math.abs(at[best] - x) ? k : best), 0));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(read); };
    read();
    el.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.5 });
    io.observe(el);
    return () => { cancelAnimationFrame(raf); el.removeEventListener("scroll", on); window.removeEventListener("resize", on); io.disconnect(); };
  }, [spots]);

  useEffect(() => {
    if (!auto || !seen || over) return;
    const id = setTimeout(() => { if (!document.hidden) to(end ? 0 : i + 1); }, every);
    return () => clearTimeout(id);
  }, [auto, seen, over, i, end, to, every]);

  const step = (n: number) => { setAuto(false); to(n); };
  const knob = cx("grid h-12 w-12 place-items-center rounded-full border transition-colors", dark ? "border-gold-400/70 text-gold-200 hover:bg-gold-400 hover:text-brand-900" : "border-brand-800/40 text-brand-800 hover:bg-brand-800 hover:text-gold-200");
  const arrow = (d: string) => <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>;
  return (
    <div role="region" aria-roledescription="carousel" aria-label={label}
      onKeyDown={(e) => { if (e.key === "ArrowRight") step(end ? 0 : i + 1); if (e.key === "ArrowLeft") step(i - 1); }}
      onPointerEnter={(e) => { if (e.pointerType === "mouse") setOver(true); }} onPointerLeave={() => setOver(false)}
      onFocus={(e) => { if (e.target.matches(":focus-visible")) setAuto(false); }}
    >
      <div className="mx-auto flex max-w-[1500px] flex-wrap items-end justify-between gap-x-10 gap-y-6 px-5 sm:px-8">
        <div>
          <h2 className={cx("text-[clamp(2.6rem,5vw,5rem)] leading-none", dark ? "text-white" : "text-brand-800")}>{heading}</h2>
          {sub && <p className={cx("mt-4 max-w-md", dark ? "text-white/75" : "text-stone-700")}>{sub}</p>}
        </div>
        <div className="flex items-center gap-3">
          <span className={cx("mr-2 tabular-nums", dark ? "text-white/75" : "text-stone-600")} aria-live={auto ? "off" : "polite"}>{(end ? count - 1 : i) + 1} / {count}</span>
          <button className={knob} onClick={() => step(i - 1)} aria-label={b({ en: "Previous card", hi: "पिछला कार्ड" })}>{arrow("M14.500 5.500 8 12l6.500 6.500")}</button>
          <button className={knob} onClick={() => step(end ? 0 : i + 1)} aria-label={b({ en: "Next card", hi: "अगला कार्ड" })}>{arrow("M9.500 5.500 16 12l-6.500 6.500")}</button>
          <button className={cx("grid h-12 w-10 place-items-center", dark ? "text-white/75 hover:text-white" : "text-brand-800/70 hover:text-brand-800")} onClick={() => setAuto((a) => !a)} aria-label={auto ? b({ en: "Stop the cards moving", hi: "कार्ड रोकें" }) : b({ en: "Let the cards move", hi: "कार्ड चलाएं" })}>
            {arrow(auto ? "M9 6v12M15 6v12" : "M8.500 6v12l9-6z")}
          </button>
        </div>
      </div>
      <ul ref={track} onPointerDown={() => setAuto(false)} className={cx("car mt-10 flex snap-x snap-mandatory overflow-x-auto", center ? "car-c gap-4 lg:gap-8" : "car-s gap-6 lg:gap-9")}>
        {children(i)}
      </ul>
    </div>
  );
}
