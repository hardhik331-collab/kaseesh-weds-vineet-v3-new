"use client";
import { useEffect, useState } from "react";
import { couple, credits } from "@/content/wedding";
import { live } from "@/lib/store";
import { useCue } from "../hooks";
import { goToChapter } from "../Hud";
import { Chapter } from "./Chapter";

/** 13. A Thousand Diyas: one diya starts a wave; ends with names, sign-off and credits. */
export default function Finale() {
  const [phase, setPhase] = useState<"waiting" | "wave" | "lit">("waiting");
  const intro = useCue<HTMLDivElement>((r) => r > 11.02 && r < 11.5);
  const closing = useCue<HTMLDivElement>((r) => r >= 11.5);

  useEffect(() => {
    const started = () => setPhase((p) => (p === "waiting" ? "wave" : p));
    const complete = () => setPhase("lit");
    window.addEventListener("finale:started", started);
    window.addEventListener("finale:complete", complete);
    return () => {
      window.removeEventListener("finale:started", started);
      window.removeEventListener("finale:complete", complete);
    };
  }, []);

  return (
    <Chapter id="finale" label="A Thousand Diyas" height="320vh">
      <div ref={intro} className="bottom-stack cue">
        <p className="eyebrow">A Thousand Diyas</p>
        <p className="lede">
          {phase === "waiting"
            ? "Light the first diya, and let the light travel."
            : phase === "wave"
              ? "The light is travelling across the courtyard…"
              : "Every diya is lit. Thank you for walking with us."}
        </p>
        {phase === "waiting" && (
          <button className="btn gold" style={{ marginTop: 12 }} onClick={() => (live.waveRequested = true)}>
            Light the first diya
          </button>
        )}
        <p className="sr-only" aria-live="polite">
          {phase === "lit" ? "All the diyas are lit." : ""}
        </p>
      </div>
      <div ref={closing} className="center-stack cue">
        <p className="greeting">{couple.greeting}</p>
        <h2 className="finale-names">
          {couple.bride.name} <em style={{ color: "var(--gold-soft)", fontSize: "0.7em" }}>&amp;</em> {couple.groom.name}
        </h2>
        <p className="date-line shadow-text">
          {couple.dateLine} · {couple.cityLine}
        </p>
        <p className="lede" style={{ marginTop: 14 }}>
          {couple.signOff}
        </p>
        <button className="btn gold" style={{ marginTop: 18 }} onClick={() => goToChapter(0)}>
          Back to the shikhar
        </button>
        <div className="credits shadow-text">
          {credits.map((c) => (
            <p key={c} style={{ margin: "4px 0" }}>
              {c}
            </p>
          ))}
        </div>
      </div>
    </Chapter>
  );
}
