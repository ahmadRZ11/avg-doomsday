"use client";

import Image from "next/image";
import { useRef } from "react";
import stainedGlassSilhouette from "@/assets/images/stained-glass-silhouette.jpg";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { TitleText } from "@/components/ui/title-text";

/**
 * Pinned cinematic transition: a narrow window into the stained-glass chamber
 * opens to full frame as the user scrolls. Without motion it renders fully open.
 */
export function Interlude() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        { motionOk: MOTION_OK, desktop: "(min-width: 768px)" },
        (context) => {
          const { motionOk, desktop } = context.conditions as { motionOk: boolean; desktop: boolean };
          if (!motionOk) return;
          const q = gsap.utils.selector(root);

          gsap
            .timeline({
              defaults: { ease: "none" },
              scrollTrigger: {
                trigger: root.current,
                start: "top top",
                end: "+=130%",
                pin: true,
                scrub: 0.8,
                anticipatePin: 1,
              },
            })
            .fromTo(
              q("[data-window]"),
              // Open over the lit hood and raised gauntlet, the brightest part of the frame.
              { clipPath: desktop ? "inset(6% 20% 38% 52%)" : "inset(10% 8% 52% 8%)" },
              { clipPath: "inset(0% 0% 0% 0%)" },
              0,
            )
            .fromTo(q("[data-window-img]"), { scale: 1.35 }, { scale: 1 }, 0)
            .fromTo(q("[data-line-a]"), { xPercent: 0, opacity: 1 }, { xPercent: -30, opacity: 0 }, 0.1)
            .fromTo(q("[data-line-b]"), { xPercent: 0, opacity: 1 }, { xPercent: 30, opacity: 0 }, 0.1)
            .fromTo(q("[data-line-c]"), { opacity: 0, y: 40 }, { opacity: 1, y: 0 }, 0.6)
            .to({}, { duration: 0.3 });
        },
      );
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      data-tone="black"
      aria-label="Interlude"
      className="relative h-[100svh] min-h-[560px] overflow-hidden bg-ink"
    >
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(40%_40%_at_50%_50%,rgba(0,168,107,0.12),transparent_70%)]"
      />

      <div data-window className="absolute inset-0 overflow-hidden will-change-[clip-path]">
        <div data-window-img className="absolute inset-0 origin-[66%_28%] will-change-transform">
          <Image
            src={stainedGlassSilhouette}
            alt="A cloaked figure raises a gauntlet towards a wall of luminous green stained glass"
            fill
            placeholder="blur"
            sizes="100vw"
            className="object-cover object-[62%_40%]"
          />
        </div>
        <div aria-hidden className="absolute inset-0 bg-linear-to-t from-ink/90 via-ink/10 to-ink/50" />
      </div>

      <p
        data-line-a
        className="absolute left-5 top-[53%] font-display text-[clamp(1.75rem,3.4vw,3.4rem)] font-bold uppercase leading-none md:left-[5%] md:top-[24%] md:max-w-[40%]"
      >
        <TitleText>He has seen</TitleText>
      </p>
      <p
        data-line-b
        className="absolute bottom-[30%] right-5 text-right font-display text-[clamp(1.75rem,3.4vw,3.4rem)] font-bold uppercase leading-none md:bottom-[24%] md:right-[5%] md:max-w-[40%]"
      >
        <TitleText>every ending.</TitleText>
      </p>
      <div data-line-c className="absolute inset-x-0 bottom-[8%] px-5 text-center">
        <p className="font-display text-[clamp(2rem,5vw,4.4rem)] font-black uppercase leading-none">
          <TitleText>He chose this one.</TitleText>
        </p>
      </div>
    </section>
  );
}
