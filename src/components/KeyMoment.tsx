"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useStore } from "@/lib/store";
import { CITIES } from "@/lib/data";
import { fmtDate } from "@/lib/engine";
import { play } from "@/lib/sound";
import type { Booking, Hotel } from "@/lib/types";
import { Button, cx, HotelArt } from "./ui";
import { Doorman } from "./Doorman";
import { calm } from "./motion";

// The moment a stay is confirmed: the darbaan brings the key, it turns, the doors open.
export function KeyMoment({ booking: k, hotel: h, onClose }: { booking: Booking; hotel: Hotel; onClose: () => void }) {
  const { s, b } = useStore();
  const [step, setStep] = useState(() => (calm() ? 4 : 0)); // 0 walks in, 1 offers key, 2 key in lock, 3 key turns, 4 doors open
  const city = CITIES.find((c) => c.id === h.cityId)!;
  const room = h.rooms.find((r) => r.id === k.roomTypeId)!;
  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", esc);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const ts = calm() ? [] : [
      setTimeout(() => setStep(1), 1500),
      setTimeout(() => setStep(2), 2400),
      setTimeout(() => { setStep(3); play("key"); }, 3150),
      setTimeout(() => { setStep(4); play("door"); }, 3800),
      setTimeout(() => play("bell"), 4700),
    ];
    return () => { window.removeEventListener("keydown", esc); document.body.style.overflow = prev; ts.forEach(clearTimeout); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return createPortal(
    <div className="soft-in fixed inset-0 z-[70] overflow-y-auto bg-night text-white" style={{ animationDuration: "0.4s" }} role="dialog" aria-modal="true" aria-label={b({ en: "Your key", hi: "आपकी चाबी" })}>
      <div className={cx("pointer-events-none absolute inset-0 bg-[radial-gradient(50%_60%_at_50%_45%,rgb(212_172_59/0.26),transparent)] transition-opacity duration-[1.6s]", step === 4 ? "opacity-100" : "opacity-0")} />
      <button onClick={onClose} className="absolute right-4 top-4 z-10 px-3 py-2 text-white/75 hover:text-white">{step < 4 ? b({ en: "Skip", hi: "छोड़ें" }) : b({ en: "Close", hi: "बंद करें" })}</button>
      <div className="relative mx-auto flex min-h-full max-w-6xl flex-col items-center justify-center gap-10 px-6 py-14 lg:flex-row lg:gap-20">
        <div className="relative w-[min(64vw,46svh)] shrink-0 lg:w-[min(30vw,62svh)]">
          <div className={cx("door-col", step === 4 && "open")}>
            <div className="arch door relative aspect-[3/4.4] bg-[#06110a]">
              <div className="door-photo absolute inset-0"><HotelArt hotel={h} className="h-full" w={1200} sizes="50vw" /></div>
              <div className="leaf leaf-l" aria-hidden /><div className="leaf leaf-r" aria-hidden />
            </div>
            <div className="spill pointer-events-none absolute inset-x-0 top-full h-24" aria-hidden />
          </div>
          {/* lock plate */}
          <div className={cx("absolute left-1/2 top-[55%] h-16 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-gold-400 bg-brand-900 transition-opacity duration-300", step === 4 && "opacity-0")} aria-hidden><span className="absolute left-1/2 top-1/2 h-6 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded bg-black" /></div>
          {/* the key: his hand, then the lock */}
          <svg viewBox="-30 -30 60 120" className={cx("absolute z-20 w-[21%] overflow-visible transition-all duration-700 ease-in-out", (step === 0 || step === 4) && "opacity-0")} style={{ left: step < 2 ? "35%" : "50%", top: step < 2 ? "52%" : "55%", transformOrigin: "50% 25%", transform: `translate(-50%, -25%) rotate(${step >= 3 ? 90 : 0}deg) scale(${step < 2 ? 0.6 : 1})` }} aria-hidden>
            <g fill="none" stroke="#eedb9e" strokeWidth="7" strokeLinecap="round"><circle r="15" /><path d="M0 15 V74 M0 56 H15 M0 72 H15" /></g>
            <g fill="none" stroke="#d4ac3b" strokeWidth="3"><circle r="15" /><path d="M0 16 V74" /></g>
          </svg>
          <div className="pointer-events-none absolute bottom-[-10px] left-0 h-[60%] transition-transform ease-linear" style={{ transitionDuration: "1.4s", transform: `translateX(${step === 0 ? "-10%" : "-42%"})` }}>
            <div className={step === 0 ? "walk-in h-full" : "h-full"}><Doorman pose={step === 0 ? "walk" : step < 3 ? "open" : "greet"} className="h-full" /></div>
          </div>
        </div>
        <div className={cx("max-w-md text-center transition-all duration-1000 lg:text-left", step === 4 ? "opacity-100 delay-500" : "translate-y-6 opacity-0")} aria-live="polite">
          <h1 className="text-[clamp(2.6rem,5vw,4.6rem)]">{b({ en: "Here is your key", hi: "यह रही आपकी चाबी" })}</h1>
          <p className="mt-4 text-lg text-white/85">{b({ en: `Your room at ${h.name.en} is confirmed, ${k.guestName}.`, hi: `${k.guestName}, ${h.name.hi} में आपका कमरा कन्फर्म है।` })}</p>
          <dl className="mt-7 grid grid-cols-2 gap-x-8 gap-y-4 border-t border-gold-400/50 pt-5 text-left">
            {[
              [b({ en: "Arrive", hi: "आगमन" }), `${fmtDate(k.checkIn, s.lang)}, ${h.checkIn}`],
              [b({ en: "Leave", hi: "प्रस्थान" }), `${fmtDate(k.checkOut, s.lang)}, ${h.checkOut}`],
              [b({ en: "Room", hi: "कमरा" }), b(room.name)],
              [b({ en: "Where", hi: "कहां" }), `${b(h.area)}, ${b(city.name)}`],
            ].map(([a, v]) => <div key={a}><dt className="text-sm text-gold-300">{a}</dt><dd className="mt-0.5">{v}</dd></div>)}
          </dl>
          <Button variant="gold" className="mt-8" onClick={onClose} tabIndex={step === 4 ? 0 : -1}>{b({ en: "See my voucher", hi: "मेरा वाउचर देखें" })}</Button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
