"use client";

import Image from "next/image";
import { Plus } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { Sigil } from "@/components/ui/sigil";
import type { Character } from "@/data/characters";
import { cn } from "@/lib/utils";
import { TitleText } from "@/components/ui/title-text";

type CharacterCardProps = {
  character: Character;
  className?: string;
  sizes: string;
};

/**
 * Hover (mouse) or tap the dossier button (touch / keyboard) to open the card:
 * the portrait scales, the green grade lifts and extra intel slides in.
 */
export function CharacterCard({ character, className, sizes }: CharacterCardProps) {
  const [open, setOpen] = useState(false);
  const card = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const uid = useId();
  const nameId = `${uid}-name`;
  const detailsId = `${uid}-details`;

  // An open dossier closes on Esc (focus returns to its button) or a tap anywhere outside it.
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      if (card.current?.contains(document.activeElement)) toggle.current?.focus();
    };
    const onPointer = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" && !card.current?.contains(event.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  return (
    <article
      ref={card}
      data-open={open}
      aria-labelledby={nameId}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setOpen(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") setOpen(false);
      }}
      className={cn(
        "group relative isolate flex flex-col justify-end overflow-hidden bg-forest outline outline-1 -outline-offset-1 outline-white/10",
        className,
      )}
    >
      {/* Portrait */}
      <div className="absolute inset-0 -z-10">
        {character.image ? (
          <Image
            src={character.image}
            alt={character.imageAlt ?? ""}
            fill
            placeholder="blur"
            sizes={sizes}
            className="object-cover"
            style={{ objectPosition: character.imagePosition }}
          />
        ) : (
          <div aria-hidden>
            <Sigil kind={character.sigil ?? "mystic"} />
          </div>
        )}
      </div>

      {/* Grade (lifts when the dossier opens), legibility, open-state edge */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-moss/45 mix-blend-color transition-opacity duration-700 group-data-[open=true]:opacity-0"
      />
      <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-ink via-ink/60 to-ink/0" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 border border-transparent transition-[border-color,box-shadow] duration-700 group-data-[open=true]:border-jade/45 group-data-[open=true]:shadow-[inset_0_0_70px_-12px_rgba(0,168,107,0.4)]"
      />

      {/* Copy */}
      <div className="relative p-5 sm:p-7">
        <h3
          id={nameId}
          className="font-display text-[clamp(1.6rem,2.6vw,2.5rem)] font-bold uppercase leading-none tracking-wide"
        >
          <TitleText>{character.name}</TitleText>
        </h3>
        <p className="mt-2 text-sm font-medium text-jade-bright/80">{character.epithet}</p>
        <p className="mt-3 max-w-md text-[0.95rem] leading-relaxed text-mist/80">
          {character.description}
        </p>

        <div
          id={detailsId}
          className="grid grid-rows-[0fr] opacity-0 transition-[grid-template-rows,opacity] duration-700 ease-cinematic group-data-[open=true]:grid-rows-[1fr] group-data-[open=true]:opacity-100"
        >
          <div className="overflow-hidden">
            <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-mist/10 pt-4">
              {character.dossier.map((entry) => (
                <div key={entry.label}>
                  <dt className="text-xs text-gunmetal">{entry.label}</dt>
                  <dd className="mt-0.5 text-sm font-medium text-mist">{entry.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <button
          ref={toggle}
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls={detailsId}
          className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-jade-bright transition-colors hover:text-mist"
        >
          <Plus
            size={14}
            strokeWidth={2}
            absoluteStrokeWidth
            aria-hidden
            className="transition-transform duration-500 ease-cinematic group-data-[open=true]:rotate-45"
          />
          {open ? "Close dossier" : "Open dossier"}
          <span className="sr-only">for {character.name}</span>
        </button>
      </div>
    </article>
  );
}
