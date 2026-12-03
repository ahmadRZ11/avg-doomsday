"use client";

import Image from "next/image";
import { motion, type Variants } from "framer-motion";
import { useRef } from "react";
import doomRuins from "@/assets/images/doom-ruins.jpg";
import { Fog } from "@/components/ui/atmosphere";
import { CinematicButton } from "@/components/ui/cinematic-button";
import { Particles } from "@/components/ui/particles";
import { ScrollLink } from "@/components/ui/scroll-link";
import { TitleText } from "@/components/ui/title-text";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { useIntroDone } from "@/lib/intro";
import { RELEASE_LABEL } from "@/lib/site";
import { EASE } from "@/lib/utils";

const TITLE = "AVENGERS".split("");

/**
 * The startup loader assembles the title lockup, so the hero's own lockup is painted in place from
 * the first frame (it is also the page's LCP element) and the lifting curtain reveals it. The copy
 * below it rises in as the curtain clears. Transform and opacity only.
 */
const stack: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.14, delayChildren: 0.45 } },
};

const rise: Variants = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0, transition: { duration: 1.1, ease: EASE } },
};

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const entered = useIntroDone();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const q = gsap.utils.selector(root);
        gsap
          .timeline({
            scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
          })
          .to(q("[data-hero-bg]"), { scale: 1.16, yPercent: 9, ease: "none" }, 0)
          .to(q("[data-hero-content]"), { yPercent: -16, opacity: 0, ease: "none" }, 0)
          .to(q("[data-hero-shade]"), { opacity: 0.9, ease: "none" }, 0)
          .to(q("[data-hero-fg]"), { opacity: 0, ease: "none", duration: 0.5 }, 0);
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="top"
      data-tone="black"
      aria-labelledby="hero-title"
      className="relative h-[100svh] min-h-[620px] w-full overflow-hidden"
    >
      {/* Backdrop layer (z-0) — paints below the fixed 3D stage (z-1); the copy sits above at z-10 */}
      <div className="absolute inset-0 z-0">
        {/* Background: GSAP owns the outer scroll zoom, Framer the inner entrance push-in */}
        <div data-hero-bg className="absolute inset-0 origin-[50%_30%] will-change-transform">
          <motion.div
            className="absolute inset-0"
            initial={{ scale: 1.2 }}
            animate={entered ? { scale: 1.03 } : undefined}
            transition={{ duration: 10, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* The poster frame: painted at once (preloaded, high priority) and shown while the 3D model loads */}
            <Image
              src={doomRuins}
              alt="Doctor Doom, cloaked in green, stands in a storm of emerald light over a fallen hero amid a ruined city"
              fill
              preload
              fetchPriority="high"
              placeholder="blur"
              sizes="100vw"
              className="object-cover object-[50%_28%]"
            />
          </motion.div>
        </div>

        {/* Colour grade + readability */}
        <div aria-hidden className="absolute inset-0 bg-forest/40 mix-blend-multiply" />
        <div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(ellipse_85%_75%_at_50%_35%,transparent_35%,rgba(5,7,6,0.85)_100%)]"
        />
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-[72%] bg-linear-to-t from-ink via-ink/75 to-transparent" />
        <div aria-hidden className="absolute inset-x-0 top-0 h-44 bg-linear-to-b from-ink/90 to-transparent" />
        {/* Desktop: quieten the painted figure so the 3D one owns the frame */}
        <div aria-hidden className="absolute inset-0 bg-ink/35 lg:bg-transparent lg:bg-linear-to-r lg:from-ink/55 lg:via-ink/35 lg:to-ink/10" />
        <div data-hero-shade aria-hidden className="absolute inset-0 bg-ink opacity-0" />
        <Fog className="opacity-90" />
        <Particles density={5} maxCount={110} />
      </div>

      {/* Foreground grade above the 3D figure: his lower body dissolves into the mist */}
      <div
        data-hero-fg
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-[62%] bg-linear-to-t from-ink via-ink/75 to-transparent lg:h-[30%] lg:via-ink/60"
      />

      {/* Content */}
      <div
        data-hero-content
        className="relative z-10 flex h-full flex-col items-center justify-end px-5 pb-32 text-center sm:pb-36 lg:items-start lg:justify-center lg:px-[7vw] lg:pb-8 lg:pt-24 lg:text-left"
      >
        <motion.div
          variants={stack}
          initial="hidden"
          animate={entered ? "show" : "hidden"}
          className="relative flex w-full max-w-6xl flex-col items-center lg:max-w-[min(56vw,54rem)] lg:items-start"
        >
          {/* Title lockup after the film logo: steel AVENGERS over an emerald DOOMSDAY plate */}
          <h1 id="hero-title" className="font-display uppercase">
            <span className="sr-only">Avengers: Doomsday</span>
            <span aria-hidden className="inline-flex flex-col items-stretch">
              <span className="flex justify-center text-[clamp(3.5rem,21vw,9.5rem)] font-black leading-[0.9] lg:justify-start lg:text-[clamp(5.5rem,11.5vw,12rem)]">
                {TITLE.map((char, i) => (
                  <span key={i} className="inline-block">
                    <TitleText glow>{char}</TitleText>
                  </span>
                ))}
              </span>
              <span className="ml-[11%] mt-[0.18em] flex flex-col items-stretch gap-[0.16em] text-[clamp(1.25rem,7.6vw,3.2rem)] leading-none lg:text-[clamp(1.9rem,3.9vw,4rem)]">
                <span className="title-bar" />
                <span className="text-center tracking-[0.06em]">
                  <TitleText variant="plate" glow>
                    DOOMSDAY
                  </TitleText>
                </span>
                <span className="title-bar" />
              </span>
            </span>
          </h1>

          <motion.p
            variants={rise}
            className="hero-rise mt-7 max-w-[26rem] text-balance text-lg leading-snug text-mist/85 sm:text-xl"
          >
            Victor von Doom intends to save the multiverse. On his terms.
          </motion.p>

          <motion.div
            variants={rise}
            className="hero-rise mt-9 flex flex-col items-center gap-5 sm:flex-row sm:gap-8"
          >
            <CinematicButton href="#reveal">See him up close</CinematicButton>
            <CinematicButton href="#doomsday" variant="link">
              In cinemas {RELEASE_LABEL}
            </CinematicButton>
          </motion.div>
        </motion.div>
      </div>

      {/* Scroll cue */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={entered ? { opacity: 1 } : undefined}
        transition={{ delay: 1.7, duration: 1, ease: EASE }}
        className="hero-rise absolute inset-x-0 bottom-6 z-10 flex justify-center sm:bottom-8"
      >
        <ScrollLink href="#reveal" className="block p-3">
          <span aria-hidden className="relative block h-12 w-px overflow-hidden bg-mist/15">
            <span className="scroll-dot absolute left-0 top-0 h-1/3 w-px bg-jade" />
          </span>
          <span className="sr-only">Scroll to the reveal</span>
        </ScrollLink>
      </motion.div>
    </section>
  );
}
