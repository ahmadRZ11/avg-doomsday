import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
  // Avoid re-calculating every trigger when the mobile URL bar shows/hides.
  ScrollTrigger.config({ ignoreMobileResize: true });
}

/** Media query used with gsap.matchMedia() so motion only runs when the user allows it. */
export const MOTION_OK = "(prefers-reduced-motion: no-preference)";

export { gsap, ScrollTrigger, useGSAP };
