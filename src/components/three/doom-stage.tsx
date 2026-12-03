"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { ScrollTrigger, useGSAP } from "@/lib/gsap";
import { intro, useIntroDone } from "@/lib/intro";
import { loadDoomModel, useModelProgress } from "./model-loader";
import { detectWebGL, stageFrame, stageStatus, stageVisibility, useStageStatus } from "./stage-status";
import { SummoningLoader } from "./summoning-loader";

const DoctorDoomScene = dynamic(() => import("./DoctorDoomScene"), { ssr: false, loading: () => null });

/** Sections that feature the figure; the model loads only when one is within a screen of view. */
const FIGURE_SECTIONS = ["top", "reveal", "doomsday"];

/** How long after the loader lifts the 3D may start: the hero copy has risen by then. */
const AFTER_INTRO_MS = 1400;

/** Waits AFTER_INTRO_MS, then for an idle moment (requestIdleCallback; Safari lacks it). */
function afterEntrance(callback: () => void) {
  let idle = 0;
  const timer = setTimeout(() => {
    if (typeof window.requestIdleCallback === "function") {
      idle = window.requestIdleCallback(callback, { timeout: 2500 });
    } else {
      callback();
    }
  }, AFTER_INTRO_MS);
  return () => {
    clearTimeout(timer);
    if (idle) window.cancelIdleCallback(idle);
  };
}

/**
 * Sections the 3D figure appears in. The hero and reveal chapter form one continuous window
 * (the reveal chapter is sticky, so he stays put); in the finale he travels with the section.
 */
const WINDOWS = [
  { from: "top", to: "reveal", attach: false },
  { from: "doomsday", to: "doomsday", attach: true },
] as const;

/**
 * A single fixed WebGL layer shared by the hero, the reveal chapter and the finale.
 *
 * It sits at z-index 1: each of those sections paints its background at z-0 (below the
 * figure) and its copy at z-10 (above it). Every scroll frame the layer is clipped to the
 * visible part of those sections, so it scrolls in and out with them and never paints over
 * any other part of the page. While none of them is on screen, rendering is paused.
 */
export function DoomStage() {
  const status = useStageStatus();
  const introDone = useIntroDone();
  const download = useModelProgress();
  const [armed, setArmed] = useState(false);
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (stageStatus.get() === "pending") stageStatus.set(detectWebGL() ? "loading" : "unsupported");
  }, []);

  // Defer the 3D (three.js chunk, model download, GPU upload) until the startup loader has lifted,
  // the browser is idle and a section featuring him is near, so first paint and the hero entrance
  // never compete with it. Until then the hero shows its painted poster frame.
  useEffect(() => {
    if (status !== "loading" || armed) return;
    let observer: IntersectionObserver | undefined;
    let cancelWait = () => {};
    const watch = () => {
      observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return;
          observer?.disconnect();
          loadDoomModel().catch(() => stageStatus.set("error"));
          setArmed(true);
        },
        { rootMargin: "100% 0px" },
      );
      for (const id of FIGURE_SECTIONS) {
        const el = document.getElementById(id);
        if (el) observer.observe(el);
      }
    };
    const stopWaiting = intro.whenDone(() => {
      cancelWait = afterEntrance(watch);
    });
    return () => {
      stopWaiting();
      cancelWait();
      observer?.disconnect();
    };
  }, [status, armed]);

  useGSAP(() => {
    const layer = layerRef.current;
    if (!layer) return;
    let bounds: { top: number; bottom: number; attach: boolean }[] = [];

    const measure = () => {
      const y = window.scrollY;
      bounds = WINDOWS.flatMap((w) => {
        const from = document.getElementById(w.from);
        const to = document.getElementById(w.to);
        if (!from || !to) return [];
        return [
          {
            top: from.getBoundingClientRect().top + y,
            bottom: to.getBoundingClientRect().bottom + y,
            attach: w.attach,
          },
        ];
      });
    };

    const apply = () => {
      const vh = window.innerHeight;
      const y = window.scrollY;
      let top = vh;
      let bottom = 0;
      let attachY = 0;
      for (const b of bounds) {
        const t = Math.max(0, b.top - y);
        const btm = Math.min(vh, b.bottom - y);
        if (btm > t) {
          top = Math.min(top, t);
          bottom = Math.max(bottom, btm);
          // Offset of the section centre from the viewport centre, in NDC (+ = up).
          if (b.attach) attachY = (vh / 2 - ((b.top + b.bottom) / 2 - y)) * (2 / vh);
        }
      }
      stageFrame.attachY = attachY;
      const visible = bottom > top;
      layer.style.visibility = visible ? "visible" : "hidden";
      layer.style.clipPath = visible ? `inset(${top}px 0px ${vh - bottom}px 0px)` : "none";
      stageVisibility.set(visible);
    };

    measure();
    apply();
    const tracker = ScrollTrigger.create({ start: 0, end: "max", onUpdate: apply });
    const onRefresh = () => {
      measure();
      apply();
    };
    ScrollTrigger.addEventListener("refresh", onRefresh);
    return () => {
      tracker.kill();
      ScrollTrigger.removeEventListener("refresh", onRefresh);
    };
  });

  const showScene = armed && (status === "loading" || status === "ready");
  // Download is 0–90%; the last 10% covers parsing, shader compilation and GPU upload.
  const percent = status === "ready" ? 100 : download * 90;

  return (
    <div ref={layerRef} aria-hidden className="pointer-events-none fixed inset-0 z-[1]">
      {showScene ? <DoctorDoomScene /> : null}
      {/* Shown once the download starts; before that the hero simply shows its poster frame */}
      {introDone && armed && (status === "loading" || status === "ready") ? (
        <SummoningLoader progress={percent} done={status === "ready"} />
      ) : null}
    </div>
  );
}
