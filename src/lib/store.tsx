"use client";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { runExpiry, runReferrals } from "./engine";
import { seedState } from "./seed";
import type { Bi, State } from "./types";
import { T, type TKey } from "./i18n";

const KEY = "mos-prototype-v4"; // v4: launch pass, referral, 365-day limit on prepaid nights

type Ctx = {
  s: State;
  act: (fn: (draft: State) => void) => string | null; // returns error message, if any
  reset: () => void;
  t: (k: TKey) => string;
  b: (x: Bi) => string;
};

const StoreCtx = createContext<Ctx | null>(null);

function load(): State {
  try {
    const raw = typeof window !== "undefined" ? window.localStorage.getItem(KEY) : null;
    // Older saved demos lack newer fields: fill them from the seed.
    if (raw) return { ...seedState(), ...(JSON.parse(raw) as Partial<State>) } as State;
  } catch {
    /* storage unavailable: fall back to seed */
  }
  return seedState();
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<State | null>(null);

  useEffect(() => setS(load()), []);
  useEffect(() => {
    if (!s) return;
    try {
      window.localStorage.setItem(KEY, JSON.stringify(s));
    } catch {
      /* ignore */
    }
    document.documentElement.lang = s.lang;
  }, [s]);

  const act = useCallback((fn: (draft: State) => void) => {
    let err: string | null = null;
    setS((prev) => {
      if (!prev) return prev;
      const draft = structuredClone(prev);
      try {
        fn(draft);
        runExpiry(draft);
        runReferrals(draft);
        return draft;
      } catch (e) {
        err = e instanceof Error ? e.message : String(e);
        return prev;
      }
    });
    return err;
  }, []);

  const reset = useCallback(() => setS(seedState()), []);

  if (!s) return <div className="p-10 text-center text-stone-500">Loading…</div>;
  const t = (k: TKey) => (T as Record<string, Bi>)[k]?.[s.lang] ?? String(k);
  const b = (x: Bi) => x[s.lang];
  return <StoreCtx.Provider value={{ s, act, reset, t, b }}>{children}</StoreCtx.Provider>;
}

export const useStore = () => {
  const c = useContext(StoreCtx);
  if (!c) throw new Error("StoreProvider missing");
  return c;
};

// Runs an update and reports its result synchronously. The updater is first
// run on a copy (ids are deterministic from state.seq, so the returned value
// matches what the real update produces), then committed.
export function useRunAct() {
  const { s, act } = useStore();
  return <R,>(fn: (draft: State) => R): { err: string | null; val?: R } => {
    const probe = structuredClone(s);
    let val: R;
    try {
      val = fn(probe);
    } catch (e) {
      return { err: e instanceof Error ? e.message : String(e) };
    }
    act((d) => void fn(d));
    return { err: null, val };
  };
}
