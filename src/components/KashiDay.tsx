"use client";
import { memo, useRef, type ReactNode } from "react";
import { useStore } from "@/lib/store";
import { addDays } from "@/lib/engine";
import { go, qs } from "@/lib/router";
import { play } from "@/lib/sound";
import { Button } from "./ui";
import { calm, range, useRest, useScroll } from "./motion";

type Pal = { far: string; walls: string[]; shade: string; trim: string; win: string; lit?: string; step: string; step2: string; flag: string; w1: string; w2: string; glint: string };
const DAWN: Pal = { far: "#8c5f7c", walls: ["#6d4461", "#7a4a63", "#5d3b58", "#84526a"], shade: "#4a2e4b", trim: "#b8788a", win: "#38223c", step: "#7d5168", step2: "#65405a", flag: "#e0703c", w1: "#d98a78", w2: "#54395f", glint: "#ffd9a8" };
const DAY: Pal = { far: "#a9b7bd", walls: ["#d9a56c", "#c98a5a", "#e3bd8c", "#b9744c"], shade: "#95603f", trim: "#f2d9ae", win: "#5f3a2a", step: "#d3b28a", step2: "#b8936c", flag: "#e8541e", w1: "#6fa3a3", w2: "#2e6266", glint: "#ffffff" };
const NIGHT: Pal = { far: "#16243a", walls: ["#2b2a3f", "#332d40", "#25273b", "#3a3040"], shade: "#1b1c2e", trim: "#57434a", win: "#161726", lit: "#ffc766", step: "#4a3a3c", step2: "#362d36", flag: "#8a3a24", w1: "#1c3040", w2: "#0b1620", glint: "#ffb95a" };

const BASE = 520, WATER = 622;

