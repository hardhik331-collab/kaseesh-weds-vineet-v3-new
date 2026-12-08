"use client";
import { useEffect, useState } from "react";
import { muhuratDetails, ceremony } from "@/content/wedding";
import { live } from "@/lib/store";
import { googleCalendarUrl, downloadIcs, remaining } from "@/lib/calendar";
import { flame as flameSound } from "@/lib/audio";
import { useCue } from "../hooks";
import { Chapter } from "./Chapter";

const COUNT = muhuratDetails.length;

/** Lights the next unlit diya (also used by the 3D scene via the same Set). */
function lightNext() {
  const order = [2, 1, 3, 0, 4];
  const next = order.find((k) => !live.litDiyas.has(k));
  if (next === undefined) return;
  live.litDiyas.add(next);
  flameSound(0.3);
  window.dispatchEvent(new CustomEvent("diya:lit", { detail: { count: live.litDiyas.size } }));
}

/** 7. The Muhurat: five diyas, five medallions, countdown and calendar. */
export default function Muhurat() {
  const [lit, setLit] = useState(0);
  const [flipped, setFlipped] = useState<number | null>(null);
  const [t, setT] = useState(() => remaining());
  const top = useCue<HTMLDivElement>((r) => r > 5.25 && r < 5.98);
  const bottom = useCue<HTMLDivElement>((r) => r > 5.25 && r < 5.98);

  useEffect(() => {
    const on = (e: Event) => setLit((e as CustomEvent<{ count: number }>).detail.count);
    window.addEventListener("diya:lit", on);
    return () => window.removeEventListener("diya:lit", on);
  }, []);

  const done = lit >= COUNT;
  useEffect(() => {
    if (!done) return;
    setT(remaining());
    const iv = setInterval(() => {
      const r = remaining();
      setT(r);
      if (r.done) clearInterval(iv);
    }, 1000);
    return () => clearInterval(iv);
  }, [done]);

  return (
    <Chapter id="muhurat" label="The Muhurat" height="300vh">
      <div ref={top} className="top-stack cue">
        <p className="eyebrow shadow-text">The Muhurat · Phere</p>
        <div className="medallions" role="list" aria-label="Wedding details, revealed as each diya is lit">
          {muhuratDetails.map((m, i) => {
            const shown = i < lit;
            return (
              <button
                key={m.label}
                role="listitem"
                className={`medallion${shown ? " lit" : ""}`}
                aria-hidden={!shown}
                tabIndex={shown ? 0 : -1}
                onClick={() => shown && setFlipped(flipped === i ? null : i)}
                aria-label={`${m.label}: ${m.value}, ${m.note}`}
              >
                <small>{m.label}</small>
                {flipped === i ? (
                  <strong style={{ fontSize: 17, lineHeight: 1.15, marginTop: 10 }}>{m.note}</strong>
                ) : (
                  <>
                    <strong>{m.value}</strong>
                    <em>{m.note}</em>
                  </>
                )}
              </button>
            );
          })}
        </div>
      </div>
      <div ref={bottom} className="bottom-stack cue">
        {!done ? (
          <>
            <p className="lede" style={{ fontSize: 19 }}>
              Light each diya: move close to a wick, or tap.
            </p>
            <button className="btn gold" style={{ marginTop: 10 }} onClick={lightNext}>
              Light the next diya ({lit}/{COUNT})
            </button>
          </>
        ) : (
          <div className="panel" style={{ width: "min(440px, 100%)" }} aria-live="polite">
            {t.done ? (
              <p style={{ margin: "0 0 10px", fontSize: 20 }}>The phere have begun. Thank you for your blessings.</p>
            ) : (
              <div className="countdown" role="timer" aria-label="Time until the phere">
                {(
                  [
                    [t.days, "Days"],
                    [t.hours, "Hours"],
                    [t.minutes, "Minutes"],
                    [t.seconds, "Seconds"],
                  ] as const
                ).map(([v, l]) => (
                  <div key={l}>
                    <strong>{String(v).padStart(2, "0")}</strong>
                    <span>{l}</span>
                  </div>
                ))}
              </div>
            )}
            <div className="cal-actions">
              <a className="btn gold small" href={googleCalendarUrl()} target="_blank" rel="noopener noreferrer">
                Google Calendar
              </a>
              <button className="btn small" onClick={downloadIcs}>
                Download .ics
              </button>
            </div>
            <p className="sr-only">
              {ceremony.title}, {new Date(ceremony.start).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "full", timeStyle: "short" })} IST.
            </p>
          </div>
        )}
      </div>
    </Chapter>
  );
}
