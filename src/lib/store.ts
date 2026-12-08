"use client";
import { useSyncExternalStore } from "react";

export const CHAPTERS = [
  { id: "shikhar", title: "The Shikhar" },
  { id: "ascent", title: "The Ascent" },
  { id: "threshold", title: "The Threshold" },
  { id: "hall", title: "The Pillar Hall" },
  { id: "story", title: "Our Story" },
  { id: "muhurat", title: "The Muhurat" },
  { id: "celebrations", title: "The Celebrations" },
  { id: "venue", title: "The Venue" },
  { id: "feast", title: "The Feast" },
  { id: "rsvp", title: "Your Reply" },
  { id: "blessings", title: "Shower Your Blessings" },
  { id: "finale", title: "A Thousand Diyas" },
] as const;

export type ChapterId = (typeof CHAPTERS)[number]["id"];
export const chapterIndex = (id: ChapterId) => CHAPTERS.findIndex((c) => c.id === id);

export type Section = { index: number; start: number; end: number; stickyEnd: number | null };
export type Phase = "loading" | "revealing" | "exploring";

/**
 * Hot, per-frame state. Mutated directly (never triggers React renders).
 * The 3D scene and DOM cues read it inside animation frames.
 */
export const live = {
  rail: -1,
  sections: [] as Section[],
  firstStart: 1,
  reduced: false,
  aspect: 1,
  tint: "#f5e6c8",
  /** Gesture-driven reveal amounts shared between DOM and canvas. */
  rangoliTrace: 0,
  scrollGesture: [0, 0] as [number, number],
  litDiyas: new Set<number>(),
  servedCount: 0,
  venueRotation: 0,
  guestCount: 2,
  attending: true as boolean,
  sealed: false,
  showerBursts: [] as { x: number; z: number; t: number }[],
  floatingLamps: [] as { id: string; text: string }[],
  waveStart: -1,
  waveRequested: false,
  finaleEnteredAt: -1,
  storyPosition: 0,
  frameSway: [0, 0, 0, 0] as number[],
};

/** Map a scroll offset to a rail position (see pseudocode “rail_position”). */
export function railPosition(scrollY: number): number {
  const s = live.sections;
  if (!s.length) return -1;
  if (scrollY < s[0].start) return mapRange(scrollY, 0, s[0].start, -1, 0);
  let chapter = s[0];
  for (const sec of s) if (sec.start <= scrollY) chapter = sec;
  if (chapter.stickyEnd !== null) {
    if (scrollY <= chapter.stickyEnd)
      return chapter.index + mapRange(scrollY, chapter.start, chapter.stickyEnd, 0, 0.9);
    return chapter.index + mapRange(scrollY, chapter.stickyEnd, chapter.end, 0.9, 1);
  }
  return chapter.index + mapRange(scrollY, chapter.start, chapter.end, 0, 1);
}

export function mapRange(v: number, a: number, b: number, c: number, d: number) {
  if (b - a === 0) return d;
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return c + (d - c) * t;
}

/** Local 0..1 progress of a chapter from the current rail. */
export function chapterProgress(index: number, rail = live.rail) {
  return Math.min(1, Math.max(0, rail - index));
}

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const smooth = (t: number) => t * t * (3 - 2 * t);
export const band = (v: number, a: number, b: number) => clamp01((v - a) / (b - a));

/* ---------- Low-frequency UI state (React subscribers) ---------- */

type UIState = {
  phase: Phase;
  sound: boolean;
  active: number; // active chapter index, -1 = opening
  menuOpen: boolean;
  reduced: boolean;
};

let ui: UIState = { phase: "loading", sound: false, active: -1, menuOpen: false, reduced: false };
const listeners = new Set<() => void>();

export function setUI(patch: Partial<UIState>) {
  let changed = false;
  for (const k in patch) {
    const key = k as keyof UIState;
    if (ui[key] !== patch[key]) changed = true;
  }
  if (!changed) return;
  ui = { ...ui, ...patch };
  listeners.forEach((l) => l());
}

export function getUI() {
  return ui;
}

const serverUI = ui;
export function useUI<T>(select: (s: UIState) => T): T {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => select(ui),
    () => select(serverUI),
  );
}

/* ---------- Simple event bus for one-off actions ---------- */
type Bus = {
  scrollTo: (target: number | string, immediate?: boolean) => void;
  lockScroll: (on: boolean) => void;
};
export const bus: Bus = {
  lockScroll: (on) => document.documentElement.classList.toggle("locked", on),
  scrollTo: (target) => {
    const y =
      typeof target === "number"
        ? target
        : (document.getElementById(target)?.getBoundingClientRect().top ?? 0) + window.scrollY;
    window.scrollTo({ top: y });
  },
};

/** Document offset where a chapter begins (used by chapter menu and return buttons). */
export function chapterOffset(index: number) {
  const s = live.sections[index];
  return s ? s.start : 0;
}

/* ---------- Per-frame DOM cues ---------- */
const frameCallbacks = new Set<(rail: number) => void>();
export function onRail(cb: (rail: number) => void) {
  frameCallbacks.add(cb);
  return () => {
    frameCallbacks.delete(cb);
  };
}
export function runRailCallbacks() {
  frameCallbacks.forEach((cb) => cb(live.rail));
}

/** Display position along the story timeline, with holds near each moment. */
export function storyDisplay(p: number, n: number) {
  const t = Math.min(1, Math.max(0, p / 0.9)) * (n - 1);
  const i = Math.min(n - 2, Math.floor(t));
  const f = t - i;
  return i + smooth(band(f, 0.3, 0.7));
}
