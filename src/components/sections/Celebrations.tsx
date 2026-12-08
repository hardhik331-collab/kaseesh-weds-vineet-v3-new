"use client";
import { useEffect, useRef, useState } from "react";
import { celebrations, asset } from "@/content/wedding";
import { live } from "@/lib/store";
import { Chapter } from "./Chapter";

/** 8. The Celebrations: eight flip cards; the active card softly tints the courtyard. */
export default function Celebrations() {
  const [flipped, setFlipped] = useState<Record<string, boolean>>({});
  const list = useRef<HTMLDivElement>(null);

  // The most visible card tints the courtyard.
  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const ratios = new Map<Element, number>();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => ratios.set(e.target, e.intersectionRatio));
        let best: Element | null = null;
        let r = 0;
        ratios.forEach((v, k) => {
          if (v > r) {
            r = v;
            best = k;
          }
        });
        const tint = (best as HTMLElement | null)?.dataset.tint;
        if (tint) live.tint = tint;
      },
      { root: window.innerWidth < 1100 ? el : null, threshold: [0, 0.25, 0.5, 0.75, 1] },
    );
    el.querySelectorAll(".card").forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, []);

  const tilt = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse" || live.reduced) return;
    const el = e.currentTarget.querySelector<HTMLElement>(".card-inner");
    if (!el || e.currentTarget.classList.contains("flipped")) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`;
  };
  const untilt = (e: React.PointerEvent<HTMLElement>) => {
    const el = e.currentTarget.querySelector<HTMLElement>(".card-inner");
    if (el) el.style.transform = "";
  };

  return (
    <Chapter id="celebrations" label="The Celebrations" sticky={false}>
      <div style={{ textAlign: "center", padding: "0 20px" }}>
        <h2 className="title">The Celebrations</h2>
        <p className="lede">Eight gatherings over three days. Turn a card for the venue and dress code.</p>
      </div>
      <div className="cards interactive" ref={list} role="list">
        {celebrations.map((c) => {
          const isFlipped = !!flipped[c.id];
          const flip = () => setFlipped((f) => ({ ...f, [c.id]: !f[c.id] }));
          return (
            <article
              key={c.id}
              role="listitem"
              className={`card${isFlipped ? " flipped" : ""}`}
              data-tint={c.tint}
              onPointerMove={tilt}
              onPointerLeave={untilt}
              onFocus={() => (live.tint = c.tint)}
              onPointerEnter={() => (live.tint = c.tint)}
              aria-label={c.title}
            >
              <div className="card-inner">
                <div className="card-face front" aria-hidden={isFlipped}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={asset(c.banner)} alt="" loading="lazy" />
                  <div className="card-body">
                    <h3>{c.title}</h3>
                    <p>{c.line}</p>
                    <div className="card-meta">
                      {c.dayLabel}
                      <br />
                      {c.timeLabel}
                    </div>
                    <button className="card-flip" onClick={flip} aria-expanded={isFlipped} tabIndex={isFlipped ? -1 : 0}>
                      Venue &amp; dress code
                    </button>
                  </div>
                </div>
                <div className="card-face back" aria-hidden={!isFlipped}>
                  <h3>{c.title}</h3>
                  <dl>
                    <dt>When</dt>
                    <dd>
                      {c.dayLabel}, {c.timeLabel}
                    </dd>
                    <dt>Venue</dt>
                    <dd>{c.venue}</dd>
                    <dt>Dress code</dt>
                    <dd>{c.dressCode}</dd>
                  </dl>
                  <div>
                    <p style={{ fontFamily: "var(--sans)", fontSize: 11, letterSpacing: "0.12em", textTransform: "uppercase", fontWeight: 700, color: "#8a5a2a", margin: "6px 0" }}>
                      Colours (placeholder)
                    </p>
                    <div className="swatches">
                      {c.swatches.map((s) => (
                        <span key={s} style={{ background: s }} title={s} />
                      ))}
                    </div>
                  </div>
                  <button className="card-flip" style={{ marginTop: "auto" }} onClick={flip} tabIndex={isFlipped ? 0 : -1}>
                    Back to the front
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </Chapter>
  );
}
