"use client";
import { useEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import type { BookingStatus, Hotel } from "@/lib/types";
import { useStore } from "@/lib/store";
import { CityScene, RoomScene } from "./art";
import { CITY_PHOTOS, roomPhoto, type Photo } from "@/lib/photos";

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" | "danger" | "success" | "gold"; size?: "sm" | "md" };
export function Button({ variant = "primary", size = "md", className, ...p }: BtnProps) {
  const v = {
    primary: "bg-brand-700 text-ivory shadow-[0_8px_20px_-10px_rgb(20_59_33/0.7)] hover:bg-brand-800 disabled:bg-stone-300 disabled:text-white disabled:shadow-none",
    secondary: "bg-white text-brand-800 border border-gold-300 hover:bg-gold-100/60 disabled:text-stone-400",
    ghost: "text-brand-700 hover:bg-brand-50",
    gold: "shimmer text-brand-800 shadow-[0_10px_24px_-12px_rgb(165_130_31/0.9)]",
    danger: "bg-white text-rose-700 border border-rose-300 hover:bg-rose-50",
    success: "bg-emerald-600 text-white hover:bg-emerald-700",
  }[variant];
  const s = size === "sm" ? "px-3.5 py-1.5 text-sm" : "px-5 py-2.5 text-sm tracking-wide";
  return <button {...p} className={cx("inline-flex items-center justify-center gap-2 rounded-full font-semibold transition active:scale-[0.98] disabled:cursor-not-allowed", v, s, className)} />;
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx("rounded-2xl bg-white ring-1 ring-stone-900/[0.04] shadow-[var(--shadow-card)]", className)}>{children}</div>;
}

export function Badge({ children, tone = "stone" }: { children: ReactNode; tone?: "stone" | "amber" | "emerald" | "rose" | "sky" | "brand" | "violet" }) {
  const t = {
    stone: "bg-stone-100 text-stone-700",
    amber: "bg-amber-100 text-amber-800",
    emerald: "bg-emerald-100 text-emerald-800",
    rose: "bg-rose-100 text-rose-800",
    sky: "bg-sky-100 text-sky-800",
    brand: "bg-gold-100 text-brand-800 ring-1 ring-gold-200",
    violet: "bg-violet-100 text-violet-800",
  }[tone];
  return <span className={cx("inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold whitespace-nowrap", t)}>{children}</span>;
}

const STATUS_TONE: Record<BookingStatus, Parameters<typeof Badge>[0]["tone"]> = {
  pending: "amber",
  confirmed: "emerald",
  checked_in: "sky",
  completed: "stone",
  no_show: "rose",
  rejected: "rose",
  auto_cancelled: "rose",
  cancelled: "stone",
  hotel_failure: "rose",
};
export function StatusBadge({ status }: { status: BookingStatus }) {
  const { t } = useStore();
  return <Badge tone={STATUS_TONE[status]}>{t(`st_${status}`)}</Badge>;
}

export function Stat({ label, value, sub, tone }: { label: string; value: ReactNode; sub?: ReactNode; tone?: "brand" | "amber" | "rose" }) {
  return (
    <Card className="p-4">
      <div className="text-xs font-medium text-stone-500">{label}</div>
      <div className={cx("mt-1 text-2xl font-semibold tabular-nums", tone === "brand" && "text-brand-700", tone === "amber" && "text-amber-700", tone === "rose" && "text-rose-700")}>{value}</div>
      {sub && <div className="mt-1 text-xs text-stone-500">{sub}</div>}
    </Card>
  );
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-stone-500">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-stone-500">{hint}</span>}
    </label>
  );
}

export const inputCls = "w-full rounded-xl border border-stone-200 bg-ivory/60 px-3.5 py-2.5 text-[15px] text-stone-900 transition focus:border-gold-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-gold-100";

export function PageTitle({ title, sub, right }: { title: ReactNode; sub?: ReactNode; right?: ReactNode }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-4xl text-brand-800 sm:text-[2.75rem]">{title}</h1>
        {sub && <p className="mt-2 text-sm text-stone-600">{sub}</p>}
      </div>
      {right}
    </div>
  );
}

