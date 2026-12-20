"use client";
import { useStore } from "@/lib/store";
import { available, fmtDate, pts, rule } from "@/lib/engine";
import { cx } from "./ui";

// The membership card: a dark card with gold foil details. Shown on the home
// page (as a sample), membership plans, payment success and the wallet.
export function MemberCard({ sample = false, className }: { sample?: boolean; className?: string }) {
  const { s, t } = useStore();
  const m = s.member.membership;
  const showReal = !sample && m;
  const points = showReal ? available(s) : rule(s, "membership_points");
  const name = showReal ? s.member.name : "Aman Sharma";
  const valid = showReal ? fmtDate(m!.end, s.lang) : "365 days";
  const expired = showReal && m!.status === "expired";
  return (
    <div className={cx("w-full max-w-sm rounded-[20px] bg-gradient-to-br from-gold-200 via-gold-400 to-gold-500 p-[1.5px] shadow-[0_30px_60px_-28px_rgba(30,8,12,0.85)]", expired && "grayscale", className)}>
      <div className="sheen relative aspect-[1.6/1] overflow-hidden rounded-[19px] bg-[radial-gradient(120%_140%_at_0%_0%,#5e1826_0%,#2a0a12_55%,#16060a_100%)] p-5 text-white">
        {/* fine gold guilloche, like a banknote */}
        <svg viewBox="0 0 200 120" className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.16]" preserveAspectRatio="xMidYMid slice" aria-hidden>
          <g fill="none" stroke="#dcbd7a" strokeWidth="0.35">
            {Array.from({ length: 18 }, (_, i) => (
              <ellipse key={i} cx="160" cy="18" rx={20 + i * 6} ry={12 + i * 4} />
            ))}
          </g>
        </svg>
        <div className="relative flex h-full flex-col">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-full ring-1 ring-gold-300/70">
                <span className="font-display text-[13px] gold-text">MOS</span>
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-gold-200/80">Stays</span>
            </div>
            <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-gold-200/90">{expired ? t("expired") : t("member")}</span>
          </div>
          {/* chip */}
          <div className="mt-3 h-7 w-10 rounded-md bg-gradient-to-br from-gold-200 via-gold-300 to-gold-500 opacity-90 shadow-inner" aria-hidden>
            <div className="m-[5px] h-[calc(100%-10px)] rounded-sm border border-brand-800/25" />
          </div>
          <div className="mt-auto">
            <div className="text-[10px] font-medium uppercase tracking-[0.2em] text-gold-200/70">{t("availablePts")}</div>
            <div className="font-display text-[2.4rem] leading-none tabular-nums gold-text">{pts(points)}</div>
            <div className="mt-3 flex items-end justify-between text-[11px] tracking-wide">
              <span className="font-semibold uppercase tracking-[0.14em] text-white/90">{name}</span>
              <span className="text-white/60">{t("expires")} {valid}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
