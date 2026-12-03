"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { SoundToggle } from "@/components/ui/sound-toggle";
import { TitleText } from "@/components/ui/title-text";
import { sound } from "@/lib/sound";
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
 * It ticks audibly while on screen once the visitor has interacted (see lib/sound); the toggle here and
 * in the header mute it.
 */
export function Countdown({ className }: { className?: string }) {
  const now = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const reduced = useReducedMotion() ?? false;
  const root = useRef<HTMLDivElement>(null);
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

  // One tick per second while the timer is on screen (the sound store checks on/off and unlock).
  useEffect(() => {
    if (!visible || remaining === null || remaining === 0) return;
    sound.tick(remaining % 2 === 0);
  }, [remaining, visible]);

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
        <SoundToggle />
      </div>
    </div>
  );
}
