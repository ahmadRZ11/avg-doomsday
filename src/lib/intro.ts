"use client";

import { useSyncExternalStore } from "react";

/**
 * Whether the startup loader has lifted. The hero entrance plays from this moment, and the 3D
 * model only starts downloading after it, so nothing heavy competes with the first paint.
 */
let done = false;
const listeners = new Set<() => void>();

export const intro = {
  isDone: () => done,
  finish() {
    if (done) return;
    done = true;
    listeners.forEach((l) => l());
  },
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  /** Runs `callback` once the intro has lifted (immediately if it already has). */
  whenDone(callback: () => void) {
    if (done) {
      callback();
      return () => {};
    }
    const unsubscribe = intro.subscribe(() => {
      unsubscribe();
      callback();
    });
    return unsubscribe;
  },
};

export function useIntroDone(): boolean {
  return useSyncExternalStore(intro.subscribe, intro.isDone, () => false);
}
