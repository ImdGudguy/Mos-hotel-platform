"use client";
import { useStore } from "@/lib/store";
import { available, fmtDate, pts, rule } from "@/lib/engine";
import { cx } from "./ui";

// The membership card: shown on the home page (as a sample) and in the wallet.
export function MemberCard({ sample = false, className }: { sample?: boolean; className?: string }) {
  const { s, t } = useStore();
  const m = s.member.membership;
  const showReal = !sample && m;
  const points = showReal ? available(s) : rule(s, "membership_points");
  const name = showReal ? s.member.name : "Aman Sharma";
  const valid = showReal ? fmtDate(m!.end, s.lang) : "365 days";
  const expired = showReal && m!.status === "expired";
  return (
    <div
      className={cx(
        "relative aspect-[1.6/1] w-full max-w-sm overflow-hidden rounded-2xl p-5 text-white shadow-[0_20px_40px_-18px_rgba(124,45,18,0.7)]",
        expired ? "bg-gradient-to-br from-stone-600 to-stone-800" : "bg-gradient-to-br from-brand-800 via-brand-600 to-amber-500",
        className,
      )}
    >
      {/* decorative rings, like a rangoli */}
      <svg viewBox="0 0 200 200" className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 opacity-25" aria-hidden>
        <g fill="none" stroke="white" strokeWidth="1.2">
          {[90, 74, 58, 42, 26].map((r) => <circle key={r} cx="100" cy="100" r={r} />)}
          {Array.from({ length: 16 }, (_, i) => {
            const a = (i * Math.PI) / 8;
            return <path key={i} d={`M100 100L${100 + 90 * Math.cos(a)} ${100 + 90 * Math.sin(a)}`} />;
          })}
        </g>
      </svg>
      <div className="relative flex h-full flex-col">
        <div className="flex items-center justify-between">
          <span className="rounded-md bg-white/15 px-2 py-1 text-sm font-black tracking-tight backdrop-blur">MOS</span>
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/80">{expired ? t("expired") : t("member")}</span>
        </div>
        <div className="mt-auto">
          <div className="text-[11px] font-medium text-white/75">{t("availablePts")}</div>
          <div className="text-3xl font-extrabold tabular-nums leading-none">{pts(points)}</div>
          <div className="mt-3 flex items-end justify-between text-xs">
            <span className="font-semibold">{name}</span>
            <span className="text-white/80">{t("expires")}: {valid}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
