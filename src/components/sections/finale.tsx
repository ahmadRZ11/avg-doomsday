"use client";

import Image from "next/image";
import { useRef } from "react";
import doomBeforeEmblem from "@/assets/images/doom-before-emblem.jpg";
import { Fog } from "@/components/ui/atmosphere";
import { CinematicButton } from "@/components/ui/cinematic-button";
import { Particles } from "@/components/ui/particles";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { Countdown } from "./countdown";
import { TitleText } from "@/components/ui/title-text";

const TITLE = "DOOMSDAY".split("");

export function Finale() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const q = gsap.utils.selector(root);
        const title = q("[data-finale-title]")[0];

        gsap.fromTo(
          q("[data-finale-bg]"),
          { yPercent: -8, scale: 1.15 },
          {
            yPercent: 6,
            scale: 1,
            ease: "none",
            scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true },
          },
        );

        gsap.fromTo(
          q("[data-finale-shade]"),
          { opacity: 0 },
          {
            opacity: 0.55,
            ease: "none",
            scrollTrigger: { trigger: root.current, start: "top bottom", end: "center center", scrub: true },
          },
        );

        gsap
          .timeline({ scrollTrigger: { trigger: title, start: "top 82%", once: true } })
          .from(q("[data-finale-char]"), {
            yPercent: 110,
            opacity: 0,
            stagger: 0.06,
            duration: 1.4,
            ease: "expo.out",
          })
          .from(
            q("[data-finale-sub]"),
            { letterSpacing: "1.3em", opacity: 0, duration: 1.8, ease: "expo.out" },
            0.45,
          )
          .fromTo(
            q("[data-finale-sweep]"),
            { xPercent: -100, opacity: 1 },
            { xPercent: 300, opacity: 0, duration: 1.8, ease: "power2.inOut" },
            0.6,
          );
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="doomsday"
      data-tone="green"
      aria-labelledby="finale-title"
      className="relative flex min-h-[100svh] items-center overflow-hidden py-32 sm:py-40"
    >
      {/* Backdrop (z-0, below the 3D stage). Masked so the artwork dissolves into the page
          backdrop instead of ending in a hard edge. */}
      <div className="absolute inset-0 z-0 mask-[linear-gradient(to_bottom,transparent,black_24%,black_76%,transparent)]">
        <div data-finale-bg className="absolute inset-x-0 inset-y-[-10%] will-change-transform">
          <Image
            src={doomBeforeEmblem}
            alt="A cloaked figure bows his head before a towering stained-glass emblem glowing green"
            fill
            placeholder="blur"
            sizes="100vw"
            className="object-cover object-[62%_50%]"
          />
        </div>
        <div aria-hidden className="absolute inset-0 bg-ink/65" />
        {/* Scene 4: the world darkens as he takes centre stage */}
        <div data-finale-shade aria-hidden className="absolute inset-0 bg-ink opacity-0" />
      </div>
      <div
        aria-hidden
        className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_60%_45%_at_50%_50%,rgba(0,168,107,0.2),transparent_70%)]"
      />
      <Fog className="z-0 opacity-70" />
      <Particles className="z-0" density={5} maxCount={100} />

      {/* Foreground grade (z-2, above the 3D figure) so the title and countdown stay legible */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[2] bg-[radial-gradient(ellipse_70%_38%_at_50%_58%,rgba(5,7,6,0.62),transparent_75%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-[45%] bg-linear-to-t from-ink via-ink/80 to-transparent"
      />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-5 text-center sm:px-6">
        {/* Stage for the 3D figure: his head and shoulders rise above the title */}
        <div aria-hidden className="h-[26svh] sm:h-[30svh] lg:h-[34svh]" />

        <h2
          id="finale-title"
          data-finale-title
          className="relative font-display font-black uppercase"
        >
          <span className="sr-only">Doomsday is coming</span>
          <span
            aria-hidden
            className="relative flex justify-center overflow-hidden px-[0.15em] pb-[0.16em] text-[clamp(3rem,13vw,10rem)] leading-[0.95]"
          >
            {TITLE.map((char, i) => (
              <span key={i} data-finale-char className="inline-block">
                <TitleText>{char}</TitleText>
              </span>
            ))}
            <span
              data-finale-sweep
              aria-hidden
              className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-linear-to-r opacity-0 from-transparent via-jade-bright/25 to-transparent mix-blend-screen blur-md"
            />
          </span>
          <span
            aria-hidden
            data-finale-sub
            className="mt-4 block pl-[0.45em] text-[clamp(0.95rem,2.4vw,1.9rem)] tracking-[0.45em]"
          >
            <TitleText variant="plate">IS COMING</TitleText>
          </span>
        </h2>

        <p className="mx-auto mt-8 max-w-md text-balance text-xl leading-snug text-mist/85 sm:text-2xl">
          Every universe has a breaking point. This one has a date.
        </p>

        <Countdown className="mt-16" />

        <div className="mt-14 flex justify-center">
          <CinematicButton href="#top" variant="link">
            Back to the beginning
          </CinematicButton>
        </div>
      </div>
    </section>
  );
}
