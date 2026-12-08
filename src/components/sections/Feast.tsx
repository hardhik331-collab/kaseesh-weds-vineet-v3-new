"use client";
import { useCallback, useEffect, useState } from "react";
import { thali } from "@/content/wedding";
import { live } from "@/lib/store";
import { tick } from "@/lib/audio";
import { useCue } from "../hooks";
import { Chapter } from "./Chapter";

/** 10. The Feast: a Rajasthani thali served dish by dish. */
export default function Feast() {
  const [served, setServed] = useState(0);
  const top = useCue<HTMLDivElement>((r) => r > 8.04 && r < 8.97);
  const bottom = useCue<HTMLDivElement>((r) => r > 8.04 && r < 8.97);

  const serve = useCallback(() => {
    if (live.servedCount >= thali.length) return;
    live.servedCount += 1;
    setServed(live.servedCount);
    tick(0.2);
  }, []);
  const clear = () => {
    live.servedCount = 0;
    setServed(0);
  };

  useEffect(() => {
    window.addEventListener("feast:serve", serve);
    return () => window.removeEventListener("feast:serve", serve);
  }, [serve]);

  const last = served > 0 ? thali[served - 1] : null;
  const full = served >= thali.length;
  return (
    <Chapter id="feast" label="The Feast" height="220vh">
      <div ref={top} className="top-stack cue">
        <h2 className="title" style={{ fontSize: "clamp(36px, 8vw, 64px)" }}>
          The Feast
        </h2>
        <p className="lede" style={{ fontSize: 18 }}>
          A Jain Rajasthani thali, served before sunset. Tap the thali to serve.
        </p>
      </div>
      <div ref={bottom} className="bottom-stack cue">
        <div className="panel" style={{ width: "min(460px, 100%)" }}>
          <div className="feast-status" aria-live="polite" aria-atomic="true">
            {last ? (
              <>
                <p className="eyebrow">
                  Dish {served} of {thali.length}
                </p>
                <h3>{last.name}</h3>
                <p>{last.description}</p>
              </>
            ) : (
              <>
                <p className="eyebrow">An empty thali</p>
                <h3>Shall we begin?</h3>
                <p>Eight dishes, one at a time.</p>
              </>
            )}
          </div>
          <div style={{ marginTop: 10, display: "flex", justifyContent: "center" }}>
            {full ? (
              <button className="btn" onClick={clear}>
                Clear the thali
              </button>
            ) : (
              <button className="btn gold" onClick={serve}>
                Serve the next dish
              </button>
            )}
          </div>
        </div>
      </div>
    </Chapter>
  );
}
