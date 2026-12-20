"use client";
import { useEffect, useState } from "react";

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
    const on = () => {
      setR(parse(current()));
      window.scrollTo({ top: 0 });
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
