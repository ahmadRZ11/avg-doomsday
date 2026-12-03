"use client";

import Image from "next/image";
import { useRef } from "react";
import shatteredEmblem from "@/assets/images/shattered-emblem.jpg";
import { Particles } from "@/components/ui/particles";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";
import { TitleText } from "@/components/ui/title-text";

const REALITIES = [
  { id: "Earth-616", status: "Incursion imminent", lost: false },
  { id: "Earth-838", status: "Collapsed", lost: true },
  { id: "Earth-1610", status: "Destabilizing", lost: false },
  { id: "Earth-199999", status: "Under siege", lost: false },
  { id: "Earth-10005", status: "Signal lost", lost: true },
];

/** Curves that converge on the portal at the centre of the section. */
const ENERGY_PATHS = [
  "M-20 120 C 300 160, 520 320, 720 450",
  "M1460 90 C 1180 180, 940 300, 720 450",
  "M-20 760 C 280 700, 520 560, 720 450",
  "M1460 820 C 1160 720, 920 560, 720 450",
  "M360 -20 C 420 180, 600 330, 720 450",
  "M1100 -20 C 1020 200, 860 330, 720 450",
  "M240 920 C 380 700, 580 540, 720 450",
  "M1200 920 C 1060 720, 880 560, 720 450",
];

const RING_TICKS = Array.from({ length: 60 }, (_, i) => i);

function EnergyLines() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      className="pointer-events-none absolute inset-0 h-full w-full"
    >
      {ENERGY_PATHS.map((d, i) => (
        <path
          key={`base-${i}`}
          data-energy-base
          d={d}
          pathLength={1}
          strokeDasharray="1"
          strokeDashoffset="0"
          stroke="rgba(0,168,107,0.18)"
          strokeWidth="1"
        />
      ))}
      <g className="drop-shadow-[0_0_6px_rgba(46,229,157,0.9)]">
        {ENERGY_PATHS.map((d, i) => (
          <path
            key={`pulse-${i}`}
            d={d}
            pathLength={1}
            className="energy-pulse"
            style={{ animationDelay: `${-i * 0.9}s`, animationDuration: `${5 + (i % 3) * 1.5}s` }}
            stroke="#2ee59d"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        ))}
      </g>
    </svg>
  );
}

function Portal() {
  return (
    <div data-portal className="relative mx-auto aspect-square w-[min(82vw,32rem)]">
      <div
        aria-hidden
        className="absolute -inset-[18%] rounded-full bg-[radial-gradient(circle,rgba(0,168,107,0.35)_0%,rgba(0,168,107,0.08)_45%,transparent_70%)]"
      />
      <div data-ring-scroll aria-hidden className="absolute inset-0">
        <svg viewBox="0 0 400 400" fill="none" className="h-full w-full">
          <g className="animate-ring-spin" style={{ transformOrigin: "200px 200px" }}>
            <circle cx="200" cy="200" r="196" stroke="rgba(0,168,107,0.4)" strokeDasharray="2 7" />
            {RING_TICKS.map((i) => (
              <line
                key={i}
                x1="200"
                y1="8"
                x2="200"
                y2={i % 5 === 0 ? 22 : 15}
                stroke={i % 5 === 0 ? "rgba(46,229,157,0.85)" : "rgba(232,245,238,0.25)"}
                transform={`rotate(${i * 6} 200 200)`}
              />
            ))}
          </g>
          <g className="animate-ring-spin-reverse" style={{ transformOrigin: "200px 200px" }}>
            <circle
              cx="200"
              cy="200"
              r="176"
              stroke="rgba(46,229,157,0.6)"
              strokeWidth="1.4"
              strokeDasharray="140 60 20 60"
              strokeLinecap="round"
            />
          </g>
          <g className="animate-ring-spin-slow" style={{ transformOrigin: "200px 200px" }}>
            <circle cx="200" cy="200" r="162" stroke="rgba(232,245,238,0.12)" />
            {[0, 90, 180, 270].map((angle) => (
              <rect
                key={angle}
                x="195"
                y="33"
                width="10"
                height="10"
                fill="#050706"
                stroke="rgba(46,229,157,0.9)"
                transform={`rotate(${angle} 200 200) rotate(45 200 38)`}
              />
            ))}
          </g>
        </svg>
      </div>
      <div className="absolute inset-[16%] overflow-hidden rounded-full border border-jade/40 shadow-[0_0_90px_-10px_rgba(0,168,107,0.65)]">
        <Image
          src={shatteredEmblem}
          alt="An armored gauntlet crushing a stone emblem as emerald energy spills between its fingers"
          fill
          placeholder="blur"
          sizes="(min-width: 1024px) 22rem, 56vw"
          className="origin-[50%_62%] scale-[1.3] object-cover object-[47%_50%]"
        />
        <div
          aria-hidden
          className="absolute inset-0 rounded-full bg-[radial-gradient(circle,transparent_45%,rgba(5,7,6,0.85)_100%)]"
        />
      </div>
    </div>
  );
}

