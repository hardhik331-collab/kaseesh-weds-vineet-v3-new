"use client";
/**
 * Tiny Web Audio layer. Nothing is created until the guest makes a gesture,
 * and nothing is audible unless sound has been switched on.
 * All sounds are synthesised, so there are no audio files to load.
 * To use real recordings later, set MUSIC_URL to a file in /public/audio.
 */
import { asset } from "@/content/wedding";

const MUSIC_URL = ""; // PLACEHOLDER: e.g. "audio/shehnai.mp3"

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let ambience: { stop: () => void } | null = null;
let enabled = false;

export function unlockAudio() {
  if (ctx) {
    if (ctx.state === "suspended") void ctx.resume();
    return;
  }
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);
}

export function setSoundEnabled(on: boolean) {
  enabled = on;
  unlockAudio();
  if (!ctx || !master) return;
  const t = ctx.currentTime;
  master.gain.cancelScheduledValues(t);
  master.gain.setTargetAtTime(on ? 0.6 : 0, t, 0.25);
  if (on && !ambience) ambience = startAmbience();
}

export const soundOn = () => enabled && !!ctx;

function startAmbience() {
  if (!ctx || !master) return null;
  if (MUSIC_URL) {
    const el = new Audio(asset(MUSIC_URL));
    el.loop = true;
    const src = ctx.createMediaElementSource(el);
    const g = ctx.createGain();
    g.gain.value = 0.5;
    src.connect(g).connect(master);
    void el.play();
    return { stop: () => el.pause() };
  }
  // A soft drone on Sa and Pa, like a distant tanpura.
  const g = ctx.createGain();
  g.gain.value = 0.05;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 900;
  g.connect(filter).connect(master);
  const oscs = [130.81, 196.0, 261.63, 130.81 * 1.003].map((f, i) => {
    const o = ctx!.createOscillator();
    o.type = i === 3 ? "sawtooth" : "triangle";
    o.frequency.value = f;
    const og = ctx!.createGain();
    og.gain.value = i === 3 ? 0.15 : 0.35;
    const lfo = ctx!.createOscillator();
    lfo.frequency.value = 0.07 + i * 0.03;
    const lg = ctx!.createGain();
    lg.gain.value = 0.15;
    lfo.connect(lg).connect(og.gain);
    lfo.start();
    o.connect(og).connect(g);
    o.start();
    return [o, lfo];
  });
  return { stop: () => oscs.flat().forEach((o) => o.stop()) };
}

/** A temple-bell style chime. */
export function chime(note = 0, volume = 0.5) {
  if (!soundOn() || !ctx || !master) return;
  const base = [880, 988, 1175, 1319, 1568][note % 5];
  const t = ctx.currentTime;
  [1, 2.76, 5.4].forEach((m, i) => {
    const o = ctx!.createOscillator();
    o.type = "sine";
    o.frequency.value = base * m;
    const g = ctx!.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(volume / (i + 1.5), t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 2.2 / (i + 1));
    o.connect(g).connect(master!);
    o.start(t);
    o.stop(t + 2.5);
  });
}

/** Soft “whoomp” for a flame catching. */
export function flame(volume = 0.25) {
  if (!soundOn() || !ctx || !master) return;
  const t = ctx.currentTime;
  const len = 0.4;
  const buf = ctx.createBuffer(1, ctx.sampleRate * len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const f = ctx.createBiquadFilter();
  f.type = "bandpass";
  f.frequency.value = 600;
  const g = ctx.createGain();
  g.gain.value = volume;
  src.connect(f).connect(g).connect(master);
  src.start(t);
}

/** A light tick, used for serving dishes and scattering akshat. */
export function tick(volume = 0.15) {
  if (!soundOn() || !ctx || !master) return;
  const t = ctx.currentTime;
  const o = ctx.createOscillator();
  o.frequency.setValueAtTime(1800 + Math.random() * 600, t);
  o.frequency.exponentialRampToValueAtTime(600, t + 0.06);
  const g = ctx.createGain();
  g.gain.setValueAtTime(volume, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + 0.1);
}
