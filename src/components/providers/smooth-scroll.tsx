"use client";

import "lenis/dist/lenis.css";
import Lenis from "lenis";
import { MotionConfig } from "framer-motion";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

type ScrollTarget = string | HTMLElement | number;

type SmoothScrollApi = {
  /** Scroll to a "#id" selector, element or pixel offset. "#top" always means the very top. */
  scrollTo: (target: ScrollTarget, options?: { offset?: number; immediate?: boolean }) => void;
  /** Freeze page scrolling (e.g. while the mobile menu is open). */
  lock: () => void;
  unlock: () => void;
};

const SmoothScrollContext = createContext<SmoothScrollApi | null>(null);

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const lockedRef = useRef(false);

  useEffect(() => {
    // Late-loading fonts change text metrics; re-measure every trigger once they land.
    document.fonts?.ready.then(() => ScrollTrigger.refresh());

    if (prefersReducedMotion()) return;

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    // Drive Lenis from GSAP's ticker so ScrollTrigger and Lenis share one frame loop.
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const scrollTo = useCallback<SmoothScrollApi["scrollTo"]>((target, options = {}) => {
    const { offset = 0, immediate = false } = options;

    let resolved: HTMLElement | number | null;
    if (typeof target === "string") {
      resolved = target === "#top" ? 0 : document.querySelector<HTMLElement>(target);
    } else {
      resolved = target;
    }
    if (resolved === null) return;

    const lenis = lenisRef.current;
    if (lenis) {
      lenis.scrollTo(resolved, { offset, immediate, force: true, duration: 1.6 });
    } else {
      const top =
        typeof resolved === "number"
          ? resolved
          : resolved.getBoundingClientRect().top + window.scrollY + offset;
      window.scrollTo({ top, behavior: immediate || prefersReducedMotion() ? "auto" : "smooth" });
    }

    if (typeof target === "string" && target.startsWith("#")) {
      const url =
        target === "#top" ? window.location.pathname + window.location.search : target;
      window.history.replaceState(null, "", url);
    }
  }, []);

  const lock = useCallback(() => {
    if (lockedRef.current) return;
    lockedRef.current = true;
    lenisRef.current?.stop();
    document.documentElement.style.overflow = "hidden";
  }, []);

  const unlock = useCallback(() => {
    if (!lockedRef.current) return;
    lockedRef.current = false;
    lenisRef.current?.start();
    document.documentElement.style.overflow = "";
  }, []);

  const api = useMemo(() => ({ scrollTo, lock, unlock }), [scrollTo, lock, unlock]);

  return (
    <SmoothScrollContext.Provider value={api}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </SmoothScrollContext.Provider>
  );
}

export function useSmoothScroll() {
  const ctx = useContext(SmoothScrollContext);
  if (!ctx) throw new Error("useSmoothScroll must be used inside <SmoothScrollProvider>");
  return ctx;
}
