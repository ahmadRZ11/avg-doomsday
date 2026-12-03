export type SectionLink = { id: string; label: string };

export const NAV_ITEMS: SectionLink[] = [
  { id: "story", label: "The Threat" },
  { id: "characters", label: "The Players" },
  { id: "visions", label: "Visions" },
  { id: "multiverse", label: "Multiverse" },
];

export const FINALE_LINK: SectionLink = { id: "doomsday", label: "Doomsday" };

/** Release date, written as on the teaser poster (12.18.26), local time. */
export const RELEASE_DATE_ISO = "2026-12-18T00:00:00";
export const RELEASE_LABEL = "12.18.26";
