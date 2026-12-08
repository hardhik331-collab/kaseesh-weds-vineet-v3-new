"use client";
import { couple } from "@/content/wedding";
import { useUI } from "@/lib/store";
import { useCue } from "../hooks";
import { goToChapter } from "../Hud";

/** 1. The opening: names and date among white doves at dawn (rail −1 → 0). */
export default function Opening() {
  const phase = useUI((s) => s.phase);
  const titleRef = useCue<HTMLDivElement>((r) => r < -0.45);
  const ready = phase === "exploring";
  return (
    <header className="opening" id="opening">
      <div ref={titleRef} className="center-stack cue on">
        <p className="greeting">{couple.greeting}</p>
        <p className="eyebrow shadow-text" style={{ color: "#fff3d6", marginTop: 6 }}>
          With the blessings of our elders
        </p>
        <h1 className="names">
          <span className="line">{couple.bride.name}</span>
          <span className="amp" aria-label="and">
            &amp;
          </span>
          <span className="line">{couple.groom.name}</span>
        </h1>
        <p className="lede welcome" style={{ color: "#fffaf0" }}>
          {couple.welcome}
        </p>
        <p className="date-line shadow-text">
          {couple.dateLine} · {couple.cityLine}
        </p>
        <button className="btn gold enter" onClick={() => goToChapter(0)} disabled={!ready} aria-disabled={!ready}>
          Open the invitation
        </button>
        <p className="loading-note shadow-text" aria-live="polite">
          {ready ? "Or simply scroll." : "Preparing the temple…"}
        </p>
      </div>
    </header>
  );
}
