"use client";
import { useEffect, useRef, useState } from "react";
import { FORM_ENDPOINT } from "@/content/wedding";
import { live } from "@/lib/store";
import { submitForm, clean } from "@/lib/submit";
import { useCue } from "../hooks";
import { Chapter } from "./Chapter";

const COUNT_KEY = "kv-blessings-count";
const LAMPS_KEY = "kv-blessings-lamps";
const FLUSH_MS = 3000;

/** 12. Shower Your Blessings: akshat and kesar over the lake, and floating diyas. */
export default function Blessings() {
  const [count, setCount] = useState(0);
  const [text, setText] = useState("");
  const [status, setStatus] = useState("");
  const [sending, setSending] = useState(false);
  const pending = useRef(0);
  const timer = useRef<number | null>(null);
  const top = useCue<HTMLDivElement>((r) => r > 10.02 && r < 10.97);
  const bottom = useCue<HTMLDivElement>((r) => r > 10.02 && r < 10.97);

  // Restore this device's blessings (no shared backend yet).
  useEffect(() => {
    try {
      setCount(Number(localStorage.getItem(COUNT_KEY) || 0));
      const lamps = JSON.parse(localStorage.getItem(LAMPS_KEY) || "[]") as { id: string; text: string }[];
      live.floatingLamps = lamps.slice(-24);
    } catch {
      /* storage unavailable */
    }
  }, []);

  useEffect(() => {
    const flush = async () => {
      timer.current = null;
      const added = pending.current;
      pending.current = 0;
      if (added > 0 && FORM_ENDPOINT) await submitForm("blessing", { increment: added });
    };
    const onShower = () => {
      setCount((c) => {
        const n = c + 1;
        try {
          localStorage.setItem(COUNT_KEY, String(n));
        } catch {}
        return n;
      });
      pending.current += 1;
      if (timer.current === null) timer.current = window.setTimeout(flush, FLUSH_MS);
    };
    window.addEventListener("bless:shower", onShower);
    return () => window.removeEventListener("bless:shower", onShower);
  }, []);

  const showerButton = () => {
    window.dispatchEvent(new CustomEvent("bless:emit"));
    window.dispatchEvent(new CustomEvent("bless:shower"));
  };

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const msg = clean(text, 140);
    if (!msg || sending) return;
    const lamp = { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, text: msg };
    live.floatingLamps = [...live.floatingLamps, lamp].slice(-24);
    try {
      localStorage.setItem(LAMPS_KEY, JSON.stringify(live.floatingLamps));
    } catch {}
    window.dispatchEvent(new CustomEvent("bless:shower"));
    setText("");
    setSending(true);
    setStatus("Your diya is floating out onto the lake…");
    const res = await submitForm("blessing", { message: msg });
    setSending(false);
    if (res.status === "sent") setStatus("Your blessing has been sent to the family. Thank you.");
    else if (res.status === "coming-soon")
      setStatus("Your diya floats here on this device. Sharing blessings online is coming soon.");
    else setStatus(res.message);
  };

  return (
    <Chapter id="blessings" label="Shower Your Blessings" height="220vh">
      <div ref={top} className="top-stack cue">
        <h2 className="title" style={{ fontSize: "clamp(36px, 8vw, 64px)" }}>
          Shower Your Blessings
        </h2>
        <p className="lede" style={{ fontSize: 18 }}>
          Tap or drag across the lake to scatter akshat and kesar.
        </p>
        <p className="count-badge shadow-text" aria-live="polite" style={{ marginTop: 8 }}>
          ✦ {count} {count === 1 ? "blessing" : "blessings"} showered
        </p>
      </div>
      <div ref={bottom} className="bottom-stack cue">
        <button className="btn" onClick={showerButton} style={{ marginBottom: 10 }}>
          Shower akshat
        </button>
        <form className="bless-form interactive" onSubmit={send}>
          <label htmlFor="blessing" className="sr-only">
            Write a short blessing
          </label>
          <input
            id="blessing"
            value={text}
            maxLength={140}
            placeholder="Write a short blessing…"
            onChange={(e) => setText(e.target.value)}
          />
          <button className="btn gold" type="submit" disabled={sending || !text.trim()}>
            Float a diya
          </button>
        </form>
        <p className="status shadow-text" role="status" aria-live="polite" style={{ marginTop: 8 }}>
          {status}
        </p>
      </div>
    </Chapter>
  );
}