// Drawn once per time of day and then only faded, so scrolling stays smooth.
const Ghat = memo(function Ghat({ id, c }: { id: string; c: Pal }) {
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) & 0xffff) / 0xffff;
  const arch = (x: number, y: number, w: number, h: number, fill: string, k: string) => <path key={k} d={`M${x} ${y + h} V${y + w / 2} A${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2} V${y + h} z`} fill={fill} />;
  const chhatri = (x: number, y: number, w: number, k: string) => (
    <g key={k}>
      <path d={`M${x + 2} ${y} V${y - w * 0.55} M${x + w - 2} ${y} V${y - w * 0.55} M${x + w / 2} ${y} V${y - w * 0.55}`} stroke={c.trim} strokeWidth="3" />
      <path d={`M${x - 4} ${y - w * 0.55} H${x + w + 4} Q${x + w} ${y - w * 1.1} ${x + w / 2} ${y - w * 1.25} Q${x} ${y - w * 1.1} ${x - 4} ${y - w * 0.55}z`} fill={c.walls[2]} />
      <path d={`M${x + w / 2} ${y - w * 1.25} v-12`} stroke={c.trim} strokeWidth="2.5" />
    </g>
  );
  const palace = (x: number, w: number, h: number, i: number) => {
    const y = BASE - h, out: ReactNode[] = [];
    out.push(<rect key="b" x={x} y={y} width={w} height={h + 10} fill={c.walls[i % 4]} />, <rect key="s" x={x + w - w * 0.13} y={y} width={w * 0.13} height={h + 10} fill={c.shade} opacity="0.4" />, <rect key="t" x={x - 4} y={y - 5} width={w + 8} height="8" fill={c.trim} />);
    const cols = Math.max(2, Math.floor(w / 34)), gap = w / cols;
    for (let r = 0; r < Math.floor((h - 26) / 52); r++) {
      out.push(<rect key={`l${r}`} x={x} y={y + 66 + r * 52} width={w} height="3" fill={c.trim} opacity="0.55" />);
      for (let q = 0; q < cols; q++) out.push(arch(x + q * gap + gap * 0.27, y + 24 + r * 52, gap * 0.46, 34, c.lit && rnd() > 0.45 ? c.lit : c.win, `w${r}-${q}`));
    }
    if (i % 2) out.push(chhatri(x + 8, y - 5, 26, "c1"), chhatri(x + w - 34, y - 5, 26, "c2"));
    return <g key={`p${x}`}>{out}</g>;
  };
  const temple = (x: number, w: number, h: number, i: number) => {
    const b = BASE + 8, m = x + w / 2;
    const side = (k: number) => `M${m - (w / 2) * k} ${b - h * 0.3} C${m - (w / 2) * k} ${b - h * 0.62} ${m - w * 0.13 * k} ${b - h * 0.86} ${m} ${b - h * 0.95} C${m + w * 0.13 * k} ${b - h * 0.86} ${m + (w / 2) * k} ${b - h * 0.62} ${m + (w / 2) * k} ${b - h * 0.3}z`;
    return (
      <g key={`t${x}`}>
        <path d={`M${m} ${b - h * 0.95} V${b - h - 58}`} stroke={c.trim} strokeWidth="3" />
        <path d={`M${m} ${b - h - 58} l44 13 l-44 14z`} fill={c.flag} />
        <path d={side(1)} fill={c.walls[(i + 3) % 4]} />
        <path d={side(0.62)} fill={c.walls[(i + 1) % 4]} />
        <path d={side(0.24)} fill={c.trim} opacity="0.6" />
        {[0.42, 0.52, 0.62, 0.72].map((k) => <path key={k} d={`M${m - w * 0.5 * (1.08 - (k - 0.3) * 1.25)} ${b - h * k} H${m + w * 0.5 * (1.08 - (k - 0.3) * 1.25)}`} stroke={c.shade} strokeWidth="2.5" opacity="0.5" />)}
        <ellipse cx={m} cy={b - h * 0.955} rx={w * 0.12} ry="7" fill={c.trim} />
        <rect x={x - 6} y={b - h * 0.32} width={w + 12} height={h * 0.32} fill={c.walls[(i + 3) % 4]} />
        <rect x={x - 10} y={b - h * 0.34} width={w + 20} height="8" fill={c.trim} />
        {arch(m - 15, b - h * 0.24, 30, h * 0.24, c.lit ?? c.win, "d")}
      </g>
    );
  };
  const town = (
    <g id={`town-${id}`}>
      <path d="M0 520 V430 h60 v-40 h70 v30 h50 l26-90 26 90 h70 v-50 h90 v40 h60 l34-120 34 120 h80 v-30 h110 v50 h70 l22-80 22 80 h90 v-60 h80 v40 h90 l30-110 30 110 h70 v-30 h100 v40 h70 v-30 h76 V520z" fill={c.far} opacity="0.75" />
      {palace(-30, 190, 170, 0)}{temple(178, 104, 262, 0)}{palace(300, 150, 214, 1)}{palace(452, 172, 142, 2)}{temple(640, 84, 214, 1)}{temple(738, 126, 306, 2)}
      {palace(884, 164, 190, 3)}{palace(1050, 140, 246, 4)}{temple(1206, 96, 236, 3)}{palace(1316, 180, 158, 5)}{palace(1498, 150, 222, 1)}
      {Array.from({ length: 9 }, (_, i) => <rect key={i} x="-20" y={BASE + 6 + i * 11} width="1660" height="12" fill={i % 2 ? c.step2 : c.step} />)}
      {[90, 268, 420, 598, 905, 1130, 1290, 1470].map((x, i) => (
        <g key={x} transform={`translate(${x} ${556 + (i % 3) * 13})`}>
          <path d="M0 0 V34" stroke={c.shade} strokeWidth="3" /><path d="M-30 4 Q0 -24 30 4 Q0 -5 -30 4z" fill={i % 2 ? c.flag : c.trim} />
          <path d={`M${14} 34 q-3 -17 5 -19 q8 2 5 19z M${-20} 34 q-3 -15 5 -17 q8 2 5 17z`} fill={i % 2 ? c.walls[3] : c.flag} opacity="0.9" />
        </g>
      ))}
    </g>
  );
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id={`w-${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c.w1} /><stop offset="1" stopColor={c.w2} /></linearGradient>
      </defs>
      {town}
      <rect y={WATER} width="1600" height="280" fill={`url(#w-${id})`} />
      <g opacity="0.24" transform={`translate(0 ${WATER * 2 - 60}) scale(1 -0.92)`}><use href={`#town-${id}`} /></g>
      <rect y={WATER} width="1600" height="280" fill={`url(#w-${id})`} opacity="0.45" />
      {Array.from({ length: 44 }, (_, i) => { const y = WATER + 8 + Math.pow(i / 44, 1.5) * 260, l = 26 + (y - WATER) * 0.55; return <rect key={i} x={(i * 389) % 1640 - 40} y={y} width={l} height={1.4 + (y - WATER) / 160} rx="1" fill={c.glint} opacity={0.2 + ((i * 7) % 5) * 0.06} />; })}
    </svg>
  );
});

