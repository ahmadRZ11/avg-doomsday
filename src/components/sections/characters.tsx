import { Fog } from "@/components/ui/atmosphere";
import { CHARACTERS } from "@/data/characters";
import { CharacterCard } from "./character-card";
import { TitleText } from "@/components/ui/title-text";

/** Asymmetric bento layout, in the same order as CHARACTERS. */
const LAYOUT = [
  {
    className: "h-[34rem] md:col-span-2 md:h-[34rem] lg:col-span-6 lg:row-span-2 lg:h-auto",
    sizes: "(min-width: 1024px) 50vw, 100vw",
  },
  {
    className: "h-[28rem] md:col-span-2 md:h-[24rem] lg:col-span-6 lg:h-auto",
    sizes: "(min-width: 1024px) 50vw, 100vw",
  },
  { className: "h-[28rem] md:h-[26rem] lg:col-span-3 lg:h-auto", sizes: "(min-width: 768px) 50vw, 100vw" },
  { className: "h-[28rem] md:h-[26rem] lg:col-span-3 lg:h-auto", sizes: "(min-width: 768px) 50vw, 100vw" },
];

export function Characters() {
  return (
    <section
      id="characters"
      data-tone="green"
      aria-labelledby="characters-title"
      className="relative overflow-hidden py-28 sm:py-36 lg:py-44"
    >
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-jade/30 to-transparent"
      />
      <Fog className="opacity-60" />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-6 lg:px-10">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <h2
              id="characters-title"
              className="font-display text-[clamp(2.3rem,4.8vw,4.4rem)] font-bold uppercase leading-[1.1]"
            >
              <TitleText>Heroes, gods,</TitleText> <TitleText>sorcerers</TitleText>{" "}
              <TitleText>and one king</TitleText>
            </h2>
          </div>
          <p className="max-w-md text-lg leading-snug text-mist/85 lg:col-span-5 lg:ml-auto lg:pb-3">
            Open a dossier to see what each side stands to lose when the last universe breaks.
          </p>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-12 lg:grid-rows-[repeat(2,minmax(0,24rem))] lg:gap-5">
          {CHARACTERS.map((character, i) => (
            <CharacterCard
              key={character.id}
              character={character}
              className={LAYOUT[i]?.className}
              sizes={LAYOUT[i]?.sizes ?? "100vw"}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
