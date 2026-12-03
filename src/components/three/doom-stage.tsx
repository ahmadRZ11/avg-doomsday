"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";
import { ScrollTrigger, useGSAP } from "@/lib/gsap";
import { detectWebGL, stageFrame, stageStatus, stageVisibility, useStageStatus } from "./stage-status";
import { SummoningLoader } from "./summoning-loader";

const DoctorDoomScene = dynamic(() => import("./DoctorDoomScene"), {
  ssr: false,
  loading: () => <SummoningLoader />,
});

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
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (stageStatus.get() === "pending") stageStatus.set(detectWebGL() ? "loading" : "unsupported");
  }, []);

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

  const showScene = status === "loading" || status === "ready";

  return (
    <div ref={layerRef} aria-hidden className="pointer-events-none fixed inset-0 z-[1]">
      {showScene ? <DoctorDoomScene /> : null}
      {status === "pending" ? <SummoningLoader /> : null}
    </div>
  );
}