function Boat({ big }: { big?: boolean }) {
  return (
    <svg viewBox="0 0 220 90" className="h-full w-full overflow-visible" aria-hidden>
      {big && <><path d="M58 50 V20 M158 50 V20" stroke="#3a2418" strokeWidth="4" /><path d="M46 22 Q108 2 170 22 L166 29 H50z" fill="#c8442c" /><path d="M46 22 Q108 2 170 22" stroke="#f0c45a" strokeWidth="3" fill="none" /></>}
      {[70, 96, 122, 146].slice(0, big ? 4 : 2).map((x, i) => <g key={x}><path d={`M${x - 9} 54 q0 -19 9 -19 q9 0 9 19z`} fill={["#e8a13a", "#f3ead6", "#b9473a", "#5c8a72"][i]} /><circle cx={x} cy="30" r="6" fill="#9c6239" /></g>)}
      {!big && <><path d="M170 52 q-3 -26 9 -27 q9 4 6 27z" fill="#f3ead6" /><circle cx="178" cy="19" r="6" fill="#9c6239" /><path className="oar" d="M182 34 L212 82" stroke="#3a2418" strokeWidth="4" strokeLinecap="round" /></>}
      <path d="M6 44 Q30 54 110 54 T214 42 Q200 78 160 80 H56 Q20 76 6 44z" fill="#2c1a14" /><path d="M9 48 Q34 58 110 58 T211 46" stroke="#d4ac3b" strokeWidth="3" fill="none" />
      <path d="M34 86 h150" stroke="#fff" strokeWidth="2.5" opacity="0.35" strokeLinecap="round" />
    </svg>
  );
}

