"use client";
// Illustrated scenes for cities and rooms. Pure SVG, no photos, so the
// prototype needs no image rights. Real hotel photos replace RoomScene in the MVP.
import { useId } from "react";
import { cx } from "./ui";

const useSvgId = () => useId().replace(/[^a-zA-Z0-9]/g, "");

type SceneProps = { className?: string; title?: string; align?: "top" | "middle" | "bottom" };

function Frame({ children, className, title, align = "middle" }: SceneProps & { children: React.ReactNode }) {
  const y = align === "top" ? "YMin" : align === "bottom" ? "YMax" : "YMid";
  return (
    <svg viewBox="0 0 400 240" preserveAspectRatio={`xMid${y} slice`} className={cx("block h-full w-full", className)} role="img" aria-label={title}>
      {children}
    </svg>
  );
}

const birds = (x: number, y: number, c = "#3b1d2a") => (
  <g fill="none" stroke={c} strokeWidth="1.4" strokeLinecap="round" opacity="0.7">
    <path d={`M${x} ${y}q4 -4 8 0q4 -4 8 0`} />
    <path d={`M${x + 22} ${y - 8}q3 -3 6 0q3 -3 6 0`} />
    <path d={`M${x + 12} ${y + 10}q3 -3 6 0q3 -3 6 0`} />
  </g>
);