export function Notice({ tone = "amber", children }: { tone?: "amber" | "rose" | "emerald" | "sky"; children: ReactNode }) {
  const t = {
    amber: "border-amber-200 bg-amber-50 text-amber-900",
    rose: "border-rose-200 bg-rose-50 text-rose-900",
    emerald: "border-emerald-200 bg-emerald-50 text-emerald-900",
    sky: "border-sky-200 bg-sky-50 text-sky-900",
  }[tone];
  return <div className={cx("rounded-lg border px-3 py-2.5 text-sm", t)}>{children}</div>;
}

// A photo that falls back to an illustration if it cannot load (offline, or a
// host that blocks outside images). Fades in once loaded.
// Widths offered to the browser; it picks the smallest that is sharp for the screen.
const WIDTHS = [480, 800, 1200, 1600, 2000, 2600];

export function PhotoImg({ photo, w = 1200, className, fallback, eager, sizes = "(max-width: 640px) 100vw, 50vw" }: { photo: Photo; w?: number; className?: string; fallback: ReactNode; eager?: boolean; sizes?: string }) {
  const widths = [...WIDTHS.filter((x) => x < w), w];
  const [state, setState] = useState<"loading" | "ok" | "failed">("loading");
  if (state === "failed") return <div className={cx("h-full w-full", className)}>{fallback}</div>;
  return (
    <div className={cx("relative h-full w-full overflow-hidden bg-stone-300", className)}>
      {state === "loading" && <div className="absolute inset-0 opacity-60">{fallback}</div>}
      <img
        src={photo.src(w)}
        srcSet={widths.map((x) => `${photo.src(x)} ${x}w`).join(", ")}
        sizes={sizes}
        alt={photo.alt}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        referrerPolicy="no-referrer"
        onLoad={() => setState("ok")}
        onError={() => setState("failed")}
        className={cx("absolute inset-0 h-full w-full object-cover transition-opacity duration-700", state === "ok" ? "opacity-100" : "opacity-0")}
        style={{ objectPosition: photo.position ?? "50% 50%" }}
      />
    </div>
  );
}

export const hotelSeed = (hotel: Hotel) => Number(hotel.id.replace(/\D/g, "")) + hotel.cityId.length;

// Hotel image: a sample room photo (the city's photo for variant "city"),
// with the illustrated scene as the fallback.
export function HotelArt({ hotel, className, variant = "room", offset = 0, w = 900, sizes }: { hotel: Hotel; hue?: number; className?: string; variant?: "room" | "city"; offset?: number; w?: number; sizes?: string }) {
  const seed = hotelSeed(hotel) + offset;
  const fallback = variant === "city" ? <CityScene cityId={hotel.cityId} /> : <RoomScene seed={seed} premium={hotel.category === "premium"} view={hotel.cityId} />;
  const photo = variant === "city" ? CITY_PHOTOS[hotel.cityId]?.banner : roomPhoto(seed);
  return (
    <div className={cx(className?.includes("absolute") ? "" : "relative", "overflow-hidden bg-stone-200", className)}>
      {photo ? <PhotoImg photo={photo} w={w} fallback={fallback} sizes={sizes} /> : fallback}
    </div>
  );
}