const PRIESTS = [470, 610, 750, 890, 1030];
// The aarti: five priests on the steps, each lifting a tiered lamp.
const Aarti = memo(function Aarti() {
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" className="h-full w-full" aria-hidden>
      <defs><radialGradient id="fl"><stop offset="0" stopColor="#ffd780" stopOpacity="0.95" /><stop offset="0.25" stopColor="#ff9d3c" stopOpacity="0.5" /><stop offset="1" stopColor="#ff7a1e" stopOpacity="0" /></radialGradient></defs>
      <ellipse cx="750" cy="560" rx="480" ry="120" fill="url(#fl)" opacity="0.4" />
      {PRIESTS.map((x) => (
        <g key={x} transform={`translate(${x} 606)`}>
          <rect x="-34" y="0" width="68" height="16" fill="#7a2f22" /><rect x="-34" y="0" width="68" height="4" fill="#d4ac3b" />
          <path d="M-15 0 Q-17 -38 -9 -58 H9 Q17 -38 15 0z" fill="#e0701f" /><path d="M-9 -58 Q0 -30 13 -8" stroke="#fbe3b0" strokeWidth="5" fill="none" />
          <circle cx="0" cy="-69" r="10" fill="#9c6239" /><path d="M-10 -72 a10 10 0 0 1 20 0z" fill="#20120c" />
          <path d="M7 -54 L30 -92" stroke="#9c6239" strokeWidth="7" strokeLinecap="round" /><path d="M-7 -54 L-19 -34" stroke="#9c6239" strokeWidth="7" strokeLinecap="round" />
          <path d="M30 -88 V-128 M17 -100 H43 M20 -112 H40 M24 -124 H36" stroke="#d4ac3b" strokeWidth="4" strokeLinecap="round" />
        </g>
      ))}
      {[-40, 60, 170, 300, 1180, 1300, 1420, 1540].map((x, i) => <path key={x} transform={`translate(${x} 616)`} d="M0 0 q-3 -34 8 -38 a8 8 0 1 1 6 0 q10 4 7 38z" fill={["#3b2430", "#4b2c2c", "#2a2233"][i % 3]} />)}
    </svg>
  );
});
const Flames = memo(function Flames({ odd }: { odd: boolean }) {
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" className="h-full w-full" aria-hidden>
      {PRIESTS.flatMap((x) => [[17, -106], [30, -106], [43, -106], [20, -118], [40, -118], [30, -134]].map(([dx, dy], i) => (i % 2 === (odd ? 1 : 0) ? <g key={`${x}${i}`} transform={`translate(${x + dx} ${606 + dy})`}><circle r="22" fill="url(#fl)" /><path d="M-4 2 Q-4 -7 0 -14 Q4 -7 4 2 Q0 6 -4 2z" fill="#ffe9a8" /></g> : null)))}
      {Array.from({ length: 26 }, (_, i) => { const y = 648 + ((i * 53) % 230), k = 0.5 + (y - 640) / 210; return i % 2 === (odd ? 1 : 0) ? <g key={i} transform={`translate(${(i * 223) % 1580 + 10} ${y}) scale(${k})`}><circle cy="-8" r="34" fill="url(#fl)" /><rect x="-3" y="4" width="6" height="34" fill="#ffb95a" opacity="0.25" /><path d="M-11 0 a11 6 0 0 0 22 0z" fill="#7a3a1a" /><path d="M-3 -1 Q-3 -8 0 -14 Q3 -8 3 -1z" fill="#ffe9a8" /></g> : null; })}
    </svg>
  );
});

