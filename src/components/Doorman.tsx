// The MOS darbaan: an original character who walks to a city door and opens it.
// Pose changes are CSS transitions on the joints (see .dm-* in globals.css).
export type Pose = "greet" | "walk" | "open";

export function Doorman({ pose, back, className }: { pose: Pose; back?: boolean; className?: string }) {
  const coat = "#f6eedb", shade = "#e2d4b4", gold = "#d4ac3b", red = "#a8332b", redDark = "#86231f", skin = "#b87a4c", skinDark = "#9c6239", ink = "#2a1a12";
  const arm = (side: "l" | "r", x: number) => (
    <g className={`dm-up dm-up-${side}`} style={{ transformOrigin: `${x}px 94px` }}>
      <path d={`M${x} 94 V126`} stroke="#cbb88c" strokeWidth="16" strokeLinecap="round" />
      <path d={`M${x} 94 V126`} stroke={side === "l" ? shade : coat} strokeWidth="14" strokeLinecap="round" />
      <g className={`dm-fore dm-fore-${side}`} style={{ transformOrigin: `${x}px 126px` }}>
        <ellipse className="dm-hand" cx={x} cy="158" rx="5.6" ry="8.5" fill={skin} />
        <path d={`M${x} 128 V148`} stroke="#cbb88c" strokeWidth="14" strokeLinecap="round" />
        <path d={`M${x} 126 V148`} stroke={side === "l" ? shade : coat} strokeWidth="12" strokeLinecap="round" />
        <path className="dm-hand" d={`M${x - 6} 150 H${x + 6}`} stroke={gold} strokeWidth="4" />
      </g>
    </g>
  );
  return (
    <svg viewBox="0 0 120 262" className={`dm dm-${pose} ${className ?? ""}`} fill="none" aria-hidden>
      <ellipse cx="60" cy="257" rx="34" ry="4.5" fill="#000" opacity="0.35" />
      <g className="dm-flip" style={{ transform: back ? "scaleX(-1)" : undefined }}>
        <g className="dm-bob">
          {/* legs: churidar and mojari */}
          <g className="dm-leg dm-leg-b"><path d="M52 168 V244" stroke={shade} strokeWidth="13" strokeLinecap="round" /><path d="M45 244 h12 q9 1 13 6 q3 -2 3 -6 q3 9 -4 12 H45z" fill={redDark} /></g>
          <g className="dm-leg dm-leg-f"><path d="M68 168 V244" stroke={coat} strokeWidth="13" strokeLinecap="round" /><path d="M61 244 h12 q9 1 13 6 q3 -2 3 -6 q3 9 -4 12 H61z" fill={red} /><path d="M62 244.5 h11" stroke={gold} strokeWidth="2" /></g>
          <g className="dm-torso">
            {arm("l", 41)}
            {/* achkan */}
            <path d="M44 82 Q60 76 76 82 Q87 86 86 100 L83 138 Q88 170 93 192 Q60 201 27 192 Q32 170 37 138 L34 100 Q33 86 44 82z" fill={coat} />
            <path d="M44 82 Q34 86 34 100 L37 138 Q32 170 27 192 Q36 195 45 196 Q44 160 47 138z" fill={shade} opacity="0.75" />
            <path d="M60 80 V197" stroke={shade} strokeWidth="1.6" />
            <path d="M27.6 189 Q60 198.500 92.400 189" stroke={gold} strokeWidth="3.2" />
            {[92, 102, 112, 122].map((y) => <circle key={y} cx="60" cy={y} r="1.9" fill={gold} />)}
            {/* kamarband */}
            <path d="M36.500 130 Q60 137 83.500 130 L83 144 Q60 151 37 144z" fill={red} />
            <path d="M36.600 132 Q60 139 83.300 132 M37 142 Q60 149 83 142" stroke={gold} strokeWidth="1.4" />
            <path d="M44 146 q-3 18 -8 28 l9 2 q4 -14 5 -28z" fill={redDark} />
            {/* head */}
            <g className="dm-head">
              <path d="M53 66 h14 v13 q-7 6 -14 0z" fill={skinDark} />
              <path d="M49 79 Q60 86 71 79 L70 86 Q60 92 50 86z" fill={coat} stroke={gold} strokeWidth="1.200" />
              <path d="M42 46 Q42 72 60 73 Q79 72 79 46 Q79 32 60 32 Q42 32 42 46z" fill={skin} />
              <circle cx="42.500" cy="53" r="4" fill={skinDark} /><circle cx="42.500" cy="57" r="1.500" fill={gold} />
              <g className="dm-eyes" fill={ink}><ellipse cx="56" cy="51" rx="2" ry="2.600" /><ellipse cx="70" cy="51" rx="2" ry="2.600" /></g>
              <path d="M52 45.500 q4 -2.500 8 -.5 M67 45 q4 -2 7.500 .5" stroke={ink} strokeWidth="1.800" strokeLinecap="round" />
              <path d="M64 51 q3.500 6 -.5 7" stroke={skinDark} strokeWidth="1.600" strokeLinecap="round" />
              <path d="M63.500 61 Q57 58.500 52 63 Q48.500 65.500 47.500 60.500 Q46.500 67.500 53 67 Q59 66.500 63.500 63 Q68 66.500 74 67 Q80.500 67.500 79.500 60.500 Q78.500 65.500 75 63 Q70 58.500 63.500 61z" fill={ink} />
              <path d="M59 67.500 q4.500 2.800 9 0" stroke="#7a3f28" strokeWidth="1.700" strokeLinecap="round" />
              <circle cx="63.500" cy="41" r="1.500" fill={red} />
              {/* safa */}
              <path d="M39 44 Q36 18 60 15 Q86 16 82.500 43 Q62 32 39 44z" fill={red} />
              <path d="M39 44 Q44 26 70 17 M46 40 Q56 24 77 22 M60 36.500 Q72 30 82 32" stroke={redDark} strokeWidth="2.200" strokeLinecap="round" />
              <path d="M39 43.500 Q62 31.500 82.500 42.500" stroke={gold} strokeWidth="2.400" />
              <path className="dm-tail" d="M41 40 Q30 48 32 72 Q33 82 28 92 L38 94 Q43 82 41 70 Q40 54 46 43z" fill={redDark} />
              <path d="M66 20 Q64 4 73 1 Q79 8 71 21z" fill={gold} /><circle cx="68.500" cy="22" r="3.200" fill="#f8efd2" stroke={gold} strokeWidth="1.400" />
            </g>
            {arm("r", 79)}
            {/* joined palms, shown in the namaste */}
            <g className="dm-palms">
              <path d="M60 86 Q65 92 65.500 101 L66 113 H54 L54.500 101 Q55 92 60 86z" fill={skin} stroke={skinDark} strokeWidth="1" />
              <path d="M60 87 V112" stroke={skinDark} strokeWidth="1.300" />
              <path d="M52 113 L68 113" stroke={gold} strokeWidth="5" strokeLinecap="round" />
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
}
