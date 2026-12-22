"use client";
import { useSyncExternalStore } from "react";

// Every sound is made in the browser, so there are no audio files to download.
// It is always off until the visitor turns it on.
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let on = false;
const subs = new Set<() => void>();

function noise(c: AudioContext, seconds: number) {
  const buf = c.createBuffer(1, c.sampleRate * seconds, c.sampleRate), d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < d.length; i++) { last = (last + 0.03 * (Math.random() * 2 - 1)) / 1.03; d[i] = last * 3.2; }
  const n = c.createBufferSource();
  n.buffer = buf;
  return n;
}

function river(c: AudioContext, out: AudioNode) {
  const n = noise(c, 6), f = c.createBiquadFilter(), g = c.createGain(), lfo = c.createOscillator(), depth = c.createGain();
  n.loop = true;
  f.type = "lowpass"; f.frequency.value = 620;
  g.gain.value = 0.32;
  lfo.frequency.value = 0.13; depth.gain.value = 0.11;
  lfo.connect(depth).connect(g.gain);
  n.connect(f).connect(g).connect(out);
  n.start(); lfo.start();
}

const tone = (freq: number, at: number, len: number, vol: number, type: OscillatorType = "sine") => {
  if (!ctx || !master) return;
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at;
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(master);
  o.start(t); o.stop(t + len + 0.05);
};

export function play(name: "bell" | "door" | "key" | "points") {
  if (!on || !ctx || !master) return;
  if (name === "bell") [[1, 3.8, 0.16], [2.0, 2.6, 0.09], [2.76, 1.9, 0.07], [5.4, 0.9, 0.035]].forEach(([m, len, v]) => tone(523 * m, 0, len, v));
  if (name === "key") { tone(2100, 0, 0.05, 0.12, "square"); tone(1500, 0.16, 0.07, 0.12, "square"); tone(320, 0.18, 0.12, 0.16); }
  if (name === "points") for (let i = 0; i < 9; i++) tone(880 * Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16, 19][i] / 12), i * 0.11, 0.7, 0.05);
  if (name === "door") {
    const t = ctx.currentTime, o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(62, t); o.frequency.linearRampToValueAtTime(96, t + 0.5); o.frequency.linearRampToValueAtTime(70, t + 1.05);
    f.type = "bandpass"; f.frequency.setValueAtTime(420, t); f.frequency.linearRampToValueAtTime(900, t + 0.6); f.Q.value = 7;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.07, t + 0.12); g.gain.linearRampToValueAtTime(0, t + 1.1);
    o.connect(f).connect(g).connect(master);
    o.start(t); o.stop(t + 1.15);
  }
}

export function toggleSound() {
  on = !on;
  if (on && !ctx) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    river(ctx, master);
    document.addEventListener("visibilitychange", () => { if (document.hidden) void ctx?.suspend(); else if (on) void ctx?.resume(); });
  }
  if (ctx && master) {
    if (on) void ctx.resume();
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setTargetAtTime(on ? 0.55 : 0, ctx.currentTime, on ? 0.6 : 0.15);
    if (on) play("bell"); else setTimeout(() => { if (!on) void ctx?.suspend(); }, 900);
  }
  subs.forEach((f) => f());
}

export const useSound = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => on, () => false);
