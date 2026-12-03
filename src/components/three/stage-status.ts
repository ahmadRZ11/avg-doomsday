"use client";

import { useSyncExternalStore } from "react";

/**
 * Shared status of the 3D stage so ordinary DOM sections can react to it
 * (e.g. show a static image when WebGL is missing) without prop drilling.
 */
export type StageStatus = "pending" | "loading" | "ready" | "unsupported" | "error";

let status: StageStatus = "pending";
const listeners = new Set<() => void>();

export const stageStatus = {
  get: () => status,
  set(next: StageStatus) {
    if (next === status) return;
    status = next;
    listeners.forEach((l) => l());
  },
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};

/** Whether any section featuring the figure is on screen; the render loop pauses when not. */
let onScreen = true;
const screenListeners = new Set<(visible: boolean) => void>();

export const stageVisibility = {
  get: () => onScreen,
  set(next: boolean) {
    if (next === onScreen) return;
    onScreen = next;
    screenListeners.forEach((l) => l(next));
  },
  subscribe(listener: (visible: boolean) => void) {
    screenListeners.add(listener);
    return () => {
      screenListeners.delete(listener);
    };
  },
};

/**
 * Per-frame values the DOM layer hands to the render loop (plain mutable object, no React).
 * attachY: vertical lens shift (NDC) that keeps the figure travelling with the finale section,
 * so the page copy never slides across his face.
 */
export const stageFrame = { attachY: 0 };

export function useStageStatus(): StageStatus {
  return useSyncExternalStore(stageStatus.subscribe, stageStatus.get, () => "pending");
}

/** True when the 3D figure will never appear and a static image should stand in. */
export function isStageUnavailable(s: StageStatus) {
  return s === "unsupported" || s === "error";
}

export function detectWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
    if (!gl) return false;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}
