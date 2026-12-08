"use client";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { live, railPosition, setUI, getUI, useUI, bus, runRailCallbacks, type Section } from "@/lib/store";
import { unlockAudio } from "@/lib/audio";
import { FLASHES } from "./scene/flashes";
import Hud from "./Hud";
import Opening from "./sections/Opening";
import { Arrival, Ascent, Threshold } from "./sections/Exterior";
import Hall from "./sections/Hall";
import Story from "./sections/Story";
import Muhurat from "./sections/Muhurat";
import Celebrations from "./sections/Celebrations";
import Venue from "./sections/Venue";
import Feast from "./sections/Feast";
import Rsvp from "./sections/Rsvp";
import Blessings from "./sections/Blessings";
import Finale from "./sections/Finale";

const World = dynamic(() => import("./scene/World"), { ssr: false });

const MIN_INTRO_MS = 2200;
const READY_TIMEOUT_MS = 6000;

export default function Experience() {
  const flashRef = useRef<HTMLDivElement>(null);
  const hazeRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const phase = useUI((s) => s.phase);

  /* ---------- Measurement: section bounds → rail ---------- */
  const measure = useCallback(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-chapter]"));
    const vh = window.innerHeight;
    live.sections = els.map((el, index): Section => {
      const top = el.getBoundingClientRect().top + window.scrollY;
      const h = el.offsetHeight;
      const sticky = el.dataset.sticky === "true";
      return { index, start: top, end: top + h, stickyEnd: sticky ? Math.max(top + 1, top + h - vh) : null };
    });
  }, []);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const applyReduced = () => {
      live.reduced = reduced.matches;
      setUI({ reduced: reduced.matches });
    };
    applyReduced();
    reduced.addEventListener("change", applyReduced);

    // Start at the top on reload so the opening plays from the sky.
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    document.documentElement.classList.add("locked");

    const lenis = new Lenis({ autoRaf: false, smoothWheel: !live.reduced, lerp: 0.1 });
    lenisRef.current = lenis;
    lenis.stop();
    bus.scrollTo = (target, immediate) => {
      const y =
        typeof target === "number"
          ? target
          : (document.getElementById(target)?.getBoundingClientRect().top ?? 0) + window.scrollY;
      lenis.scrollTo(y, { immediate: immediate || live.reduced, duration: 1.6, force: true });
    };

    bus.lockScroll = (on) => {
      document.documentElement.classList.toggle("noscroll", on);
      if (on) lenis.stop();
      else lenis.start();
    };

    const tickFn = (time: number) => {
      lenis.raf(time * 1000);
      live.rail = railPosition(window.scrollY);
      const active = Math.max(-1, Math.min(live.sections.length - 1, Math.floor(live.rail)));
      if (getUI().active !== active) setUI({ active });
      // Brief light transitions bridge the jumps between regions.
      let f = 0;
      for (const [a, b] of FLASHES) {
        if (live.rail > a && live.rail < b) {
          const mid = (a + b) / 2;
          f = Math.max(f, 1 - Math.abs(live.rail - mid) / ((b - a) / 2));
        }
      }
      if (flashRef.current) flashRef.current.style.opacity = String(Math.min(1, f * 1.4));
      runRailCallbacks();
    };
    gsap.ticker.add(tickFn);
    gsap.ticker.lagSmoothing(0);

    measure();
    const ro = new ResizeObserver(() => measure());
    ro.observe(document.body);
    window.addEventListener("resize", measure);
    document.fonts?.ready.then(measure);

    // Audio unlocks on the first gesture but stays silent until sound is switched on.
    const gesture = () => unlockAudio();
    window.addEventListener("pointerdown", gesture, { once: true });
    window.addEventListener("keydown", gesture, { once: true });

    return () => {
      gsap.ticker.remove(tickFn);
      lenis.destroy();
      ro.disconnect();
      window.removeEventListener("resize", measure);
      reduced.removeEventListener("change", applyReduced);
    };
  }, [measure]);

  /* ---------- Opening readiness: LOADING → REVEALING → EXPLORING ---------- */
  useEffect(() => {
    const started = performance.now();
    let revealed = false;
    const tryReveal = (force = false) => {
      if (revealed) return;
      const played = performance.now() - started >= (live.reduced ? 300 : MIN_INTRO_MS);
      const templeReady = !!document.querySelector(".stage canvas");
      if ((played && templeReady) || force) {
        revealed = true;
        setUI({ phase: "revealing" });
        const finish = () => {
          setUI({ phase: "exploring" });
          document.documentElement.classList.remove("locked");
          lenisRef.current?.start();
          measure();
        };
        if (live.reduced || !hazeRef.current) {
          if (hazeRef.current) hazeRef.current.style.opacity = "0";
          finish();
        } else gsap.to(hazeRef.current, { opacity: 0, duration: 1.4, ease: "power2.out", onComplete: finish });
      }
    };
    const iv = window.setInterval(() => tryReveal(), 200);
    const to = window.setTimeout(() => tryReveal(true), READY_TIMEOUT_MS);
    return () => {
      window.clearInterval(iv);
      window.clearTimeout(to);
    };
  }, [measure]);

  return (
    <>
      <div className="stage" aria-hidden="true">
        <World />
      </div>
      <div className="flash" ref={flashRef} aria-hidden="true" />
      <div className="haze" ref={hazeRef} aria-hidden="true" />
      <Hud />
      <main className="journey" id="top" aria-busy={phase === "loading"}>
        <Opening />
        <Arrival />
        <Ascent />
        <Threshold />
        <Hall />
        <Story />
        <Muhurat />
        <Celebrations />
        <Venue />
        <Feast />
        <Rsvp />
        <Blessings />
        <Finale />
      </main>
    </>
  );
}