export function Multiverse() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const q = gsap.utils.selector(root);

        gsap.fromTo(
          q("[data-energy-base]"),
          { strokeDashoffset: 1 },
          {
            strokeDashoffset: 0,
            ease: "none",
            stagger: 0.05,
            scrollTrigger: { trigger: root.current, start: "top 85%", end: "center center", scrub: 1 },
          },
        );

        gsap.fromTo(
          q("[data-portal]"),
          { scale: 0.7, opacity: 0.15, rotate: -14 },
          {
            scale: 1,
            opacity: 1,
            rotate: 0,
            ease: "power2.out",
            scrollTrigger: { trigger: q("[data-portal]")[0], start: "top 95%", end: "center 55%", scrub: 1 },
          },
        );

        gsap.to(q("[data-ring-scroll]"), {
          rotate: 140,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true },
        });

        gsap.fromTo(
          q("[data-mv-line='1']"),
          { xPercent: -14, opacity: 0 },
          {
            xPercent: 0,
            opacity: 1,
            ease: "power3.out",
            scrollTrigger: { trigger: q("[data-mv-line='1']")[0], start: "top 92%", end: "top 50%", scrub: 1 },
          },
        );
        gsap.fromTo(
          q("[data-mv-line='2']"),
          { xPercent: 14, opacity: 0 },
          {
            xPercent: 0,
            opacity: 1,
            ease: "power3.out",
            scrollTrigger: { trigger: q("[data-mv-line='2']")[0], start: "top 98%", end: "top 62%", scrub: 1 },
          },
        );

        // Multiversal integrity drains as the reader scrolls past the meter.
        const counter = { value: 100 };
        const numberEl = q("[data-integrity-num]")[0];
        gsap
          .timeline({
            scrollTrigger: { trigger: q("[data-integrity]")[0], start: "top 88%", end: "top 35%", scrub: 1 },
          })
          .fromTo(q("[data-integrity-bar]"), { scaleX: 1 }, { scaleX: 0.03, ease: "none" }, 0)
          .fromTo(
            counter,
            { value: 100 },
            {
              value: 3,
              ease: "none",
              onUpdate: () => {
                if (numberEl) numberEl.textContent = String(Math.round(counter.value));
              },
            },
            0,
          );

        gsap.from(q("[data-reality]"), {
          opacity: 0,
          y: 18,
          stagger: 0.1,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: { trigger: q("[data-realities]")[0], start: "top 88%", once: true },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="multiverse"
      data-tone="black"
      aria-labelledby="multiverse-title"
      className="relative overflow-hidden py-28 sm:py-36 lg:py-44"
    >
      <EnergyLines />
      <Particles density={4} maxCount={80} />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_45%_at_50%_50%,rgba(0,168,107,0.1),transparent_70%)]"
      />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-6 lg:px-10">
        <h2 id="multiverse-title" className="sr-only">
          One multiverse. One final threat.
        </h2>
        <p
          aria-hidden
          data-mv-line="1"
          className="relative z-10 font-display text-[clamp(2.4rem,6.4vw,5.6rem)] font-black uppercase leading-[0.92]"
        >
          <TitleText>One multiverse.</TitleText>
        </p>

        <div className="relative mt-12 grid items-center gap-16 lg:-mt-4 lg:grid-cols-[1fr_auto_1fr] lg:gap-10">
          <div className="order-2 max-w-sm lg:order-1">
            <p className="text-lg leading-snug text-mist/85">
              Each incursion erases a world, and every hero who falls takes a universe with them.
              When the last one breaks, Doom decides what survives.
            </p>
            <div data-integrity className="mt-10">
              <div className="flex items-end justify-between gap-6">
                <span className="eyebrow">Multiverse integrity</span>
                <span className="font-display text-4xl font-bold tabular-nums">
                  <span data-integrity-num className="text-metal">3</span>
                  <span className="text-metal">%</span>
                </span>
              </div>
              <div className="mt-3 h-0.75 w-full bg-mist/10">
                <div
                  data-integrity-bar
                  className="relative h-full origin-left overflow-hidden bg-linear-to-r from-jade to-jade-bright shadow-[0_0_12px_rgba(0,168,107,0.8)]"
                  style={{ transform: "scaleX(0.03)" }}
                >
                  {/* A glint that keeps running along whatever is left of the bar */}
                  <span aria-hidden className="integrity-glint absolute inset-y-0 left-0 w-1/4 bg-linear-to-r from-transparent via-white/70 to-transparent" />
                </div>
              </div>
              <p className="eyebrow mt-3">Critical. Collapse is close.</p>
            </div>
          </div>

          <div className="order-1 lg:order-2">
            <Portal />
          </div>

          <div data-realities className="order-3 w-full max-w-sm lg:ml-auto">
            <p className="eyebrow">Realities being watched</p>
            <ul className="relative mt-4 divide-y divide-mist/10 overflow-hidden border-y border-mist/10">
              {/* A slow scan passes down the watch list */}
              <span
                aria-hidden
                className="reality-scan pointer-events-none absolute inset-x-0 top-0 h-10 bg-linear-to-b from-transparent via-jade/10 to-transparent"
              />
              {REALITIES.map((reality, index) => (
                <li
                  key={reality.id}
                  data-reality
                  className="flex items-center justify-between gap-4 py-3.5"
                >
                  <span className="flex items-center gap-3">
                    <span
                      aria-hidden
                      className={cn(
                        "size-1.5 rounded-full",
                        reality.lost ? "bg-mist/25" : "animate-pulse-dot bg-jade",
                      )}
                    />
                    <span className="text-base font-medium tabular-nums text-mist">
                      {reality.id}
                    </span>
                  </span>
                  <span
                    className={cn(
                      "text-right text-sm",
                      reality.lost ? "signal-flicker text-gunmetal/70" : "text-jade-bright",
                    )}
                    style={reality.lost ? { animationDelay: `${(index % 3) * 1.7}s` } : undefined}
                  >
                    {reality.status}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p
          aria-hidden
          data-mv-line="2"
          className="relative z-10 mt-12 text-right font-display text-[clamp(2.4rem,6.4vw,5.6rem)] font-black uppercase leading-[0.92] lg:-mt-6"
        >
          <TitleText>One final threat.</TitleText>
        </p>
      </div>
    </section>
  );
}
