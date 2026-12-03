"use client";

import Image, { type StaticImageData } from "next/image";
import { useRef } from "react";
import doomAscending from "@/assets/images/doom-ascending.jpg";
import doomLegion from "@/assets/images/doom-legion.jpg";
import doomUnmasked from "@/assets/images/doom-unmasked.jpg";
import doomVsIron from "@/assets/images/doom-vs-iron.jpg";
import hulkFury from "@/assets/images/hulk-fury.jpg";
import maskProfileGreen from "@/assets/images/mask-profile-green.jpg";
import stormSorcery from "@/assets/images/storm-sorcery.jpg";
import teaserPoster from "@/assets/images/teaser-poster.jpg";
import throneIllustration from "@/assets/images/throne-illustration.jpg";
import twoFaces from "@/assets/images/two-faces.jpg";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";
import { TitleText } from "@/components/ui/title-text";

type Frame = { src: StaticImageData; title: string; alt: string; position?: string };

const ROW_A: Frame[] = [
  {
    src: throneIllustration,
    title: "The Throne",
    alt: "Illustration of Doctor Doom seated on a throne before a glowing green circle",
  },
  {
    src: doomAscending,
    title: "Ascension",
    alt: "Doctor Doom rising through storm clouds, rings of green energy around his arms",
  },
  {
    src: teaserPoster,
    title: "The Gaze",
    alt: "Teaser poster: half of a steel mask with one green eye, dated 12.18.26",
  },
  {
    src: stormSorcery,
    title: "Storm Sorcery",
    alt: "Doctor Doom conjuring green lightning in his palm beneath a storm",
  },
  {
    src: doomUnmasked,
    title: "Behind the Mask",
    alt: "Painted portrait of a scarred Victor Von Doom lowering his mask, eyes glowing green",
  },
];

const ROW_B: Frame[] = [
  {
    src: doomLegion,
    title: "The Legion",
    alt: "Doctor Doom advancing through green haze with armored soldiers behind him",
  },
  {
    src: hulkFury,
    title: "Fury Unleashed",
    alt: "The Hulk emerging from billowing green smoke, fists clenched",
  },
  {
    src: maskProfileGreen,
    title: "The Mask",
    alt: "Side profile of the riveted steel mask against a vivid green backdrop",
  },
  {
    src: doomVsIron,
    title: "Steel Against Steel",
    alt: "Doctor Doom and Iron Man face to face as sparks fly between them",
  },
  {
    src: twoFaces,
    title: "Two Faces",
    alt: "Split portrait: the steel mask on one side, the man beneath it on the other",
  },
];

function VisionFrame({ frame }: { frame: Frame }) {
  return (
    <figure
      className="relative h-[46vw] shrink-0 overflow-hidden bg-forest outline outline-1 -outline-offset-1 outline-white/10 sm:h-[30vw] lg:h-[21vw] motion-reduce:h-56"
      style={{ aspectRatio: `${frame.src.width} / ${frame.src.height}` }}
    >
      <Image
        src={frame.src}
        alt={frame.alt}
        fill
        placeholder="blur"
        sizes="(min-width: 1024px) 40vw, (min-width: 640px) 55vw, 85vw"
        className="object-cover"
        style={{ objectPosition: frame.position }}
      />
      <div aria-hidden className="absolute inset-0 bg-linear-to-t from-ink/85 via-transparent to-transparent" />
      <figcaption className="absolute inset-x-0 bottom-0 p-4 text-sm font-medium text-mist sm:p-5 sm:text-base">
        {frame.title}
      </figcaption>
    </figure>
  );
}

function Row({ frames, id }: { frames: Frame[]; id: "a" | "b" }) {
  return (
    <div
      data-row={id}
      className={cn(
        "flex w-max gap-4 will-change-transform sm:gap-6",
        "motion-reduce:w-full motion-reduce:flex-wrap motion-reduce:justify-center",
      )}
    >
      {frames.map((frame) => (
        <VisionFrame key={frame.title} frame={frame} />
      ))}
    </div>
  );
}

/** Two filmstrips that drift in opposite directions as the page scrolls. */
export function Visions() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const q = gsap.utils.selector(root);
        const trigger = q("[data-rows]")[0];
        const scrub = { trigger, start: "top bottom", end: "bottom top", scrub: 0.6 };
        gsap.fromTo(q("[data-row='a']"), { xPercent: 0 }, { xPercent: -28, ease: "none", scrollTrigger: { ...scrub } });
        gsap.fromTo(q("[data-row='b']"), { xPercent: -28 }, { xPercent: 0, ease: "none", scrollTrigger: { ...scrub } });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="visions"
      data-tone="green"
      aria-labelledby="visions-title"
      className="relative overflow-hidden py-28 sm:py-36"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 sm:px-6 lg:flex-row lg:items-end lg:justify-between lg:px-10">
        <div>
          <h2
            id="visions-title"
            className="font-display text-[clamp(2.3rem,4.8vw,4.4rem)] font-bold uppercase leading-[1.1]"
          >
            <TitleText>Visions of</TitleText> <TitleText>the end</TitleText>
          </h2>
        </div>
        <p className="max-w-sm text-lg leading-snug text-mist/85">
          Ten worlds that may not make it to December, from the throne room to the last stand.
        </p>
      </div>

      <div data-rows className="mt-16 space-y-4 sm:mt-20 sm:space-y-6">
        <Row id="a" frames={ROW_A} />
        <Row id="b" frames={ROW_B} />
      </div>

      <p className="mx-auto mt-10 max-w-7xl px-5 text-xs leading-relaxed text-gunmetal/80 sm:px-6 lg:px-10">
        Imagery: fan art and promotional stills collected for this fan project. All rights belong to
        their respective creators.
      </p>
    </section>
  );
}
