"use client";
import { useEffect, useRef, useState } from "react";
import { celebrations, rsvp, couple } from "@/content/wedding";
import { live } from "@/lib/store";
import { submitForm, clean } from "@/lib/submit";
import { chime } from "@/lib/audio";
import { Chapter } from "./Chapter";

type Status = "idle" | "sending" | "confirmed" | "coming-soon" | "retry";
const HOLD_MS = 1200;

/** 11. Your Reply: an RSVP form set in a diya shrine. */
export default function Rsvp() {
  const [name, setName] = useState("");
  const [attending, setAttending] = useState(true);
  const [guests, setGuests] = useState(2);
  const [events, setEvents] = useState<string[]>(celebrations.map((c) => c.id));
  const [meal, setMeal] = useState(rsvp.meals[0].id);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [hold, setHold] = useState(0);
  const nameRef = useRef<HTMLInputElement>(null);
  const holdStart = useRef<number | null>(null);
  const raf = useRef(0);
  const sending = useRef(false);

  // Prefill from ?guest=Name only while the field is empty.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const g = q.get("guest") || q.get("name");
    if (g) setName((n) => (n ? n : clean(g, 80)));
  }, []);

  useEffect(() => {
    live.guestCount = guests;
    live.attending = attending;
  }, [guests, attending]);

  const submit = async () => {
    if (sending.current) return;
    const n = clean(name, 80);
    if (!n) {
      setError("Please write your name first.");
      nameRef.current?.focus();
      return;
    }
    setError("");
    sending.current = true;
    setStatus("sending");
    const payload = {
      name: n,
      attending,
      guests: attending ? guests : 0,
      events: attending ? events : [],
      meal: attending ? meal : null,
    };
    const res = await submitForm("rsvp", payload);
    sending.current = false;
    if (res.status === "sent") {
      setStatus("confirmed");
      live.sealed = true;
      chime(2, 0.5);
    } else if (res.status === "coming-soon") {
      setStatus("coming-soon");
      live.sealed = true;
      chime(2, 0.4);
    } else {
      setStatus("retry");
      setError(res.message);
    }
  };

  const stopHold = () => {
    holdStart.current = null;
    cancelAnimationFrame(raf.current);
    setHold(0);
  };
  const onPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return;
    if (!clean(name)) {
      setError("Please write your name first.");
      nameRef.current?.focus();
      return;
    }
    if (sending.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    holdStart.current = performance.now();
    const step = () => {
      if (holdStart.current === null) return;
      const p = Math.min(1, (performance.now() - holdStart.current) / HOLD_MS);
      setHold(p);
      if (p >= 1) {
        stopHold();
        void submit();
      } else raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  };
  const onClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    // Keyboard activation (Enter / Space) arrives as a click with detail 0.
    if (e.detail === 0) void submit();
  };

  const toggleEvent = (id: string) => setEvents((ev) => (ev.includes(id) ? ev.filter((x) => x !== id) : [...ev, id]));
  const done = status === "confirmed" || status === "coming-soon";
  const busy = status === "sending";

  return (
    <Chapter id="rsvp" label="Your Reply" sticky={false}>
      <div className="rsvp-panel panel interactive">
        <h2 className="title" style={{ textAlign: "center", fontSize: "clamp(40px, 9vw, 64px)" }}>
          Your Reply
        </h2>
        {done ? (
          <div className="status ok" role="status" style={{ fontSize: 18, padding: "16px 4px" }}>
            {status === "confirmed" ? (
              <p>
                Thank you, {clean(name)}. Your reply is sealed and on its way to the {couple.hostFamily}.
              </p>
            ) : (
              <p>
                Thank you, {clean(name)}! Online replies are coming soon. For now, please share your reply with the{" "}
                {couple.hostFamily} directly. We have kept your choices on this page.
              </p>
            )}
            <button className="btn small" style={{ marginTop: 8 }} onClick={() => { setStatus("idle"); live.sealed = false; }}>
              Change my reply
            </button>
          </div>
        ) : (
          <form
            className="rsvp-form"
            onSubmit={(e) => {
              e.preventDefault();
              void submit();
            }}
            aria-describedby="rsvp-status"
          >
            <label className="sr-only" htmlFor="rsvp-name">
              Your name
            </label>
            <input
              id="rsvp-name"
              ref={nameRef}
              className="name-input"
              placeholder="Your name"
              autoComplete="name"
              maxLength={80}
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={busy}
              required
            />
            <fieldset disabled={busy}>
              <legend>Will you join us?</legend>
              <div className="choice-row">
                <label className="choice">
                  <input type="radio" name="attending" checked={attending} onChange={() => setAttending(true)} />
                  <span>Joyfully attend</span>
                </label>
                <label className="choice">
                  <input type="radio" name="attending" checked={!attending} onChange={() => setAttending(false)} />
                  <span>Regretfully miss</span>
                </label>
              </div>
            </fieldset>
            <fieldset disabled={busy || !attending} className="diya-count">
              <legend>A diya for each guest</legend>
              <div className="choice-row">
                {Array.from({ length: rsvp.maxGuests }, (_, i) => i + 1).map((n) => (
                  <label key={n} className={`choice${attending && n <= guests ? " lit" : ""}`}>
                    <input type="radio" name="guests" checked={guests === n} onChange={() => setGuests(n)} aria-label={`${n} ${n === 1 ? "guest" : "guests"}`} />
                    <span>
                      <i className="flame" aria-hidden="true" />
                      {n}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset disabled={busy || !attending}>
              <legend>Celebrations to attend</legend>
              <div className="choice-row">
                {celebrations.map((c) => (
                  <label key={c.id} className="choice">
                    <input type="checkbox" checked={attending && events.includes(c.id)} onChange={() => toggleEvent(c.id)} />
                    <span>{c.title}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset disabled={busy || !attending}>
              <legend>At the feast</legend>
              <div className="choice-row">
                {rsvp.meals.map((m) => (
                  <label key={m.id} className="choice">
                    <input type="radio" name="meal" checked={meal === m.id} onChange={() => setMeal(m.id)} />
                    <span>{m.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="seal-row">
              <button
                type="button"
                className="seal"
                onPointerDown={onPointerDown}
                onPointerUp={stopHold}
                onPointerCancel={stopHold}
                onPointerLeave={() => holdStart.current !== null && stopHold()}
                onClick={onClick}
                disabled={busy}
                aria-label="Seal and send your reply"
                aria-describedby="seal-hint"
                onContextMenu={(e) => e.preventDefault()}
              >
                <svg viewBox="0 0 100 100" aria-hidden="true">
                  <circle cx="50" cy="50" r="46" fill="none" stroke="#f0d99a" strokeWidth="5" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - hold} />
                </svg>
                {couple.bride.name[0]}
                {couple.groom.name[0]}
              </button>
              <span id="seal-hint" style={{ fontFamily: "var(--sans)", fontWeight: 600 }}>
                {busy ? "Sealing…" : "Hold to seal your reply"}
                <br />
                <small style={{ fontWeight: 400, opacity: 0.8 }}>Keyboard: press Enter on the seal</small>
              </span>
            </div>
            <p id="rsvp-status" className={`status${error ? " error" : ""}`} role="status" aria-live="polite">
              {error || (busy ? "Sending your reply…" : "")}
            </p>
          </form>
        )}
      </div>
    </Chapter>
  );
}
