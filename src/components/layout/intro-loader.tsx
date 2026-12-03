"use client";

import { useEffect, useRef } from "react";
import { TitleText } from "@/components/ui/title-text";
import { intro } from "@/lib/intro";

const LETTERS = "AVENGERS".split("");

/** The CSS safety net lifts the loader on its own at this point (see `.intro-loader` in globals.css). */
const FALLBACK_LIFT_MS = 6000;
/** The logo finishes assembling at about this point, so the loader never lifts mid-animation. */
const MIN_SHOW_MS = 1700;
/** Never hold the page longer than this, even if an asset is slow. */
const MAX_WAIT_MS = 4500;

/** What the percentage measures, and how much each part counts. */
const WEIGHTS = { page: 0.25, fonts: 0.35, hero: 0.4 } as const;
type Step = keyof typeof WEIGHTS;

/**
 * Startup loader: the film's title lockup assembles letter by letter while a meter tracks the real
 * load (page and scripts, web fonts, the hero image). It lifts when they're in, then the hero plays.
 *
 * The lockup animates in CSS, so it keeps moving while scripts run and paints straight away. It
 * never takes pointer events, and without JavaScript it lifts on its own after FALLBACK_LIFT_MS.
 */
export function IntroLoader() {
  const root = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Reduced motion hides the loader in CSS; a late hydration means the CSS fallback already lifted it.
    if (reduce || performance.now() > FALLBACK_LIFT_MS - 400) {
      el.dataset.state = "done";
      intro.finish();
      return;
    }
    el.dataset.state = "loading";

    const reached = new Set<Step>(["page"]);
    const mark = (step: Step) => reached.add(step);

    if (document.fonts) void document.fonts.ready.then(() => mark("fonts"));
    else mark("fonts");

    const hero = document.querySelector<HTMLImageElement>("[data-hero-bg] img");
    if (!hero || (hero.complete && hero.naturalWidth > 0)) mark("hero");
    else {
      hero.addEventListener("load", () => mark("hero"), { once: true });
      hero.addEventListener("error", () => mark("hero"), { once: true });
    }

    let shown = 0;
    let raf = 0;
    const tick = () => {
      const now = performance.now();
      const goal = now > MAX_WAIT_MS ? 1 : [...reached].reduce((sum, step) => sum + WEIGHTS[step], 0);
      // Ease the readout towards what has actually loaded; it never runs ahead of it.
      shown += (goal - shown) * 0.09;
      if (goal - shown < 0.003) shown = goal;
      if (bar.current) bar.current.style.transform = `scaleX(${shown})`;
      if (label.current) label.current.textContent = `${Math.round(shown * 100)}%`;

      if (shown >= 1 && now >= MIN_SHOW_MS) {
        el.dataset.state = "leaving";
        intro.finish();
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div
      ref={root}
      aria-hidden
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget && root.current?.dataset.state === "leaving") {
          root.current.dataset.state = "done";
        }
      }}
      className="intro-loader pointer-events-none fixed inset-0 z-100 flex flex-col items-center justify-center bg-ink px-6"
    >
      <div className="intro-lockup font-display uppercase">
        <span className="inline-flex flex-col items-stretch">
          <span className="relative flex justify-center text-[clamp(3.1rem,15vw,7.25rem)] font-black leading-[0.9]">
            {LETTERS.map((char, i) => (
              <span key={i} className="intro-letter" style={{ "--i": i } as React.CSSProperties}>
                <TitleText glow>{char}</TitleText>
              </span>
            ))}
          </span>
          <span className="ml-[11%] mt-[0.18em] flex flex-col items-stretch gap-[0.16em] text-[clamp(1.05rem,5.3vw,2.5rem)] leading-none">
            <span className="intro-bar title-bar" />
            <span className="intro-plate text-center tracking-[0.06em]">
              <TitleText variant="plate" glow>
                DOOMSDAY
              </TitleText>
            </span>
            <span className="intro-bar title-bar" />
          </span>
        </span>
      </div>

      <div className="intro-meter mt-14 flex w-[min(16rem,62vw)] flex-col gap-2.5">
        <span className="relative block h-px overflow-hidden bg-mist/10">
          <span
            ref={bar}
            className="absolute inset-0 origin-left scale-x-0 bg-linear-to-r from-jade/50 to-jade-bright shadow-[0_0_10px_rgba(46,229,157,0.8)]"
          />
        </span>
        <span className="flex justify-between text-xs font-medium text-gunmetal">
          <span>Loading</span>
          <span ref={label} className="tabular-nums text-mist/80">
            0%
          </span>
        </span>
      </div>
    </div>
  );
}
