import type { MouseEvent } from "react";

export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

/** Shared cinematic easing curve (expo-out feel). */
export const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

/** True for an unmodified primary click — lets ctrl/cmd-click still open new tabs. */
export function isPlainLeftClick(event: MouseEvent<HTMLAnchorElement>) {
  return (
    !event.defaultPrevented &&
    event.button === 0 &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey
  );
}
