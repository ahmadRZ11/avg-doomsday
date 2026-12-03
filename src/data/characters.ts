import type { StaticImageData } from "next/image";
import doomEnergyHand from "@/assets/images/doom-energy-hand.jpg";
import stainedGlassEmblem from "@/assets/images/stained-glass-emblem.jpg";

export type Character = {
  id: string;
  name: string;
  epithet: string;
  description: string;
  dossier: { label: string; value: string }[];
  /**
   * Portrait art. `null` renders an art-directed sigil instead.
   * To add art: drop a file in src/assets/images/, import it above and set it here.
   */
  image: StaticImageData | null;
  imageAlt?: string;
  /** CSS object-position for the portrait crop. */
  imagePosition?: string;
  /** Fallback artwork used while `image` is null. */
  sigil?: "mystic" | "storm";
};

export const CHARACTERS: Character[] = [
  {
    id: "doctor-doom",
    name: "Doctor Doom",
    epithet: "Sovereign of Latveria",
    description:
      "A genius who bent science and sorcery to his will. He does not want to rule the multiverse. He means to save it from itself, on his terms.",
    dossier: [
      { label: "Domain", value: "Latveria" },
      { label: "Arsenal", value: "Armor, mystic arts" },
      { label: "Allegiance", value: "Himself" },
      { label: "Threat", value: "Multiversal" },
    ],
    image: doomEnergyHand,
    imageAlt: "Doctor Doom in hooded green cloak and steel mask, emerald energy erupting from his gauntlet",
    imagePosition: "50% 25%",
  },
  {
    id: "the-avengers",
    name: "The Avengers",
    epithet: "Earth’s Mightiest",
    description:
      "Scattered, outnumbered and running out of time. Every hero who answers the call has to stand together, or watch every world fall apart.",
    dossier: [
      { label: "Status", value: "Reassembling" },
      { label: "Strength", value: "Each other" },
      { label: "Weakness", value: "Time" },
      { label: "Odds", value: "Unknown" },
    ],
    image: stainedGlassEmblem,
    imageAlt: "The Avengers emblem carved in dark stone, backlit by green stained glass",
    imagePosition: "50% 50%",
  },
  {
    id: "doctor-strange",
    name: "Doctor Strange",
    epithet: "Sorcerer Supreme",
    description:
      "Guardian of the boundaries between realities. Few understand the cost of a fractured multiverse better.",
    dossier: [
      { label: "Domain", value: "The Sanctum" },
      { label: "Arsenal", value: "Mystic arts" },
    ],
    image: null,
    sigil: "mystic",
  },
  {
    id: "thor",
    name: "Thor",
    epithet: "God of Thunder",
    description:
      "An immortal who has outlived kings, now facing a mortal who would make himself a god.",
    dossier: [
      { label: "Domain", value: "Asgard" },
      { label: "Arsenal", value: "Storm & lightning" },
    ],
    image: null,
    sigil: "storm",
  },
];
