"use client";
import { useEffect, useState } from "react";
import { flushSync } from "react-dom";

// Routing for the prototype. In a normal browser tab the route lives in the
// URL hash (#/search?city=...), so links can be shared. Inside an embedded
// frame (for example a hosted preview) the hash is not used and routing stays
// in memory, with its own back stack.
export type Route = { path: string[]; q: URLSearchParams };

const embedded = () => typeof window !== "undefined" && window.self !== window.top;

let memory = "/";
const stack: string[] = [];
const listeners = new Set<() => void>();

const current = () => (embedded() ? memory : window.location.hash.replace(/^#/, "") || "/");

const parse = (raw: string): Route => {
  const [p, qs] = raw.split("?");
  return { path: (p || "/").split("/").filter(Boolean), q: new URLSearchParams(qs || "") };
};

export function useRoute() {
  const [r, setR] = useState<Route>({ path: [], q: new URLSearchParams() });
  useEffect(() => {
    let last = "";
    const on = () => {
      const next = parse(current());
      const key = next.path.join("/");
      const show = () => {
        setR(next);
        window.scrollTo({ top: 0, behavior: "instant" });
      };
      const start = (document as { startViewTransition?: (cb: () => void) => { finished: Promise<void> } }).startViewTransition?.bind(document);
      const animate = last !== "" && key !== last && start && !document.hidden && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      last = key || "home";
      if (!animate || !start) return show();
      // Going into a city or a hotel opens like a door; everything else is a quick fade.
      document.documentElement.dataset.go = /^(search|hotel)/.test(key) ? "door" : "fade";
      start(() => flushSync(show)).finished.catch(() => {});
    };
    on();
    listeners.add(on);
    window.addEventListener("hashchange", on);
    return () => {
      listeners.delete(on);
      window.removeEventListener("hashchange", on);
    };
  }, []);
  return r;
}

export const go = (to: string) => {
  const target = to.replace(/^#/, "");
  if (embedded()) {
    stack.push(memory);
    memory = target;
    listeners.forEach((l) => l());
  } else {
    window.location.hash = target;
  }
};

export const back = () => {
  if (embedded()) {
    memory = stack.pop() ?? "/";
    listeners.forEach((l) => l());
  } else {
    window.history.back();
  }
};

export const qs = (o: Record<string, string | number | undefined>) => {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(o)) if (v !== undefined && v !== "") p.set(k, String(v));
  const s = p.toString();
  return s ? "?" + s : "";
};
