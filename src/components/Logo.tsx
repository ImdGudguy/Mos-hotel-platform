// MOS "My Own Space" logo: a roof over a gold ring, with an arched door and key.
// Drawn as SVG so it stays sharp at any size.
export const MOS_GREEN = "#143B21";
export const MOS_GOLD = "#D4AC3B";

export function LogoMark({ className, roof = MOS_GREEN, ring = MOS_GOLD, title }: { className?: string; roof?: string; ring?: string; title?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 43 L50 9 L90 43" stroke={roof} strokeWidth="5.5" />
      <circle cx="50" cy="56" r="28" stroke={ring} strokeWidth="3.6" />
      <path d="M40 81.5 V49 a10 10 0 0 1 20 0 V81.5" stroke={ring} strokeWidth="3.2" />
      <circle cx="50" cy="52.5" r="4.4" stroke={ring} strokeWidth="2.8" />
      <path d="M50 57 V73 M50 66.5 H53.6 M50 70.5 H53.6" stroke={ring} strokeWidth="2.8" />
    </svg>
  );
}

// Mark with the "MOS / MY OWN SPACE" wordmark beside it.
export function Logo({ light, sub, className }: { light?: boolean; sub?: string; className?: string }) {
  return (
    <span className={"flex items-center gap-2.5 " + (className ?? "")}>
      <LogoMark className="h-11 w-11 shrink-0" roof={light ? "#F4EEDC" : MOS_GREEN} />
      <span className="text-left leading-none">
        <span className={"block font-sans text-[22px] font-semibold tracking-[0.06em] " + (light ? "text-ivory" : "text-brand-800")}>MOS</span>
        <span className={"mt-1 whitespace-nowrap " + (light && !sub?.match(/[ऀ-ॿ]|Admin/) ? "hidden sm:block " : "block ") + " text-[9.5px] font-medium uppercase tracking-[0.2em] " + (light ? "text-gold-300" : "text-gold-500")}>{sub ?? "My Own Space"}</span>
      </span>
    </span>
  );
}
