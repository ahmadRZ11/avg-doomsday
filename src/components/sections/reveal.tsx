"use client";

import Image from "next/image";
import { useRef } from "react";
import maskProfile from "@/assets/images/mask-profile-green.jpg";
import { isStageUnavailable, useStageStatus } from "@/components/three/stage-status";
import { Fog } from "@/components/ui/atmosphere";
import { Particles } from "@/components/ui/particles";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { TitleText } from "@/components/ui/title-text";

const LINES = ["The man", "behind", "the mask"];

/**
 * Pinned 3D chapter (Scenes II–III). The section is tall and its two layers are CSS-sticky:
 * the backdrop sits below the fixed WebGL stage (z-0) and the copy above it (z-10), so the
 * 3D figure is sandwiched between them while the reader scrolls through.
 */
export function Reveal() {
  const root = useRef<HTMLElement>(null);
  const fallback = isStageUnavailable(useStageStatus());

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const q = gsap.utils.selector(root);
        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: 0.6 },
          })
          // Scene II — he turns to face us.
          .fromTo(q("[data-threat]"), { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: 0.08 }, 0)
          .to(q("[data-threat]"), { autoAlpha: 0, y: -28, duration: 0.08 }, 0.27)
          // Scene III — the reveal copy, staggered line by line.
          .fromTo(
            q("[data-reveal-line]"),
            { yPercent: 115, autoAlpha: 0 },
            { yPercent: 0, autoAlpha: 1, stagger: 0.05, duration: 0.14, ease: "power3.out" },
            0.38,
          )
          .fromTo(q("[data-reveal-copy]"), { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: 0.1 }, 0.56)
          .set({}, {}, 1);
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="reveal"
      data-tone="green"
      aria-labelledby="reveal-title"
      className="relative h-[320svh]"
    >
      {/* Backdrop — below the 3D figure */}
      <div aria-hidden className="sticky top-0 z-0 h-svh overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(55%_60%_at_62%_42%,rgba(0,168,107,0.2),transparent_70%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_90%_80%_at_50%_45%,transparent_40%,rgba(5,7,6,0.9)_100%)]" />
        {/* Melts into the darkened hero above instead of meeting it at a hard edge */}
        <div className="absolute inset-x-0 top-0 h-[35%] bg-linear-to-b from-ink to-transparent" />
        {fallback ? (
          <div className="absolute inset-y-0 right-0 w-full lg:w-[62%]">
            <Image
              src={maskProfile}
              alt=""
              fill
              placeholder="blur"
              sizes="(min-width: 1024px) 62vw, 100vw"
              className="object-cover object-[60%_30%] opacity-80"
            />
            <div className="absolute inset-0 bg-linear-to-r from-ink via-ink/30 to-transparent" />
          </div>
        ) : null}
        <Fog className="opacity-80" />
        <Particles density={2} maxCount={50} />
      </div>

      {/* Copy — above the 3D figure */}
      <div className="sticky top-0 z-10 mt-[-100svh] h-svh overflow-hidden">
        {/* Foreground grade: the figure sinks into darkness and the copy stays legible */}
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-[58%] bg-linear-to-t from-ink via-ink/80 to-transparent lg:h-[42%] lg:via-ink/75" />
        <div aria-hidden className="absolute inset-y-0 left-0 hidden w-[52%] bg-linear-to-r from-ink/85 via-ink/40 to-transparent lg:block" />

        <div
          data-threat
          className="absolute inset-x-0 top-24 px-5 text-center motion-reduce:hidden md:top-auto md:bottom-[11%]"
        >
          <p className="font-display text-[clamp(1.4rem,2.6vw,2.4rem)] font-bold uppercase tracking-[0.08em]">
            <TitleText>He steps out of the storm.</TitleText>
          </p>
        </div>

        <div className="absolute inset-x-0 bottom-[7%] px-5 sm:px-8 lg:inset-x-auto lg:bottom-auto lg:left-[7vw] lg:top-1/2 lg:max-w-xl lg:-translate-y-1/2 lg:px-0">
          <h2
            id="reveal-title"
            className="font-display text-[clamp(2.6rem,6.4vw,5.6rem)] font-black uppercase leading-[1.05]"
          >
            {LINES.map((line) => (
              <span key={line} className="mx-[-0.15em] mb-[-0.14em] block overflow-hidden px-[0.15em] pb-[0.14em]">
                <span data-reveal-line className="block">
                  <TitleText>{line}</TitleText>
                </span>
              </span>
            ))}
          </h2>
          <p
            data-reveal-copy
            className="mt-7 max-w-md text-balance text-lg leading-snug text-mist/85 sm:text-xl"
          >
            Under the iron is a man who has seen how every universe ends, and has decided to
            rewrite the ending himself.
          </p>
        </div>
      </div>
    </section>
  );
}
