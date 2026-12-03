"use client";

import Image from "next/image";
import { useRef } from "react";
import hoodedProfile from "@/assets/images/hooded-profile-streaks.jpg";
import maskFrontal from "@/assets/images/mask-frontal.jpg";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { TitleText } from "@/components/ui/title-text";

const DOSSIER = [
  { label: "Name", value: "Victor von Doom" },
  { label: "Rules", value: "Latveria" },
  { label: "Works in", value: "Science and sorcery" },
  { label: "Threat to", value: "Every reality at once" },
];

export function Story() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const q = gsap.utils.selector(root);
        const scrub = { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true };

        gsap.fromTo(
          q("[data-story-img]"),
          { yPercent: -8, scale: 1.15 },
          { yPercent: 8, scale: 1.02, ease: "none", scrollTrigger: { ...scrub } },
        );
        gsap.fromTo(
          q("[data-story-inset]"),
          { yPercent: 35 },
          { yPercent: -30, ease: "none", scrollTrigger: { ...scrub } },
        );
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="story"
      data-tone="black"
      aria-labelledby="story-title"
      className="relative overflow-hidden py-28 sm:py-36 lg:py-48"
    >
      <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-24 px-5 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-10">
        {/* Imagery */}
        <div className="relative lg:col-span-7">
          <figure className="relative">
            <div
              className="relative aspect-[4/5] overflow-hidden bg-forest outline outline-1 -outline-offset-1 outline-white/10 sm:aspect-[5/4] lg:aspect-[4/5] xl:aspect-[5/6]"
            >
              <div data-story-img className="absolute inset-[-10%] will-change-transform">
                <Image
                  src={hoodedProfile}
                  alt="A hooded figure in a riveted steel mask, half-lit by falling streaks of emerald light"
                  fill
                  placeholder="blur"
                  sizes="(min-width: 1024px) 58vw, 100vw"
                  className="object-cover object-[28%_50%]"
                />
              </div>
              <div aria-hidden className="absolute inset-0 bg-linear-to-t from-ink via-transparent to-ink/30" />
              <div aria-hidden className="absolute inset-0 bg-linear-to-r from-transparent via-transparent to-ink/60" />
            </div>
          </figure>

          <div
            data-story-inset
            className="absolute -bottom-14 right-0 w-[54%] sm:-right-[4%] sm:w-[42%] lg:-right-[12%] lg:w-[46%]"
          >
            <div className="relative aspect-[4/3] overflow-hidden shadow-[0_30px_80px_-20px_rgba(0,0,0,0.95)] outline outline-1 -outline-offset-1 outline-white/10">
              <Image
                src={maskFrontal}
                alt="Close-up of a polished, riveted steel mask framed by a green hood"
                fill
                placeholder="blur"
                sizes="(min-width: 1024px) 26vw, 54vw"
                className="object-cover object-[50%_40%]"
              />
              <div aria-hidden className="absolute inset-0 bg-linear-to-t from-ink/60 to-transparent" />
            </div>
          </div>
        </div>

        {/* Copy */}
        <div className="relative lg:col-span-5 lg:pl-8">
          <h2
            id="story-title"
            className="font-display text-[clamp(2.4rem,4.6vw,4.4rem)] font-bold uppercase leading-[1.1]"
          >
            <TitleText>The end is only</TitleText> <TitleText>the beginning</TitleText>
          </h2>

          <p className="mt-9 max-w-md text-lg leading-snug text-mist/85 sm:text-xl">
            He has watched this war end in every reality, and every time someone else was left in
            charge. He has stopped waiting to be asked.
          </p>

          <dl className="mt-12 divide-y divide-mist/10 border-y border-mist/10">
            {DOSSIER.map((row) => (
              <div key={row.label} className="flex items-baseline justify-between gap-6 py-3.5">
                <dt className="text-sm text-gunmetal">{row.label}</dt>
                <dd className="text-right text-base font-medium text-mist">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
