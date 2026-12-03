"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Volume2, VolumeX } from "lucide-react";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { TitleText } from "@/components/ui/title-text";
import { RELEASE_DATE_ISO, RELEASE_LABEL } from "@/lib/site";
import { cn } from "@/lib/utils";

// A one-second clock as an external store: no setState-in-effect, and the server
// snapshot is `null` so the server and first client render always agree.
const subscribe = (onTick: () => void) => {
  const id = window.setInterval(onTick, 1000);
  return () => window.clearInterval(id);
};
const getSnapshot = () => Math.floor(Date.now() / 1000);
const getServerSnapshot = () => null;

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * A mechanical clock tick, synthesised with Web Audio (no audio file): a short filtered noise
 * burst for the click plus a falling sine for the body. Alternate calls are pitched lower, so the
 * pair reads as "tick, tock". The context is created on the user's click, as browsers require.
 */
function createTicker() {
  const ctx = new AudioContext();
  const length = Math.floor(ctx.sampleRate * 0.03);
  const noise = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 4;

  return {
    /** Call inside a user gesture. Resolves true once the browser lets audio play. */
    unlock() {
      // A silent one-sample blip played inside the gesture: iOS Safari needs it to unmute Web Audio.
      const blip = ctx.createBufferSource();
      blip.buffer = ctx.createBuffer(1, 1, ctx.sampleRate);
      blip.connect(ctx.destination);
      blip.start();
      return ctx.resume().then(
        () => ctx.state === "running",
        () => false,
      );
    },
    tick(tock: boolean) {
      if (ctx.state !== "running") return;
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
    close() {
      void ctx.close();
    },
  };
}

/** One digit slot: fixed at the widest digit (0.36em) plus rim, so numbers never jitter; rolls on change. */
function Digit({ char, reduced }: { char: string; reduced: boolean }) {
  return (
    <span className="inline-grid w-[0.4em] justify-items-center">
      <AnimatePresence initial={false}>
        <motion.span
          key={char}
          className="[grid-area:1/1]"
          initial={reduced ? false : { y: "-45%", opacity: 0, filter: "blur(6px)" }}
          animate={{ y: "0%", opacity: 1, filter: "blur(0px)" }}
          exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { y: "45%", opacity: 0, filter: "blur(6px)" }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        >
          <TitleText className="[--tt-tracking:0em]">{char}</TitleText>
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function Colon({ lit }: { lit: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "self-start px-[0.08em] transition-opacity duration-300 motion-reduce:transition-none",
        lit ? "opacity-100" : "opacity-35",
      )}
    >
      <TitleText className="[--tt-tracking:0em]">:</TitleText>
    </span>
  );
}

/**
 * Live release countdown: days, hours, minutes and seconds in cast steel, ticking every second.
 * Digits roll as they change, the colons pulse, and a fuse burns down across each minute.
 * Sound is on by default and ticks while the timer is visible. Browsers block audio until the visitor's
 * first click, tap or key press, so it starts then; the button mutes it.
 */
export function Countdown({ className }: { className?: string }) {
  const now = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const reduced = useReducedMotion() ?? false;
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const ticker = useRef<ReturnType<typeof createTicker> | null>(null);
  // Sound is on by default; it can only actually play once the browser has seen a user gesture.
  const [sound, setSound] = useState(true);
  const [unlocked, setUnlocked] = useState(false);
  const [visible, setVisible] = useState(false);

  const target = Math.floor(new Date(RELEASE_DATE_ISO).getTime() / 1000);
  const remaining = now === null ? null : Math.max(0, target - now);

  // Only tick while the timer is on screen.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const unlockAudio = useCallback(() => {
    ticker.current ??= createTicker();
    void ticker.current.unlock().then((ok) => ok && setUnlocked(true));
  }, []);

  // Browsers block audio until the visitor clicks, taps or presses a key (scrolling doesn't count),
  // so the first such gesture anywhere on the page unlocks the ticking.
  useEffect(() => {
    if (unlocked) return;
    const events = ["pointerdown", "pointerup", "touchend", "keydown"] as const;
    const onGesture = (event: Event) => {
      // The sound button handles its own clicks, so a first click on it doesn't also mute.
      if (button.current?.contains(event.target as Node)) return;
      unlockAudio();
    };
    events.forEach((name) => window.addEventListener(name, onGesture, { capture: true, passive: true }));
    return () => events.forEach((name) => window.removeEventListener(name, onGesture, { capture: true }));
  }, [unlocked, unlockAudio]);

  // One tick per second while sound is on and the timer is visible.
  useEffect(() => {
    if (!sound || !unlocked || !visible || remaining === null || remaining === 0) return;
    ticker.current?.tick(remaining % 2 === 0);
  }, [remaining, sound, unlocked, visible]);

  useEffect(
    () => () => {
      ticker.current?.close();
      ticker.current = null;
    },
    [],
  );

  const onSoundClick = () => {
    if (!unlocked) {
      setSound(true);
      unlockAudio();
      return;
    }
    setSound((value) => !value);
  };
  const playing = sound && unlocked;

  if (remaining === 0) {
    return (
      <p className={cn("font-display text-[clamp(2.4rem,6vw,4.5rem)] font-black uppercase", className)}>
        <TitleText>Doomsday is here</TitleText>
      </p>
    );
  }

  const units =
    remaining === null
      ? [
          { label: "days", value: "--" },
          { label: "hours", value: "--" },
          { label: "minutes", value: "--" },
          { label: "seconds", value: "--" },
        ]
      : [
          { label: "days", value: pad(Math.floor(remaining / 86_400)) },
          { label: "hours", value: pad(Math.floor((remaining % 86_400) / 3_600)) },
          { label: "minutes", value: pad(Math.floor((remaining % 3_600) / 60)) },
          { label: "seconds", value: pad(remaining % 60) },
        ];
  const seconds = remaining === null ? 0 : remaining % 60;
  // Fuse: full at the top of each minute, burning down one sixtieth per second.
  const fuse = remaining === null ? 1 : (seconds + 1) / 60;

  return (
    <div ref={root} className={className}>
      <div
        role="timer"
        aria-label={
          remaining === null
            ? `In cinemas ${RELEASE_LABEL}`
            : `${units[0].value} days, ${units[1].value} hours and ${units[2].value} minutes until Avengers: Doomsday opens on ${RELEASE_LABEL}`
        }
        className="mx-auto inline-flex flex-col items-stretch"
      >
        <div aria-hidden className="flex items-start justify-center">
          {units.map((unit, i) => (
            <div key={unit.label} className="flex items-start">
              {i > 0 && (
                <span className="font-display text-[clamp(3rem,13vw,8.5rem)] font-black leading-none">
                  <Colon lit={remaining === null || remaining % 2 === 0} />
                </span>
              )}
              <div className="relative flex flex-col items-center pb-7 sm:pb-9">
                <span className="flex font-display text-[clamp(3rem,13vw,8.5rem)] font-black leading-none">
                  {unit.value.split("").map((char, j) => (
                    <Digit key={j} char={char} reduced={reduced} />
                  ))}
                </span>
                {/* Out of flow, so a long label never widens its column and the digits stay evenly spaced */}
                <span className="absolute bottom-0 left-1/2 -translate-x-1/2 whitespace-nowrap text-xs text-gunmetal sm:text-base">
                  {unit.label}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* The fuse: burns down across each minute */}
        <span aria-hidden className="relative mt-4 block h-0.75 overflow-hidden bg-mist/10">
          <span
            className="absolute inset-y-0 left-0 bg-linear-to-r from-jade to-jade-bright shadow-[0_0_10px_rgba(46,229,157,0.8)]"
            style={{
              width: `${fuse * 100}%`,
              transition: reduced || seconds === 59 ? "none" : "width 1s linear",
            }}
          />
        </span>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
        <p className="text-lg text-mist/85">In cinemas {RELEASE_LABEL}.</p>
        <button
          type="button"
          ref={button}
          onClick={onSoundClick}
          aria-pressed={playing}
          className="inline-flex items-center gap-2 text-sm font-semibold text-jade-bright transition-colors hover:text-mist"
        >
          {playing ? (
            <Volume2 size={16} strokeWidth={2} absoluteStrokeWidth aria-hidden />
          ) : (
            <VolumeX size={16} strokeWidth={2} absoluteStrokeWidth aria-hidden />
          )}
          {playing ? "Sound on" : sound ? "Tap for sound" : "Sound off"}
        </button>
      </div>
    </div>
  );
}
