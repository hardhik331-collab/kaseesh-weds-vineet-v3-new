"use client";
import { useEffect, useRef } from "react";
import { onRail } from "@/lib/store";

/** Toggles the “on” class of an element whenever the predicate's answer changes. */
export function useCue<T extends HTMLElement>(visible: (rail: number) => boolean) {
  const ref = useRef<T>(null);
  const fn = useRef(visible);
  fn.current = visible;
  useEffect(() => {
    let last: boolean | null = null;
    return onRail((rail) => {
      const v = fn.current(rail);
      if (v !== last && ref.current) {
        ref.current.classList.toggle("on", v);
        ref.current.setAttribute("aria-hidden", v ? "false" : "true");
        last = v;
      }
    });
  }, []);
  return ref;
}

/** Runs a callback on every frame with the current rail position. */
export function useRail(cb: (rail: number) => void) {
  const fn = useRef(cb);
  fn.current = cb;
  useEffect(() => onRail((r) => fn.current(r)), []);
}
