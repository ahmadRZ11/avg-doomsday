"use client";

import { useSyncExternalStore } from "react";
import { BREAKPOINTS, DOOM_MODEL_URL, DOOM_MODEL_URL_MOBILE } from "./doom-config";

/** Used for the percentage only if the server sends no Content-Length. */
const APPROX_BYTES = { [DOOM_MODEL_URL]: 5_400_000, [DOOM_MODEL_URL_MOBILE]: 3_300_000 };

let progress = 0;
let request: Promise<string> | null = null;
const listeners = new Set<() => void>();

function setProgress(next: number) {
  if (next === progress) return;
  progress = next;
  listeners.forEach((l) => l());
}

/** Phones and touch tablets get the lighter model. */
export function pickModelUrl() {
  return window.matchMedia(`${BREAKPOINTS.mobile}, (pointer: coarse)`).matches
    ? DOOM_MODEL_URL_MOBILE
    : DOOM_MODEL_URL;
}

/**
 * Downloads the model once, reporting real byte progress, and resolves to an object URL that
 * useGLTF parses without a second request. Called by DoomStage only when the 3D scene is due.
 */
export function loadDoomModel(): Promise<string> {
  request ??= (async () => {
    const url = pickModelUrl();
    const response = await fetch(url);
    if (!response.ok || !response.body) throw new Error(`Model request failed (${response.status})`);

    const total = Number(response.headers.get("content-length")) || APPROX_BYTES[url];
    const reader = response.body.getReader();
    const chunks: Uint8Array<ArrayBuffer>[] = [];
    let received = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      received += value.byteLength;
      setProgress(Math.min(0.99, received / total));
    }
    setProgress(1);
    return URL.createObjectURL(new Blob(chunks, { type: "model/gltf-binary" }));
  })();
  return request;
}

/** Download progress, 0–1. */
export function useModelProgress(): number {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    () => progress,
    () => 0,
  );
}
