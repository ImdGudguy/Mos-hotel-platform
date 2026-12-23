"use client";
import { useId, type ReactNode } from "react";
import { cx } from "./ui";

// The MOS door from the ads: a gold arch with two leaves that swing out towards
// you. Whatever is passed in shows through the opening.
export function OpenDoor({ open, children, className }: { open: boolean; children: ReactNode; className?: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const leaf = (
    <>
      <path d="M196 262 C182 150 128 52 62 24 L62 1000 L196 944Z" fill="#143b21" /><path d="M196 262 C182 150 128 52 62 24 L62 1000 L196 944Z" fill={`url(#${id})`} />
      <path d="M62 24 L50 22 L50 1006 L62 1000Z" fill="#0b2012" /><path d="M62 24 V1000" strokeWidth="3" />
      <path d="M180 282 C168 186 128 104 80 74 L80 470 L180 462Z M80 500 L180 490 L180 700 L80 726Z M80 756 L180 730 L180 920 L80 962Z" strokeWidth="2.6" />
      <path d="M170 296 C158 208 126 138 92 108 L92 456 L170 450Z M92 512 L170 504 L170 692 L92 712Z M92 766 L170 744 L170 908 L92 942Z" strokeWidth="1.2" opacity="0.6" />
      <ellipse cx="78" cy="585" rx="7" ry="11" fill="#d4ac3b" stroke="none" /><ellipse cx="78" cy="614" rx="11" ry="19" strokeWidth="4" />
    </>
  );
  return (
    <div className={cx("od relative aspect-[800/1010]", open && "od-open", className)}>
      <div className="od-gap absolute left-1/4 top-[5.94%] h-[87.7%] w-1/2 overflow-hidden bg-[#06110a]">
        {children}
        <div className="od-shut od-shut-l" aria-hidden /><div className="od-shut od-shut-r" aria-hidden />
      </div>
      <svg viewBox="0 0 800 1010" className="absolute inset-0 h-full w-full overflow-visible" fill="none" stroke="#d4ac3b" aria-hidden>
        <defs><linearGradient id={id} x1="62" x2="196" y1="0" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#2c6a40" stopOpacity="0.75" /><stop offset="1" stopColor="#0b2012" stopOpacity="0.55" /></linearGradient></defs>
        <path d="M200 944 V260 A200 200 0 0 1 600 260 V944" strokeWidth="9" /><path d="M184 944 V260 A216 216 0 0 1 616 260 V944" strokeWidth="2.4" />
        <path d="M176 944 H624 L640 962 H160Z" fill="#d4ac3b" stroke="none" /><path d="M160 962 H640 V972 H160Z" fill="#a8842a" stroke="none" />
        <g className="od-leaf">{leaf}</g>
        <g transform="matrix(-1 0 0 1 800 0)"><g className="od-leaf">{leaf}</g></g>
      </svg>
    </div>
  );
}
