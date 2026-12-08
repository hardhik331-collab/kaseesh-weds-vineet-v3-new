"use client";
import { useEffect, useRef } from "react";
import { CHAPTERS, useUI, setUI, bus, chapterOffset, live } from "@/lib/store";
import { setSoundEnabled } from "@/lib/audio";
import { couple } from "@/content/wedding";

export function goToChapter(index: number) {
  // Land a little inside the chapter so its scene is settled.
  const s = live.sections[index];
  const y = index < 0 ? 0 : s ? s.start + 2 : chapterOffset(index);
  bus.scrollTo(y);
}

export default function Hud() {
  const { sound, active, menuOpen, phase } = useUI((s) => s);
  const firstLink = useRef<HTMLButtonElement>(null);
  const menuBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    firstLink.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setUI({ menuOpen: false });
        menuBtn.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const toggleSound = () => {
    setSoundEnabled(!sound);
    setUI({ sound: !sound });
  };

  const jump = (i: number) => {
    setUI({ menuOpen: false });
    goToChapter(i);
    menuBtn.current?.focus();
  };

  const locked = phase !== "exploring";

  return (
    <>
      <div className="hud">
        <button
          ref={menuBtn}
          className="btn"
          aria-haspopup="dialog"
          aria-expanded={menuOpen}
          aria-label="Chapter menu"
          onClick={() => setUI({ menuOpen: !menuOpen })}
          disabled={locked}
        >
          {couple.bride.name[0]} &amp; {couple.groom.name[0]}
        </button>
        <button className="btn" aria-pressed={sound} onClick={toggleSound} aria-label={sound ? "Mute sound" : "Turn sound on"}>
          <svg width="16" height="14" viewBox="0 0 16 14" aria-hidden="true">
            {[2, 6, 10, 14].map((x, i) => (
              <rect key={x} x={x - 1} y={sound ? [6, 2, 4, 8][i] : 11} width="2" height={sound ? 14 - [6, 2, 4, 8][i] : 3} fill="currentColor" />
            ))}
          </svg>
          {sound ? "Sound" : "Muted"}
        </button>
      </div>

      {phase === "exploring" && (
        <nav className="rail" aria-label="Chapters">
          {CHAPTERS.map((c, i) => (
            <button
              key={c.id}
              aria-label={c.title}
              title={c.title}
              aria-current={active === i ? "step" : undefined}
              className={i < active ? "passed" : undefined}
              onClick={() => goToChapter(i)}
            >
              <span />
            </button>
          ))}
        </nav>
      )}

      {menuOpen && (
        <div className="menu-sheet" role="dialog" aria-modal="true" aria-label="Chapters" onClick={() => setUI({ menuOpen: false })}>
          <nav onClick={(e) => e.stopPropagation()}>
            <p className="eyebrow">The journey</p>
            <p className="deva" style={{ fontSize: 22, margin: "6px 0 0" }}>
              {couple.greeting}
            </p>
            <ol>
              <li>
                <button ref={firstLink} onClick={() => jump(-1)} aria-current={active === -1}>
                  <small>00</small> The Opening
                </button>
              </li>
              {CHAPTERS.map((c, i) => (
                <li key={c.id}>
                  <button onClick={() => jump(i)} aria-current={active === i}>
                    <small>{String(i + 1).padStart(2, "0")}</small> {c.title}
                  </button>
                </li>
              ))}
            </ol>
            <button className="btn" onClick={() => setUI({ menuOpen: false })}>
              Close
            </button>
          </nav>
        </div>
      )}
    </>
  );
}
