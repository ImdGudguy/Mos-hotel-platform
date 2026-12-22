"use client";
import { useStore } from "@/lib/store";
import { LogoMark } from "./Logo";
import { available, fmtDate, pts, rule } from "@/lib/engine";
import { cx } from "./ui";

// The membership card: a dark card with gold foil details. Shown on the home
// page (as a sample), membership plans, payment success and the wallet.
export function MemberCard({ sample = false, className, balance, mint }: { sample?: boolean; className?: string; balance?: number; mint?: boolean }) {
  const { s, t } = useStore();
  const m = s.member.membership;
  const showReal = !sample && m;
  const points = balance ?? (showReal ? available(s) : rule(s, "membership_points"));
  const name = showReal ? s.member.name : "Aman Sharma";
  const valid = showReal ? fmtDate(m!.end, s.lang) : "365 days";
  const expired = showReal && m!.status === "expired";
  return (
    <div className={cx(mint && "mint", "w-full max-w-sm text-left rounded-[20px] bg-gradient-to-br from-gold-200 via-gold-400 to-gold-500 p-[1.5px] shadow-[0_30px_60px_-28px_rgba(8,26,14,0.85)]", expired && "grayscale", className)}>
      <div className="sheen relative aspect-[1.6/1] overflow-hidden rounded-[19px] bg-[radial-gradient(120%_140%_at_0%_0%,#1a4529_0%,#0f2c19_55%,#091a0f_100%)] p-5 text-white">
        {/* fine gold guilloche, like a banknote */}
        <svg viewBox="0 0 200 120" className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.16]" preserveAspectRatio="xMidYMid slice" aria-hidden>
          <g fill="none" stroke="#e2c467" strokeWidth="0.35">
            {Array.from({ length: 18 }, (_, i) => (
              <ellipse key={i} pathLength={1} style={{ "--i": i } as React.CSSProperties} cx="160" cy="18" rx={20 + i * 6} ry={12 + i * 4} />
            ))}
          </g>
        </svg>
        <div className="relative flex h-full flex-col">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2">
              <LogoMark className="h-9 w-9" roof="#eedb9e" />
              <span className="leading-none">
                <span className="block text-[15px] font-semibold text-gold-100">MOS</span>
                <span className="mt-0.5 block text-[8px] font-medium text-gold-200/80">My Own Space</span>
              </span>
            </div>
            <span className="text-[10px] font-semibold text-gold-200/90">{expired ? t("expired") : t("member")}</span>
          </div>
          {/* chip */}
          <div className="chip mt-3 h-7 w-10 rounded-md bg-gradient-to-br from-gold-200 via-gold-300 to-gold-500 opacity-90 shadow-inner" aria-hidden>
            <div className="m-[5px] h-[calc(100%-10px)] rounded-sm border border-brand-800/25" />
          </div>
          <div className="mt-auto">
            <div className="text-[10px] font-medium text-gold-200/70">{t("availablePts")}</div>
            <div className="font-display text-[2.4rem] leading-none tabular-nums gold-text">{pts(points)}</div>
            <div className="mt-3 flex items-end justify-between text-[11px]">
              <span className="font-semibold text-white/90">{mint ? [...name].map((c, i) => <span key={i} className="stamp" style={{ "--i": i } as React.CSSProperties}>{c === " " ? "\u00a0" : c}</span>) : name}</span>
              <span className="text-white/60">{t("expires")} {valid}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
