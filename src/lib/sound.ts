"use client";

import { useSyncExternalStore } from "react";

/**
 * Site sound: one shared on/off preference (remembered between visits) and one AudioContext.
 *
 * Nothing ever plays before the visitor interacts: browsers block audio until a click, tap or key
 * press, and we never try to get around that. The first such gesture anywhere unlocks it.
 */
type SoundState = { enabled: boolean; unlocked: boolean };

const STORAGE_KEY = "doomsday-sound";
const SERVER_STATE: SoundState = { enabled: true, unlocked: false };

let state: SoundState = SERVER_STATE;
let ctx: AudioContext | null = null;
let noise: AudioBuffer | null = null;
let listening = false;
const listeners = new Set<() => void>();

function set(next: Partial<SoundState>) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}

function audio() {
  if (!ctx) {
    ctx = new AudioContext();
    const length = Math.floor(ctx.sampleRate * 0.03);
    noise = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 4;
  }
  return ctx;
}

/** Call inside a user gesture. A silent blip is played too, which iOS Safari needs to unmute. */
function unlock() {
  const context = audio();
  const blip = context.createBufferSource();
  blip.buffer = context.createBuffer(1, 1, context.sampleRate);
  blip.connect(context.destination);
  blip.start();
  void context.resume().then(() => {
    if (context.state === "running") set({ unlocked: true });
  });
}

const GESTURES = ["pointerdown", "pointerup", "touchend", "keydown"] as const;
function onGesture(event: Event) {
  // Sound toggles handle their own clicks, so a first click on one doesn't also count as a mute.
  if ((event.target as Element | null)?.closest?.("[data-sound-toggle]")) return;
  unlock();
}

function startListening() {
  if (listening || typeof window === "undefined") return;
  listening = true;
  try {
    if (localStorage.getItem(STORAGE_KEY) === "off") state = { ...state, enabled: false };
  } catch {
    // Storage blocked: keep the default.
  }
  GESTURES.forEach((name) => window.addEventListener(name, onGesture, { capture: true, passive: true }));
  const stop = () => {
    if (!state.unlocked) return;
    GESTURES.forEach((name) => window.removeEventListener(name, onGesture, { capture: true }));
    listeners.delete(stop);
  };
  listeners.add(stop);
}

export const sound = {
  /** The toggle's click: the first one unlocks (and keeps sound on), later ones flip it. */
  toggle() {
    if (!state.unlocked) {
      unlock();
      set({ enabled: true });
    } else {
      set({ enabled: !state.enabled });
    }
    try {
      localStorage.setItem(STORAGE_KEY, state.enabled ? "on" : "off");
    } catch {
      // Storage blocked: the preference just won't persist.
    }
  },

  /** A mechanical clock tick: filtered noise click plus a falling sine body; `tock` is pitched lower. */
  tick(tock: boolean) {
    if (!state.enabled || !state.unlocked || !ctx || !noise || ctx.state !== "running") return;
    const t = ctx.currentTime;

    const click = ctx.createBufferSource();
    click.buffer = noise;
    const band = ctx.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.value = tock ? 2400 : 3300;
    band.Q.value = 5;
    const clickGain = ctx.createGain();
    clickGain.gain.setValueAtTime(0.5, t);
    clickGain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
    click.connect(band).connect(clickGain).connect(ctx.destination);
    click.start(t);

    const body = ctx.createOscillator();
    body.frequency.setValueAtTime(tock ? 900 : 1250, t);
    body.frequency.exponentialRampToValueAtTime(320, t + 0.035);
    const bodyGain = ctx.createGain();
    bodyGain.gain.setValueAtTime(0.12, t);
    bodyGain.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
    body.connect(bodyGain).connect(ctx.destination);
    body.start(t);
    body.stop(t + 0.05);
  },
};

function subscribe(listener: () => void) {
  startListening();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useSound(): SoundState & { playing: boolean } {
  const s = useSyncExternalStore(subscribe, () => state, () => SERVER_STATE);
  return { ...s, playing: s.enabled && s.unlocked };
}
