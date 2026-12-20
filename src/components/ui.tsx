"use client";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import type { BookingStatus, Hotel } from "@/lib/types";
import { useStore } from "@/lib/store";

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" | "danger" | "success"; size?: "sm" | "md" };
export function Button({ variant = "primary", size = "md", className, ...p }: BtnProps) {
  const v = {
    primary: "bg-brand-600 text-white hover:bg-brand-700 disabled:bg-stone-300",
    secondary: "bg-white text-stone-800 border border-stone-300 hover:bg-stone-100 disabled:text-stone-400",
    ghost: "text-brand-700 hover:bg-brand-50",
    danger: "bg-white text-rose-700 border border-rose-300 hover:bg-rose-50",
    success: "bg-emerald-600 text-white hover:bg-emerald-700",
  }[variant];
  const s = size === "sm" ? "px-3 py-1.5 text-sm" : "px-4 py-2.5 text-sm";
  return <button {...p} className={cx("inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition disabled:cursor-not-allowed", v, s, className)} />;
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx("rounded-xl border border-stone-200 bg-white", className)}>{children}</div>;
}

export function Badge({ children, tone = "stone" }: { children: ReactNode; tone?: "stone" | "amber" | "emerald" | "rose" | "sky" | "brand" | "violet" }) {
  const t = {
    stone: "bg-stone-100 text-stone-700",
    amber: "bg-amber-100 text-amber-800",
    emerald: "bg-emerald-100 text-emerald-800",
    rose: "bg-rose-100 text-rose-800",
    sky: "bg-sky-100 text-sky-800",
    brand: "bg-brand-100 text-brand-800",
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
      <div className={cx("mt-1 text-2xl font-bold tabular-nums", tone === "brand" && "text-brand-700", tone === "amber" && "text-amber-700", tone === "rose" && "text-rose-700")}>{value}</div>
      {sub && <div className="mt-1 text-xs text-stone-500">{sub}</div>}
    </Card>
  );
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold text-stone-600">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-stone-500">{hint}</span>}
    </label>
  );
}

export const inputCls = "w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200";

export function PageTitle({ title, sub, right }: { title: ReactNode; sub?: ReactNode; right?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-stone-900">{title}</h1>
        {sub && <p className="mt-1 text-sm text-stone-600">{sub}</p>}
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

// Placeholder art: no real hotel photos in the prototype.
export function HotelArt({ hotel, hue, className }: { hotel: Hotel; hue: number; className?: string }) {
  const initials = hotel.name.en.split(" ").slice(0, 2).map((w) => w[0]).join("");
  return (
    <div
      className={cx("relative flex items-end overflow-hidden", className)}
      style={{ background: `linear-gradient(135deg, hsl(${hue} 70% 55%), hsl(${(hue + 30) % 360} 60% 35%))` }}
      aria-hidden
    >
      <svg viewBox="0 0 200 80" className="absolute inset-x-0 bottom-0 w-full opacity-25" preserveAspectRatio="none">
        <path d="M0 80V52l14-8v-14l6-6 6 6v14l14 8h10V40l10-12 10 12v16h20V30l12-14 12 14v26h18V44l8-8 8 8v12h14l12-10 14 10v24z" fill="white" />
      </svg>
      <span className="relative m-3 rounded-md bg-black/25 px-2 py-1 text-xs font-bold tracking-widest text-white">{initials}</span>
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
