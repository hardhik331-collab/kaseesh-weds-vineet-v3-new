"use client";
import { venue } from "@/content/wedding";
import { live } from "@/lib/store";
import { useCue } from "../hooks";
import { Chapter } from "./Chapter";

/** 9. The Venue: a rotatable diorama and a directions card. */
export default function Venue() {
  const card = useCue<HTMLDivElement>((r) => r > 7.02 && r < 7.98);
  const ctl = useCue<HTMLDivElement>((r) => r > 7.02 && r < 7.98);
  const rotate = (d: number) => (live.venueRotation += d * 0.6);
  const hasPhone = venue.phone.length > 0;
  return (
    <Chapter id="venue" label="The Venue" height="220vh">
      <div ref={ctl} className="rotate-ctl cue">
        <button className="btn small" onClick={() => rotate(-1)} aria-label="Rotate the venue model left">
          ↶
        </button>
        <span className="btn small" style={{ cursor: "default" }} aria-hidden="true">
          Drag to rotate
        </span>
        <button className="btn small" onClick={() => rotate(1)} aria-label="Rotate the venue model right">
          ↷
        </button>
      </div>
      <div ref={card} className="venue-card paper-panel cue">
        <p className="eyebrow" style={{ color: "#8a5a2a" }}>
          — The Venue
        </p>
        <h2>{venue.name}</h2>
        <p style={{ margin: 0, fontSize: 19 }}>{venue.address}</p>
        <div className="actions">
          <a className="btn wide" href={venue.mapUrl} target="_blank" rel="noopener noreferrer" style={{ background: "#7a1f2a" }}>
            Open in Google Maps
          </a>
          {hasPhone ? (
            <>
              <a className="btn light" href={`tel:+${venue.phone}`}>
                Call
              </a>
              <a className="btn light" href={`https://wa.me/${venue.phone}`} target="_blank" rel="noopener noreferrer">
                WhatsApp
              </a>
            </>
          ) : (
            <>
              <button className="btn light" disabled title="Contact number coming soon">
                Call (soon)
              </button>
              <button className="btn light" disabled title="Contact number coming soon">
                WhatsApp (soon)
              </button>
            </>
          )}
        </div>
        <p style={{ fontSize: 16, margin: "0 0 10px" }}>Questions? {venue.contactName}.</p>
        <details>
          <summary>Travel &amp; stay</summary>
          <ul style={{ paddingLeft: 18, margin: "8px 0 0" }}>
            {venue.travelNotes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </details>
      </div>
    </Chapter>
  );
}