export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 sm:items-center sm:p-4" onClick={onClose}>
      <div className="max-h-[90vh] w-full overflow-y-auto rounded-t-2xl bg-white p-5 sm:max-w-lg sm:rounded-2xl" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={title}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold">{title}</h2>
          <button onClick={onClose} className="rounded-md p-1 text-stone-500 hover:bg-stone-100" aria-label="Close">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Table({ head, rows, empty, stack }: { head: ReactNode[]; rows: ReactNode[][]; empty?: string; stack?: boolean }) {
  // On phones, tables with more than three columns turn into stacked cards:
  // the first cell is the card's title, the rest are label / value lines.
  const asCards = stack ?? head.length > 3;
  const isBlank = (c: ReactNode) => c === "" || c === null || c === undefined || c === false;
  return (
    <>
      {asCards && (
        <div className="divide-y divide-stone-100 sm:hidden">
          {rows.length === 0 && <div className="px-3 py-6 text-center text-sm text-stone-500">{empty ?? "Nothing yet"}</div>}
          {rows.map((r, i) => (
            <div key={i} className="space-y-1.5 px-3 py-3">
              <div className="text-sm font-semibold">{r[0]}</div>
              {r.slice(1).map((c, j) =>
                isBlank(c) ? null : isBlank(head[j + 1]) ? (
                  <div key={j} className="text-sm">{c}</div>
                ) : (
                  <div key={j} className="flex items-start justify-between gap-4 text-sm">
                    <span className="shrink-0 text-xs text-stone-500">{head[j + 1]}</span>
                    <span className="min-w-0 text-right">{c}</span>
                  </div>
                ),
              )}
            </div>
          ))}
        </div>
      )}
      <div className={cx("overflow-x-auto", asCards && "hidden sm:block")}>
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-stone-200 text-xs uppercase tracking-wide text-stone-500">
              {head.map((h, i) => (
                <th key={i} className="px-3 py-2 font-semibold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={head.length} className="px-3 py-6 text-center text-stone-500">{empty ?? "Nothing yet"}</td>
              </tr>
            )}
            {rows.map((r, i) => (
              <tr key={i} className="border-b border-stone-100 last:border-0">
                {r.map((c, j) => (
                  <td key={j} className="px-3 py-2.5 align-top">{c}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

// Fades content up the first time it scrolls into view.
export function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") return el.classList.add("in");
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && (el.classList.add("in"), io.disconnect())),
      { rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={cx("reveal", className)} style={{ animationDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

export function Verified({ light }: { light?: boolean }) {
  const { s } = useStore();
  return (
    <span className={cx("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold", light ? "bg-white/90 text-brand-800 backdrop-blur" : "bg-gold-100 text-brand-800 ring-1 ring-gold-200")}>
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-gold-500" fill="currentColor" aria-hidden>
        <path d="M12 2l2.4 2.1 3.2-.3.9 3.1 2.8 1.6-1.1 3 1.1 3-2.8 1.6-.9 3.1-3.2-.3L12 22l-2.4-2.1-3.2.3-.9-3.1-2.8-1.6 1.1-3-1.1-3 2.8-1.6.9-3.1 3.2.3z" />
        <path d="M8.5 12.2l2.3 2.3 4.7-4.8" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {s.lang === "hi" ? "MOS द्वारा सत्यापित" : "Verified by MOS"}
    </span>
  );
}

// Gold ornamental divider: a small lotus between two fine rules.
export function Ornament({ className, light }: { className?: string; light?: boolean }) {
  const c = light ? "#e2c467" : "#d4ac3b";
  return (
    <div className={cx("flex items-center justify-center gap-3", className)} aria-hidden>
      <span className="h-px w-16 bg-gradient-to-r from-transparent sm:w-24" style={{ backgroundImage: `linear-gradient(90deg, transparent, ${c})` }} />
      <svg viewBox="0 0 40 20" className="h-4 w-8" fill="none" stroke={c} strokeWidth="1.1">
        <path d="M20 3c3 4 3 9 0 13-3-4-3-9 0-13z" />
        <path d="M20 16c-4-1-8-4-9-8 4 0 7 3 9 8zM20 16c4-1 8-4 9-8-4 0-7 3-9 8z" />
        <path d="M20 16c-6 0-11-2-14-6 5-1 10 1 14 6zM20 16c6 0 11-2 14-6-5-1-10 1-14 6z" opacity="0.6" />
        <circle cx="20" cy="18.2" r="0.9" fill={c} />
      </svg>
      <span className="h-px w-16 sm:w-24" style={{ backgroundImage: `linear-gradient(90deg, ${c}, transparent)` }} />
    </div>
  );
}

// Section heading used across the member site.
export function SectionHead({ eyebrow, title, sub, light, align = "center" }: { eyebrow?: string; title: ReactNode; sub?: ReactNode; light?: boolean; align?: "center" | "left" }) {
  return (
    <div className={cx("mb-10", align === "center" ? "text-center" : "")}>
      {eyebrow && <div className={cx("eyebrow", light && "!text-gold-300")}>{eyebrow}</div>}
      <h2 className={cx("mt-2 text-4xl sm:text-5xl", light ? "text-ivory" : "text-brand-800")}>{title}</h2>
      {align === "center" && <Ornament className="mt-4" light={light} />}
      {sub && <p className={cx("mx-auto mt-4 max-w-2xl font-light leading-relaxed", light ? "text-white/75" : "text-stone-600")}>{sub}</p>}
    </div>
  );
}
