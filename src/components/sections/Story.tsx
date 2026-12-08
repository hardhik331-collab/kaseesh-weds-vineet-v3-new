"use client";
import { useEffect, useRef, useState } from "react";
import { story, asset } from "@/content/wedding";
import { live, chapterProgress, storyDisplay, bus } from "@/lib/store";
import { useCue, useRail } from "../hooks";
import { Chapter } from "./Chapter";

const photos = story.flatMap((m, mi) => m.photos.map((p) => ({ ...p, moment: mi })));

/** 6. Our Story: pinned horizontal timeline, frames on a toran, gallery dialog. */
export default function Story() {
  const track = useRef<HTMLDivElement>(null);
  const line = useRef<SVGPathElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const prevFocus = useRef<HTMLElement | null>(null);
  const [active, setActive] = useState(0);
  const [current, setCurrent] = useState(0);
  const heading = useCue<HTMLDivElement>((r) => r > 4.0 && r < 4.97);

  useRail((rail) => {
    const p = chapterProgress(4, rail);
    const pos = storyDisplay(p, story.length);
    live.storyPosition = pos;
    if (track.current) track.current.style.transform = `translate3d(${-pos * 100}vw,0,0)`;
    if (line.current) line.current.style.strokeDashoffset = String(1 - Math.min(1, p / 0.9));
    const c = Math.round(pos);
    if (c !== current) setCurrent(c);
  });

  const open = (photoIndex: number) => {
    prevFocus.current = (document.activeElement as HTMLElement) ?? trigger.current;
    setActive(photoIndex);
    bus.lockScroll(true);
    dialog.current?.showModal();
    closeBtn.current?.focus();
  };
  const close = () => {
    dialog.current?.close();
  };
  const onClosed = () => {
    bus.lockScroll(false);
    (prevFocus.current ?? trigger.current)?.focus();
  };

  useEffect(() => {
    const fromScene = (e: Event) => {
      const idx = (e as CustomEvent<{ index: number }>).detail.index;
      prevFocus.current = trigger.current;
      const first = photos.findIndex((p) => p.moment === idx);
      setActive(Math.max(0, first));
      bus.lockScroll(true);
      dialog.current?.showModal();
      closeBtn.current?.focus();
    };
    window.addEventListener("story:open", fromScene);
    return () => window.removeEventListener("story:open", fromScene);
  }, []);

  const nav = (d: number) => setActive((a) => (a + d + photos.length) % photos.length);
  const photo = photos[active];

  return (
    <Chapter id="story" label="Our Story" height={`${120 + story.length * 90}vh`}>
      <div ref={heading} className="cue on" style={{ position: "absolute", inset: 0 }}>
        <div className="top-stack" style={{ paddingTop: "calc(76px + var(--safe-top))" }}>
          <p className="eyebrow" style={{ color: "#5a2a1c" }}>
            Our Story
          </p>
        </div>
        <div ref={track} className="story-track">
          {story.map((m, i) => (
            <article key={i} className="story-moment" aria-hidden={i !== current} style={{ color: "#2a1414" }}>
              <p className="eyebrow" style={{ color: "#7a3a1c" }}>
                {String(i + 1).padStart(2, "0")} / {String(story.length).padStart(2, "0")}
              </p>
              <h3>{m.title}</h3>
              <p>{m.copy}</p>
            </article>
          ))}
        </div>
        <svg className="mandana" viewBox="0 0 400 30" preserveAspectRatio="none" aria-hidden="true">
          <path
            ref={line}
            d="M0 15 C 20 0, 30 0, 40 15 S 60 30, 70 15 S 90 0, 100 15 S 120 30, 130 15 S 150 0, 160 15 S 180 30, 190 15 S 210 0, 220 15 S 240 30, 250 15 S 270 0, 280 15 S 300 30, 310 15 S 330 0, 340 15 S 360 30, 370 15 S 390 0, 400 15"
            fill="none"
            stroke="#a3192b"
            strokeWidth="2"
            pathLength={1}
            strokeDasharray="1"
            strokeDashoffset="1"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <div className="story-actions">
          <button
            ref={trigger}
            className="btn"
            onClick={() => open(Math.max(0, photos.findIndex((p) => p.moment === current)))}
          >
            View photographs
          </button>
        </div>
      </div>

      <dialog ref={dialog} className="gallery" aria-label="Photographs" onClose={onClosed}>
        <div className="gallery-inner">
          <p className="eyebrow" style={{ textAlign: "center" }}>
            Photograph {active + 1} of {photos.length}
          </p>
          <figure>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={asset(photo.src)} alt={photo.alt} />
            <figcaption>{story[photo.moment].title}</figcaption>
          </figure>
          <div className="gallery-bar">
            <button className="btn" onClick={() => nav(-1)}>
              Previous
            </button>
            <button ref={closeBtn} className="btn gold" onClick={close}>
              Close
            </button>
            <button className="btn" onClick={() => nav(1)}>
              Next
            </button>
          </div>
        </div>
      </dialog>
    </Chapter>
  );
}