export function KashiDay() {
  const { s, b } = useStore();
  const ref = useRef<HTMLElement>(null);
  const rest = useRest<HTMLDivElement>();
  const evening = useRef(false);
  const still = calm();
  useScroll(ref, (el, r, vh) => {
    if (r.bottom < -50 || r.top > vh + 50) return;
    const p = calm() ? 0.95 : range(-r.top, 0, r.height - vh);
    const q = (n: string) => el.querySelector<HTMLElement>(`[data-l="${n}"]`)!;
    const show = (n: string, o: number, covered = false) => { q(n).style.opacity = covered ? "0" : o.toFixed(3); };
    const day = range(p, 0.27, 0.39), dusk = range(p, 0.54, 0.66), night = range(p, 0.71, 0.83);
    show("sky-dawn", 1, day === 1);
    show("sky-day", day, dusk === 1);
    show("sky-dusk", dusk, night === 1);
    show("sky-night", night);
    show("ghat-dawn", 1, day === 1);
    show("ghat-day", day, night === 1);
    show("ghat-night", night);
    show("warm", Math.max(1 - day, dusk) * (1 - night) * 0.8);
    show("aarti", range(p, 0.78, 0.88));
    show("f0", range(p, 0.8, 0.9)); show("f1", range(p, 0.8, 0.9));
    const a = range(p, 0.1, 0.76);
    q("sun").style.transform = `translate3d(${(34 + a * 50).toFixed(2)}vw, ${(66 - Math.sin(a * Math.PI) * 48).toFixed(2)}vh, 0)`;
    q("boat1").style.transform = `translate3d(${(-24 + p * 150).toFixed(2)}vw, 0, 0)`;
    q("boat2").style.transform = `translate3d(${(104 - p * 126).toFixed(2)}vw, 0, 0)`;
    q("birds").style.transform = `translate3d(${(10 + p * 190).toFixed(2)}vw, ${(-p * 30).toFixed(2)}vh, 0)`;
    // captions hand over one at a time
    [[-1, 0.11], [0.15, 0.3], [0.37, 0.52], [0.56, 0.72], [0.79, 2]].forEach(([from, to], i) => {
      const o = Math.min(range(p, from, from + 0.04), 1 - range(p, to, to + 0.035)), e = q(`c${i}`);
      e.style.opacity = o.toFixed(3);
      e.style.visibility = o < 0.01 ? "hidden" : "visible";
      e.style.transform = `translate3d(0, ${((1 - range(p, from, from + 0.05)) * 26).toFixed(1)}px, 0)`;
    });
    if (p > 0.8 !== evening.current) { evening.current = p > 0.8; if (evening.current) play("bell"); }
  });
  const L = ({ n, children, className, bg }: { n: string; children?: ReactNode; className?: string; bg?: string }) => <div data-l={n} className={"absolute inset-0 will-change-[opacity] " + (className ?? "")} style={{ background: bg }}>{children}</div>;
  const caps = [
    { k: b({ en: "Dawn", hi: "भोर" }), h: b({ en: "The boats leave before sunrise", hi: "सूरज से पहले नावें निकलती हैं" }), t: b({ en: "Row out from Assi Ghat and watch the whole riverfront turn gold.", hi: "अस्सी घाट से नाव लें और पूरे घाट को सुनहरा होते देखें।" }) },
    { k: b({ en: "Morning", hi: "सुबह" }), h: b({ en: "Then the temple bells", hi: "फिर मंदिर की घंटियां" }), t: b({ en: "Darshan at Kashi Vishwanath, and kachori-jalebi in the lanes outside.", hi: "काशी विश्वनाथ के दर्शन, और बाहर गलियों में कचौड़ी-जलेबी।" }) },
    { k: b({ en: "Afternoon", hi: "दोपहर" }), h: b({ en: "Slow down when the sun does", hi: "सूरज के साथ आप भी थमें" }), t: b({ en: "Go back to your own space. The river will still be there.", hi: "अपनी जगह लौटें और आराम करें। नदी यहीं रहेगी।" }) },
  ];
  return (
    <section ref={ref} className="relative bg-night text-white" style={{ height: still ? "100svh" : "460vh" }}>
      <div ref={rest} className="sticky top-0 h-[100svh] overflow-hidden">
        {L({ n: "sky-dawn", bg: "linear-gradient(180deg,#2c2547 0%,#6b3f68 34%,#d9776a 58%,#ffc888 74%)" })}
        {L({ n: "sky-day", bg: "linear-gradient(180deg,#256a94 0%,#5b9fbd 42%,#cfe3dc 74%)" })}
        {L({ n: "sky-dusk", bg: "linear-gradient(180deg,#352a5a 0%,#a1475f 38%,#f08a4a 62%,#ffd07f 76%)" })}
        {L({ n: "sky-night", bg: "radial-gradient(1.5px 1.5px at 12% 18%,#fff,transparent),radial-gradient(1.5px 1.5px at 27% 9%,#fff,transparent),radial-gradient(2px 2px at 41% 22%,#ffe9b8,transparent),radial-gradient(1.5px 1.5px at 58% 12%,#fff,transparent),radial-gradient(1.5px 1.5px at 69% 27%,#fff,transparent),radial-gradient(2px 2px at 83% 15%,#fff,transparent),radial-gradient(1.5px 1.5px at 92% 31%,#fff,transparent),linear-gradient(180deg,#060d1c 0%,#12203c 48%,#3a2b46 76%)" })}
        <div data-l="sun" className="absolute left-0 top-0 -ml-[130px] -mt-[130px] h-[260px] w-[260px] will-change-transform" style={{ background: "radial-gradient(circle,#fff6dc 0 17%,#ffdf9c 19%,rgb(255 196 110 / 0.45) 27%,rgb(255 170 90 / 0.14) 48%,transparent 68%)" }} />
        <div data-l="birds" className="absolute left-0 top-[30%] w-40 will-change-transform" aria-hidden>
          <svg viewBox="0 0 160 60" fill="none" stroke="#1d1424" strokeWidth="2.6" strokeLinecap="round" opacity="0.7"><path d="M8 30 q9 -10 17 0 q9 -10 17 0 M56 14 q8 -9 15 0 q8 -9 15 0 M84 42 q8 -9 15 0 q8 -9 15 0 M118 22 q8 -9 15 0 q8 -9 15 0" /></svg>
        </div>
        {L({ n: "ghat-dawn", children: <Ghat id="dawn" c={DAWN} /> })}
        {L({ n: "ghat-day", children: <Ghat id="day" c={DAY} /> })}
        {L({ n: "ghat-night", children: <Ghat id="night" c={NIGHT} /> })}
        {L({ n: "aarti", children: <Aarti /> })}
        <div className="flick absolute inset-0">{L({ n: "f0", children: <Flames odd={false} /> })}</div>
        <div className="flick flick-b absolute inset-0">{L({ n: "f1", children: <Flames odd /> })}</div>
        <div data-l="boat2" className="absolute bottom-[21%] left-0 w-[clamp(110px,13vw,210px)] will-change-transform"><div className="bob"><Boat /></div></div>
        <div data-l="boat1" className="absolute bottom-[7%] left-0 w-[clamp(180px,24vw,390px)] will-change-transform"><div className="bob bob-b"><Boat big /></div></div>
        {L({ n: "warm", className: "pointer-events-none", bg: "linear-gradient(180deg,transparent 30%,rgb(255 150 80 / 0.28) 68%,rgb(120 40 70 / 0.2))" })}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[70%] bg-[linear-gradient(180deg,rgb(6_16_12/0.7),rgb(6_16_12/0.5)_48%,transparent)] lg:bg-[radial-gradient(62%_88%_at_0%_12%,rgb(6_16_12/0.78),rgb(6_16_12/0.5)_45%,transparent)]" />
        <div className="absolute inset-x-0 top-0 mx-auto max-w-[1500px] px-5 pt-24 sm:px-8 sm:pt-28">
          <div className="relative [text-shadow:0_2px_24px_rgb(6_16_12/0.55)]">
            <div data-l="c0" className="absolute inset-x-0 top-0"><h2 className="text-[clamp(3.2rem,8.5vw,8.5rem)] leading-[0.95]">{b({ en: "A day in Kashi", hi: "काशी में एक दिन" })}</h2></div>
            {caps.map((c, i) => (
              <div key={i} data-l={`c${i + 1}`} className="invisible absolute inset-x-0 top-0 max-w-2xl lg:max-w-4xl">
                <div className="font-display text-2xl text-gold-200">{c.k}</div>
                <h3 className="mt-1 font-display text-[clamp(2.2rem,4.6vw,4.4rem)] leading-[1.05]">{c.h}</h3>
                <p className="mt-3 max-w-md text-lg text-white/90">{c.t}</p>
              </div>
            ))}
            <div data-l="c4" className="invisible absolute inset-x-0 top-0 max-w-2xl">
              <div className="font-display text-2xl text-gold-200">{b({ en: "Evening", hi: "शाम" })}</div>
              <h3 className="mt-1 font-display text-[clamp(2.2rem,4.6vw,4.4rem)] leading-[1.05]">{b({ en: "And then, the aarti", hi: "और फिर, आरती" })}</h3>
              <p className="mt-3 max-w-md text-lg text-white/90">{b({ en: "Every evening at Dashashwamedh Ghat. Stay close enough to walk home.", hi: "हर शाम दशाश्वमेध घाट पर। इतने पास ठहरें कि पैदल लौट सकें।" })}</p>
              <Button variant="gold" className="mt-6" onClick={() => go("/search" + qs({ city: "varanasi", in: addDays(s.today, 3), out: addDays(s.today, 4), g: 2 }))}>{b({ en: "Find a hotel in Varanasi", hi: "वाराणसी में होटल खोजें" })}</Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
