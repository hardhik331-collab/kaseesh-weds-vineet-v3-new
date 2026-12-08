"use client";
import { couple } from "@/content/wedding";
import { useCue } from "../hooks";
import { Chapter } from "./Chapter";

/** 2. Shikhar arrival. */
export function Arrival() {
  const title = useCue<HTMLDivElement>((r) => r > -0.15 && r < 0.75);
  const invite = useCue<HTMLDivElement>((r) => r >= -0.02 && r < 0.85);
  return (
    <Chapter id="shikhar" label="The Shikhar" height="200vh">
      <div ref={title} className="top-stack cue">
        <p className="eyebrow shadow-text" style={{ color: "#fff3d6" }}>
          With the blessings of our elders
        </p>
        <p className="title" style={{ fontSize: "clamp(44px, 11vw, 96px)" }}>
          {couple.bride.name} <em style={{ color: "var(--gold-soft)" }}>&amp;</em> {couple.groom.name}
        </p>
      </div>
      <div ref={invite} className="bottom-stack cue">
        <p className="lede">invite you to celebrate their wedding</p>
        <p className="date-line shadow-text">Wednesday · {couple.dateLine} · Balotra</p>
        <p className="eyebrow" style={{ marginTop: 18 }}>
          Scroll on
        </p>
        <span aria-hidden="true" style={{ display: "block", width: 1, height: 36, background: "var(--gold-soft)", marginTop: 6 }} />
      </div>
    </Chapter>
  );
}

/** 3. Shikhar ascent: two lines revealed during the climb. */
export function Ascent() {
  const one = useCue<HTMLParagraphElement>((r) => r > 1.12 && r < 1.42);
  const two = useCue<HTMLParagraphElement>((r) => r > 1.5 && r < 1.82);
  return (
    <Chapter id="ascent" label="The Ascent" height="260vh">
      <div className="center-stack" style={{ justifyContent: "flex-end", paddingBottom: "18vh" }}>
        <p ref={one} className="lede cue" style={{ position: "absolute", bottom: "18vh", left: 20, right: 20 }}>
          Tier upon tier of white marble rises toward the sky, as two families rise to meet each other.
        </p>
        <p ref={two} className="lede cue" style={{ position: "absolute", bottom: "18vh", left: 20, right: 20 }}>
          At the very top the dhaja flies, and with it our prayers for a life of peace and kindness.
        </p>
      </div>
    </Chapter>
  );
}

/** 4. The Threshold: rangoli tracing, toran bells and the doors. */
export function Threshold() {
  const caption = useCue<HTMLDivElement>((r) => r > 2.05 && r < 2.7);
  const doors = useCue<HTMLParagraphElement>((r) => r >= 2.7 && r < 2.92);
  return (
    <Chapter id="threshold" label="The Threshold" height="280vh">
      <div ref={caption} className="bottom-stack cue">
        <p className="eyebrow">Trace the rangoli with your light</p>
        <p className="lede">A rangoli of coloured powder welcomes every guest at the door.</p>
        <p style={{ fontFamily: "var(--sans)", fontSize: 13, opacity: 0.85, marginTop: 8 }} className="shadow-text">
          Move across it, or tap to draw. Brush the bells for a chime.
        </p>
      </div>
      <p ref={doors} className="lede cue" style={{ position: "absolute", bottom: "12vh", left: 20, right: 20, textAlign: "center" }}>
        The doors open. Please, come in.
      </p>
    </Chapter>
  );
}
