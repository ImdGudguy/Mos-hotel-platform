"use client";
import { useEffect, useRef, useState, type RefObject } from "react";

export const calm = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (x: number) => Math.max(0, Math.min(1, x));

// Runs `fn` with the element's position whenever the page scrolls, at most once a frame.
export function useScroll<T extends HTMLElement>(ref: RefObject<T | null>, fn: (el: T, r: DOMRect, vh: number) => void) {
  const cb = useRef(fn);
  cb.current = fn;
  useEffect(() => {
    let raf = 0;
    const run = () => {
      raf = 0;
      if (ref.current) cb.current(ref.current, ref.current.getBoundingClientRect(), window.innerHeight);
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(run); };
    run();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); cancelAnimationFrame(raf); };
  }, [ref]);
}
export const range = (x: number, a: number, b: number) => clamp((x - a) / (b - a));

// Counts smoothly to a number whenever it changes.
export function useCount(target: number, ms = 1100) {
  const [n, setN] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    if (calm() || from.current === target) { from.current = target; setN(target); return; }
    const a = from.current, t0 = performance.now();
    let raf = requestAnimationFrame(function step(now) {
      const p = clamp((now - t0) / ms), v = Math.round(a + (target - a) * (1 - Math.pow(1 - p, 3)));
      from.current = v;
      setN(v);
      if (p < 1) raf = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return n;
}

// One small canvas loop that only runs while it is on screen.
function useCanvas(ref: RefObject<HTMLCanvasElement | null>, make: (w: () => number, h: () => number) => (g: CanvasRenderingContext2D, dt: number, t: number) => void) {
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const g = c.getContext("2d");
    if (!g) return;
    let W = 0, H = 0, raf = 0, last = 0, on = false, quality = 1, slow = 0, seen = 0, scrolled = 0;
    const onScroll = () => { scrolled = performance.now(); };
    window.addEventListener("scroll", onScroll, { passive: true });
    const size = () => {
      const d = Math.min(1, window.devicePixelRatio || 1) * quality;
      W = c.clientWidth; H = c.clientHeight;
      c.width = W * d; c.height = H * d;
      g.setTransform(d, 0, 0, d, 0, 0);
    };
    size();
    const draw = make(() => W, () => H);
    const frame = (now: number) => {
      // 30 pictures a second is plenty for drifting lamps; fewer while the page is moving, so scrolling comes first.
      if (now - last < (now - scrolled < 140 ? 78 : 30)) { raf = requestAnimationFrame(frame); return; }
      const gap = now - last, dt = Math.min(0.05, gap / 1000 || 0.016);
      last = now;
      // Too many slow frames: draw at a lower resolution, once or twice at most.
      if (gap < 200) { seen++; if (gap > 48 && now - scrolled > 400) slow++; }
      if (seen >= 50) { if (slow > 20 && quality > 0.5) { quality -= 0.25; size(); } seen = slow = 0; }
      g.clearRect(0, 0, W, H);
      draw(g, dt, now / 1000);
      if (on && !calm()) raf = requestAnimationFrame(frame);
    };
    const ro = new ResizeObserver(() => { size(); if (calm()) frame(1000); });
    ro.observe(c);
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      on = e.isIntersecting;
      if (on) raf = requestAnimationFrame(frame);
    });
    io.observe(c);
    return () => { on = false; window.removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

// A soft round glow, drawn once and stamped many times (cheap on phones).
function glow(rgb: string, r = 64) {
  const c = document.createElement("canvas");
  c.width = c.height = r * 2;
  const g = c.getContext("2d")!;
  const f = g.createRadialGradient(r, r, 0, r, r, r);
  f.addColorStop(0, `rgba(${rgb},1)`);
  f.addColorStop(0.18, `rgba(${rgb},0.55)`);
  f.addColorStop(0.5, `rgba(${rgb},0.12)`);
  f.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = f;
  g.fillRect(0, 0, r * 2, r * 2);
  return c;
}

// Sparks rising from the aarti flames in the hero photo.
export function Embers({ className }: { className?: string }) {
  const ref = useRest<HTMLDivElement>();
  return (
    <div ref={ref} className={"pointer-events-none overflow-hidden " + (className ?? "")} aria-hidden>
      {Array.from({ length: 18 }, (_, i) => (
        <span key={i} className={"spark" + (i > 9 ? " max-md:hidden" : "")} style={{ left: `${(i * 37 + 11) % 97}%`, "--s": 0.7 + ((i * 7) % 5) * 0.35, "--dx": `${((i * 29) % 90) - 45}px`, animationDuration: `${8 + ((i * 5) % 8)}s`, animationDelay: `${-((i * 13) % 14)}s` } as React.CSSProperties} />
      ))}
    </div>
  );
}

// Pauses every looping animation inside an element while it is off screen.
export function useRest<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => el.classList.toggle("rest", !e.isIntersecting), { rootMargin: "80px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return ref;
}

type Diya = { x: number; z: number; v: number; k: number; age: number };
// A dark river carrying lit diyas. Tapping the water sets another one afloat.
export function River({ className, label }: { className?: string; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const add = useRef<(x: number, y: number) => void>(() => {});
  useCanvas(ref, (w, h) => {
    const light = glow("255,170,60"), core = glow("255,232,170", 24);
    const TOP = 0.12; // where the far bank meets the water
    const ds: Diya[] = Array.from({ length: w() < 700 ? 16 : 28 }, () => ({ x: Math.random(), z: Math.pow(Math.random(), 1.5), v: 0.006 + Math.random() * 0.01, k: Math.random() * 9, age: 9 }));
    const rings: { x: number; y: number; t: number; s: number }[] = [];
    add.current = (px, py) => {
      const z = clamp((py / h() - TOP) / (1 - TOP));
      ds.push({ x: px / w(), z, v: 0.008 + Math.random() * 0.008, k: Math.random() * 9, age: 0 });
      if (ds.length > 90) ds.shift();
      rings.push({ x: px, y: h() * (TOP + z * (1 - TOP)), t: 0, s: 0.3 + z });
    };
    return (g, dt, t) => {
      const W = w(), H = h();
      // slow glints on the water
      g.globalCompositeOperation = "source-over";
      for (let i = 0; i < 30; i++) {
        const z = (i / 30) ** 1.4, y = H * (TOP + z * (1 - TOP)), len = 30 + z * 170;
        const x = ((((i * 0.381 + t * 0.006 * (1 + z)) % 1) + 1) % 1) * (W + len) - len;
        g.fillStyle = `rgba(150,196,164,${0.035 + 0.045 * Math.sin(t * 0.7 + i)})`;
        g.fillRect(x, y, len, 1 + z);
      }
      for (let i = rings.length - 1; i >= 0; i--) {
        const r = rings[i];
        r.t += dt;
        if (r.t > 2.2) { rings.splice(i, 1); continue; }
        g.strokeStyle = `rgba(238,219,158,${0.5 * (1 - r.t / 2.2)})`;
        for (const o of [0, 0.45]) if (r.t > o) { g.beginPath(); g.ellipse(r.x, r.y, (r.t - o) * 90 * r.s, (r.t - o) * 26 * r.s, 0, 0, 7); g.stroke(); }
      }
      ds.sort((a, b) => a.z - b.z);
      for (const d of ds) {
        d.x += d.v * (0.5 + d.z) * dt;
        d.age += dt;
        if (d.x > 1.06) d.x = -0.06;
        const s = 0.28 + d.z * 1.25, x = d.x * W, y = H * (TOP + d.z * (1 - TOP)) + Math.sin(t * 1.1 + d.k) * 2.5 * s;
        const f = (0.82 + 0.18 * Math.sin(t * 9 + d.k * 5) * Math.sin(t * 3.1 + d.k)) * clamp(d.age * 1.6);
        g.globalCompositeOperation = "lighter";
        g.globalAlpha = 0.5 * f;
        g.drawImage(light, x - 62 * s, y - 62 * s, 124 * s, 124 * s);
        // reflection, broken by the current
        g.globalAlpha = 0.34 * f;
        g.drawImage(light, x - 13 * s + Math.sin(t * 2 + d.k) * 2, y - 4 * s, 26 * s, 120 * s);
        g.globalCompositeOperation = "source-over";
        g.globalAlpha = clamp(d.age * 2);
        // clay bowl
        g.fillStyle = "#5a2c14";
        g.beginPath(); g.ellipse(x, y, 11 * s, 5.5 * s, 0, 0, Math.PI); g.fill();
        g.fillStyle = "#b8652c";
        g.beginPath(); g.ellipse(x, y, 11 * s, 2.6 * s, 0, 0, 7); g.fill();
        // flame
        const fh = 17 * s * (0.9 + 0.16 * Math.sin(t * 11 + d.k * 3)), sway = Math.sin(t * 4 + d.k) * 1.6 * s;
        g.fillStyle = "#ffc44d";
        g.beginPath(); g.moveTo(x - 3.4 * s, y - 1.5 * s); g.quadraticCurveTo(x - 3.6 * s, y - fh * 0.55, x + sway, y - fh); g.quadraticCurveTo(x + 3.6 * s, y - fh * 0.55, x + 3.4 * s, y - 1.5 * s); g.closePath(); g.fill();
        g.globalCompositeOperation = "lighter";
        g.globalAlpha = 0.95 * f;
        g.drawImage(core, x - 11 * s, y - fh * 0.5 - 11 * s, 22 * s, 22 * s);
      }
      g.globalAlpha = 1;
      g.globalCompositeOperation = "source-over";
    };
  });
  return (
    <canvas
      ref={ref}
      className={className}
      role="img"
      aria-label={label}
      onPointerDown={(e) => { const r = e.currentTarget.getBoundingClientRect(); add.current(e.clientX - r.left, e.clientY - r.top); }}
    />
  );
}

// Turns an element in 3D towards the pointer and moves its highlight.
export function Tilt({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div
      className={className}
      style={{ perspective: 1100 }}
      onPointerMove={(e) => {
        const el = ref.current;
        if (!el || e.pointerType === "touch" || calm()) return;
        const r = e.currentTarget.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.style.transform = `rotateY(${(x - 0.5) * 26}deg) rotateX(${(0.5 - y) * 20}deg)`;
        el.style.setProperty("--gx", `${x * 100}%`);
        el.style.setProperty("--gy", `${y * 100}%`);
      }}
      onPointerLeave={() => { if (ref.current) ref.current.style.transform = ""; }}
    >
      <div ref={ref} className="relative transition-transform duration-300 ease-out [transform-style:preserve-3d]">
        {children}
        <div className="pointer-events-none absolute inset-0 rounded-[20px] opacity-30" style={{ background: "radial-gradient(60% 80% at var(--gx, 30%) var(--gy, 10%), rgb(255 255 255 / 0.55), transparent 70%)" }} />
      </div>
    </div>
  );
}
