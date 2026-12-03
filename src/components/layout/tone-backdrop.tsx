"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

const TONES = {
  black: { color: "#050706", glow: 0.25 },
  green: { color: "#071a13", glow: 1 },
} as const;

/**
 * Fixed page backdrop that shifts between deep black and forest green as each
 * `[data-tone]` section takes over the viewport. Render it after <main> so its
 * triggers are measured after any pinned sections add their spacing.
 */
export function ToneBackdrop() {
  const baseRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    gsap.utils.toArray<HTMLElement>("[data-tone]").forEach((section) => {
      const tone = section.dataset.tone === "green" ? TONES.green : TONES.black;
      ScrollTrigger.create({
        trigger: section,
        start: "top 60%",
        end: "bottom 60%",
        refreshPriority: -1,
        onToggle: (self) => {
          if (!self.isActive) return;
          gsap.to(baseRef.current, {
            backgroundColor: tone.color,
            duration: reduce ? 0 : 1.4,
            ease: "power2.out",
            overwrite: true,
          });
          gsap.to(glowRef.current, {
            opacity: tone.glow,
            duration: reduce ? 0 : 1.6,
            ease: "power2.out",
            overwrite: true,
          });
        },
      });
    });
  });

  return (
    <div ref={baseRef} aria-hidden className="pointer-events-none fixed inset-0 -z-10 bg-ink">
      <div
        ref={glowRef}
        className="absolute inset-0 bg-[radial-gradient(70%_55%_at_50%_45%,rgba(0,168,107,0.11),transparent_70%)] opacity-25"
      />
    </div>
  );
}