// ---------------- Varanasi: dusk on the ghats ----------------
export function VaranasiScene(p: SceneProps) {
  const id = useSvgId();
  return (
    <Frame {...p}>
      <defs>
        <linearGradient id={`sky${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3d1b5c" />
          <stop offset="0.45" stopColor="#c2417a" />
          <stop offset="0.8" stopColor="#f59e4b" />
        </linearGradient>
        <linearGradient id={`water${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7c3a5e" />
          <stop offset="1" stopColor="#1e1b4b" />
        </linearGradient>
        <radialGradient id={`sun${id}`}>
          <stop offset="0" stopColor="#fff3c4" />
          <stop offset="0.5" stopColor="#ffd27a" />
          <stop offset="1" stopColor="#ffb347" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="400" height="240" fill={`url(#sky${id})`} />
      <circle cx="300" cy="118" r="60" fill={`url(#sun${id})`} />
      <circle cx="300" cy="118" r="20" fill="#fff1c1" />
      {birds(70, 50, "#2a1235")}
      {/* far bank haze */}
      <path d="M0 140h400v8H0z" fill="#b65a6e" opacity="0.5" />
      {/* ghat architecture */}
      <g fill="#4a1d3a">
        <path d="M0 150V96h22v-10h14v10h12V74l10-16 10 16v76z" />
        <path d="M68 150V88h30V70h6l8-22 8 22h6v80z" />
        <path d="M128 150V100h18V84l14-30 14 30v16h22v50z" />
        <rect x="196" y="92" width="34" height="58" />
        <path d="M230 150v-44h8l10-26 10 26h12v44z" />
        <rect x="270" y="110" width="40" height="40" />
        <path d="M310 150V82h12l6-14 6 14h20v68z" />
        <path d="M354 150v-56l12-20 12 20h22v56z" />
      </g>
      <g fill="#f9c74f" opacity="0.85">
        {[[12, 112], [30, 120], [80, 104], [92, 120], [140, 116], [176, 120], [206, 104], [218, 120], [244, 118], [282, 124], [320, 100], [338, 118], [366, 110], [384, 126]].map(([x, y]) => (
          <rect key={`${x}${y}`} x={x} y={y} width="4" height="6" rx="1" />
        ))}
      </g>
      {/* steps */}
      <g fill="#7a2e4e">
        <rect y="150" width="400" height="6" />
        <rect y="156" width="400" height="5" fill="#6a2846" />
        <rect y="161" width="400" height="5" fill="#5c2240" />
      </g>
      {/* umbrellas */}
      {[60, 150, 250, 330].map((x) => (
        <g key={x}>
          <path d={`M${x - 14} 150q14 -14 28 0z`} fill="#f4a259" />
          <rect x={x - 0.75} y="146" width="1.5" height="8" fill="#3b1d2a" />
        </g>
      ))}
      {/* river */}
      <rect y="166" width="400" height="74" fill={`url(#water${id})`} />
      <g stroke="#ffd27a" strokeWidth="2" strokeLinecap="round" opacity="0.6">
        <path d="M280 176h40M288 186h26M276 198h46M292 210h18" />
      </g>
      <g stroke="#f3c6d8" strokeWidth="1" opacity="0.25">
        <path d="M20 184h50M120 196h60M40 214h70M180 222h50" />
      </g>
      {/* boats with diyas */}
      <g>
        <path d="M60 200h70l-10 10H72z" fill="#2a1235" />
        <path d="M78 200v-12h28v12" fill="#5b2a49" />
        <path d="M170 220h56l-8 8h-40z" fill="#2a1235" />
        {[[66, 204], [84, 204], [102, 204], [120, 204], [180, 223], [196, 223], [212, 223]].map(([x, y]) => (
          <circle key={`${x}${y}`} cx={x} cy={y} r="1.8" fill="#ffd166" />
        ))}
        {[[350, 218], [362, 226], [340, 230], [374, 214]].map(([x, y]) => (
          <g key={`d${x}`}>
            <circle cx={x} cy={y} r="2.2" fill="#ffd166" />
            <circle cx={x} cy={y} r="6" fill="#ffd166" opacity="0.18" />
          </g>
        ))}
      </g>
    </Frame>
  );
}

// ---------------- Ayodhya: temple at golden hour ----------------
export function AyodhyaScene(p: SceneProps) {
  const id = useSvgId();
  return (
    <Frame {...p}>
      <defs>
        <linearGradient id={`sky${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6a14a" />
          <stop offset="0.55" stopColor="#ffd38a" />
          <stop offset="1" stopColor="#fff1d0" />
        </linearGradient>
        <linearGradient id={`temple${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f7d9b0" />
          <stop offset="1" stopColor="#e3a97a" />
        </linearGradient>
        <linearGradient id={`water${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4f8fb3" />
          <stop offset="1" stopColor="#1f4e6e" />
        </linearGradient>
      </defs>
      <rect width="400" height="240" fill={`url(#sky${id})`} />
      <circle cx="80" cy="70" r="26" fill="#fff6d8" opacity="0.9" />
      {birds(250, 40, "#7a3b12")}
      {/* side trees */}
      <g fill="#7d8a3a">
        <circle cx="20" cy="150" r="26" />
        <circle cx="46" cy="160" r="20" />
        <circle cx="380" cy="150" r="26" />
        <circle cx="354" cy="160" r="20" />
      </g>
      {/* temple: plinth, mandaps and main shikhara */}
      <g fill={`url(#temple${id})`} stroke="#b9774a" strokeWidth="0.8">
        <rect x="90" y="150" width="220" height="22" />
        <path d="M110 150v-20h40l6-14 6 14h12v20z" />
        <path d="M226 150v-20h12l6-14 6 14h40v20z" />
        <path d="M168 150V112h10l6-18 6 18h4l6-28 6 28h4l6-18 6 18h10v38z" />
        <path d="M182 112q18 -70 36 0z" />
        <path d="M170 124q12 -40 24 0z" />
        <path d="M206 124q12 -40 24 0z" />
      </g>
      <g stroke="#b9774a" strokeWidth="0.8" opacity="0.7">
        {[100, 116, 132, 148, 164, 180, 196, 212, 228, 244, 260, 276, 292].map((x) => (
          <path key={x} d={`M${x} 154v14`} />
        ))}
        <path d="M190 72h20M188 84h24M186 96h28" />
      </g>
      <rect x="196" y="128" width="8" height="22" rx="4" fill="#7a3b12" />
      {/* flag */}
      <path d="M200 42v-18" stroke="#7a3b12" strokeWidth="1.2" />
      <path d="M200 24l16 5-16 5z" fill="#ef6c1a" />
      {/* ghats and river */}
      <rect y="172" width="400" height="8" fill="#e8c29a" />
      <rect y="180" width="400" height="6" fill="#d9ab7e" />
      <rect y="186" width="400" height="54" fill={`url(#water${id})`} />
      <g fill="#ffcf5a">
        {Array.from({ length: 24 }, (_, i) => (
          <circle key={i} cx={10 + i * 16.5} cy="176" r="1.8" />
        ))}
      </g>
      <g stroke="#ffe7a8" strokeWidth="1.5" strokeLinecap="round" opacity="0.55">
        <path d="M180 198h40M170 210h60M190 224h22" />
      </g>
    </Frame>
  );
}

// ---------------- Prayagraj: the Sangam in the morning ----------------
export function PrayagrajScene(p: SceneProps) {
  const id = useSvgId();
  return (
    <Frame {...p}>
      <defs>
        <linearGradient id={`sky${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7cc4e8" />
          <stop offset="0.7" stopColor="#ffe3c2" />
        </linearGradient>
      </defs>
      <rect width="400" height="240" fill={`url(#sky${id})`} />
      <circle cx="320" cy="60" r="22" fill="#fff4d6" />
      {birds(80, 46, "#28485c")}
      {/* cable-stayed bridge */}
      <g stroke="#5e7b8c" strokeWidth="1.1" fill="none">
        <path d="M0 118h400" strokeWidth="3" />
        <path d="M120 118V60M280 118V60" strokeWidth="3" />
        {[30, 50, 70, 90, 150, 170, 190].map((x) => <path key={x} d={`M120 62L${x} 118`} />)}
        {[210, 230, 250, 310, 330, 350, 370].map((x) => <path key={x} d={`M280 62L${x} 118`} />)}
      </g>
      {/* sandbank with mela tents and flags */}
      <path d="M0 150q100 -18 200 -6t200 -4v20H0z" fill="#ecd3a4" />
      {[[40, 140], [70, 137], [100, 136], [290, 138], [320, 140], [350, 139]].map(([x, y], i) => (
        <g key={i}>
          <path d={`M${x - 11} ${y + 6}L${x} ${y - 8}L${x + 11} ${y + 6}z`} fill={i % 2 ? "#f08a24" : "#f4c04e"} />
          <path d={`M${x} ${y - 8}v-10`} stroke="#6b4a2b" strokeWidth="0.8" />
          <path d={`M${x} ${y - 18}l7 2-7 2z`} fill={i % 2 ? "#d9381e" : "#ef6c1a"} />
        </g>
      ))}
      {/* two rivers meeting */}
      <path d="M0 156h400v84H0z" fill="#6b9fae" />
      <path d="M0 156h170q40 30 10 84H0z" fill="#3c6e8f" />
      <path d="M170 156q40 30 10 84" stroke="#e9f2f5" strokeWidth="2" fill="none" opacity="0.7" strokeDasharray="5 5" />
      {/* boats */}
      {[[60, 190], [220, 176], [290, 206], [120, 216], [350, 184]].map(([x, y], i) => (
        <g key={i}>
          <path d={`M${x - 22} ${y}h44l-8 7h-28z`} fill="#3d2a1e" />
          <path d={`M${x - 10} ${y}v-9h18v9`} fill={i % 2 ? "#e85d3a" : "#f2a03d"} />
        </g>
      ))}
      <g stroke="#ffffff" strokeWidth="1.2" opacity="0.45" strokeLinecap="round">
        <path d="M20 172h30M260 222h40M140 196h24M330 226h30" />
      </g>
    </Frame>
  );
}

// ---------------- Lucknow: Rumi Darwaza at twilight ----------------
export function LucknowScene(p: SceneProps) {
  const id = useSvgId();
  return (
    <Frame {...p}>
      <defs>
        <linearGradient id={`sky${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#24305e" />
          <stop offset="0.55" stopColor="#7d4fa0" />
          <stop offset="1" stopColor="#f1a7a1" />
        </linearGradient>
        <linearGradient id={`stone${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f2c79b" />
          <stop offset="1" stopColor="#d08e62" />
        </linearGradient>
      </defs>
      <rect width="400" height="240" fill={`url(#sky${id})`} />
      <circle cx="330" cy="50" r="12" fill="#fdf1d4" />
      <g fill="#fdf1d4" opacity="0.8">
        {[[40, 30], [90, 18], [150, 40], [260, 24], [370, 70], [210, 14]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.2" />)}
      </g>
      {/* Imambara domes behind */}
      <g fill="#3f2b56">
        <path d="M0 180v-50h30q10 -24 20 0h40q10 -20 20 0h20v50z" />
        <path d="M290 180v-46h20q10 -22 20 0h40q10 -24 20 0h10v46z" />
        <rect x="24" y="96" width="5" height="40" />
        <rect x="372" y="94" width="5" height="40" />
      </g>
      {/* Rumi Darwaza gate */}
      <g fill={`url(#stone${id})`} stroke="#9a5a3a" strokeWidth="0.8">
        <path d="M120 190V110h20V96h120v14h20v80z" />
        <path d="M150 96q50 -64 100 0z" />
        <path d="M186 46h28v10h-28z" />
        <path d="M196 46q4 -14 8 0z" />
        <rect x="114" y="84" width="10" height="106" />
        <rect x="276" y="84" width="10" height="106" />
        <path d="M112 84q7 -14 14 0zM274 84q7 -14 14 0z" />
      </g>
      <path d="M170 190v-50q30 -40 60 0v50z" fill="#4a2a4f" />
      <path d="M178 190v-46q22 -30 44 0v46z" fill="#ffcf8a" opacity="0.35" />
      <g stroke="#9a5a3a" strokeWidth="0.8" opacity="0.8">
        {[132, 144, 256, 268].map((x) => <path key={x} d={`M${x} 120v60`} />)}
        <path d="M160 104h80M156 112h88" />
      </g>
      {/* road and lamp posts */}
      <rect y="190" width="400" height="50" fill="#2b2140" />
      <path d="M0 200h400" stroke="#4b3b66" strokeWidth="2" />
      {[60, 340].map((x) => (
        <g key={x}>
          <rect x={x - 1} y="150" width="2" height="40" fill="#1b1430" />
          <circle cx={x} cy="148" r="4" fill="#ffd98a" />
          <circle cx={x} cy="148" r="12" fill="#ffd98a" opacity="0.2" />
        </g>
      ))}
      <g fill="#ffd98a" opacity="0.5">
        <rect x="150" y="214" width="40" height="3" rx="1.5" />
        <rect x="230" y="224" width="30" height="3" rx="1.5" />
      </g>
    </Frame>
  );
}

export const CITY_SCENES: Record<string, (p: SceneProps) => React.ReactElement> = {
  varanasi: VaranasiScene,
  ayodhya: AyodhyaScene,
  prayagraj: PrayagrajScene,
  lucknow: LucknowScene,
};

export function CityScene({ cityId, ...p }: SceneProps & { cityId: string }) {
  const S = CITY_SCENES[cityId] ?? VaranasiScene;
  return <S {...p} />;
}

// ---------------- Room interior ----------------
const PALETTES = [
  { wall: "#f3e6d8", wall2: "#ead7c3", bed: "#ffffff", throw: "#c2410c", head: "#7a4b2e", floor: "#b98a63", accent: "#e9a23b" },
  { wall: "#e4eee9", wall2: "#d2e2da", bed: "#ffffff", throw: "#2f6f5e", head: "#5b4636", floor: "#a87d58", accent: "#e0b44c" },
  { wall: "#efe3ee", wall2: "#e0cfe0", bed: "#fffdf9", throw: "#7b3f8c", head: "#4b3442", floor: "#9b7357", accent: "#f0a35e" },
  { wall: "#e7ecf4", wall2: "#d6dfec", bed: "#ffffff", throw: "#1f4e79", head: "#3c4a5e", floor: "#a9825f", accent: "#e8b04a" },
];

export function RoomScene({ seed = 0, premium = false, view = "varanasi", className, title }: SceneProps & { seed?: number; premium?: boolean; view?: string }) {
  const id = useSvgId();
  const c = PALETTES[seed % PALETTES.length];
  const View = CITY_SCENES[view] ?? VaranasiScene;
  return (
    <svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" className={cx("block h-full w-full", className)} role="img" aria-label={title}>
      <defs>
        <linearGradient id={`wall${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c.wall} />
          <stop offset="1" stopColor={c.wall2} />
        </linearGradient>
        <radialGradient id={`lamp${id}`}>
          <stop offset="0" stopColor="#fff2c7" stopOpacity="0.9" />
          <stop offset="1" stopColor="#fff2c7" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`win${id}`}>
          <rect x="250" y="40" width="120" height="96" rx="4" />
        </clipPath>
      </defs>
      <rect width="400" height="240" fill={`url(#wall${id})`} />
      {/* window with the city outside */}
      <g clipPath={`url(#win${id})`}>
        <svg x="250" y="40" width="120" height="96" viewBox="80 40 240 192" preserveAspectRatio="xMidYMid slice">
          <View />
        </svg>
      </g>
      <rect x="250" y="40" width="120" height="96" rx="4" fill="none" stroke="#fff" strokeWidth="5" />
      <path d="M310 40v96M250 88h120" stroke="#fff" strokeWidth="3" />
      <path d="M240 34h140" stroke={c.head} strokeWidth="4" strokeLinecap="round" />
      <path d="M244 36v108q10 -30 0 -108zM376 36v108q-10 -30 0 -108z" fill={c.throw} opacity="0.75" />
      {/* artwork */}
      {premium && (
        <g>
          <rect x="60" y="44" width="70" height="46" rx="2" fill="#fff" stroke={c.head} strokeWidth="3" />
          <path d="M66 84l18 -20 14 12 10 -10 16 18z" fill={c.throw} opacity="0.7" />
          <circle cx="112" cy="58" r="5" fill={c.accent} />
        </g>
      )}
      {/* floor */}
      <rect y="190" width="400" height="50" fill={c.floor} />
      <path d="M0 190h400" stroke="#000" strokeOpacity="0.08" strokeWidth="2" />
      <ellipse cx="150" cy="214" rx="120" ry="14" fill="#000" opacity="0.08" />
      {/* bed */}
      <rect x="40" y="104" width="210" height="58" rx="10" fill={c.head} />
      <rect x="30" y="150" width="230" height="44" rx="8" fill={c.bed} stroke="#00000014" />
      <rect x="30" y="170" width="230" height="24" rx="6" fill={c.throw} />
      <rect x="54" y="136" width="66" height="24" rx="10" fill="#fff" stroke="#00000012" />
      <rect x="130" y="136" width="66" height="24" rx="10" fill="#fff" stroke="#00000012" />
      <rect x="96" y="144" width="40" height="18" rx="7" fill={c.accent} opacity="0.85" />
      <rect x="34" y="194" width="8" height="12" fill={c.head} />
      <rect x="248" y="194" width="8" height="12" fill={c.head} />
      {/* side table and lamp */}
      <circle cx="292" cy="150" r="46" fill={`url(#lamp${id})`} />
      <rect x="270" y="168" width="44" height="34" rx="3" fill={c.head} />
      <rect x="274" y="174" width="36" height="8" rx="2" fill="#00000022" />
      <path d="M280 150h24l-5 -20h-14z" fill="#fff6dc" />
      <rect x="291" y="150" width="2" height="18" fill="#3b2a1e" />
      {/* plant */}
      <rect x="350" y="176" width="22" height="20" rx="3" fill="#c97b4a" />
      <g fill="#4f8a4b">
        <path d="M361 176q-18 -20 -6 -40q8 16 6 40z" />
        <path d="M361 176q16 -22 4 -44q-10 18 -4 44z" />
        <path d="M361 176q-2 -28 14 -38q0 24 -14 38z" opacity="0.85" />
      </g>
      {premium && (
        <g>
          <path d="M150 0v18" stroke="#8a6a3e" strokeWidth="1.5" />
          <path d="M132 18h36l-6 12h-24z" fill={c.accent} />
          <circle cx="150" cy="34" r="16" fill={`url(#lamp${id})`} />
        </g>
      )}
    </svg>
  );
}

// ---------------- Icons ----------------
const ICON_PATHS: Record<string, string> = {
  ac: "M4 7h16v6H4zM7 16v3M12 16v4M17 16v3M6 10h12",
  wifi: "M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M12 19.5h.01",
  parking: "M6 21V4h7a5 5 0 0 1 0 10H6",
  breakfast: "M4 11h13v3a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6zM17 12h1.5a2.5 2.5 0 0 1 0 5H17M8 3v4M12 3v4",
  hotwater: "M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z",
  lift: "M5 3h14v18H5zM9 9l3-3 3 3M9 15l3 3 3-3",
  family: "M7 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM4 21v-8a3 3 0 0 1 6 0v8M14 21v-8a3 3 0 0 1 6 0v8",
  veg: "M4 4h16v16H4zM12 12m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0",
  power: "M13 2 4 14h7l-1 8 9-12h-7z",
  shield: "M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z M9 12l2 2 4-4",
  star: "M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z",
  swap: "M4 8h13l-3-3M20 16H7l3 3",
  undo: "M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3",
  clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2",
  language: "M4 5h9M8.5 3v2M6 5c0 4 3 7 6 8M11 5c0 4-3 8-7 9M13 21l4-10 4 10M14.5 17h5",
  pin: "M12 21s7-6 7-12a7 7 0 0 0-14 0c0 6 7 12 7 12zM12 11.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
  card: "M3 6h18v12H3zM3 10h18M7 15h4",
  bed: "M3 18V7M3 13h18v5M21 13v-2a3 3 0 0 0-3-3h-7v5M7 11a2 2 0 1 0 0-.01",
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-5-5",
  check: "M5 12l5 5 9-10",
  temple: "M12 2l2 4h-4zM8 9h8l-1-3H9zM6 21V9h12v12M10 21v-5h4v5M3 21h18",
};

export function Ico({ name, className }: { name: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cx("h-5 w-5", className)} fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={ICON_PATHS[name] ?? ICON_PATHS.check} />
    </svg>
  );
}
