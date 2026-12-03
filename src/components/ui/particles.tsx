"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

type ParticlesProps = {
  className?: string;
  /** Particles per 100,000 px² of canvas area. */
  density?: number;
  maxCount?: number;
  /** RGB triplet, e.g. "46,229,157". */
  color?: string;
  speed?: number;
};

type Particle = {
  x: number;
  y: number;
  size: number;
  vx: number;
  vy: number;
  phase: number;
  twinkle: number;
  alpha: number;
};

/**
 * Drifting emerald dust. A single pre-rendered glow sprite keeps each frame cheap,
 * the loop pauses when off-screen, and reduced-motion users get one static frame.
 */
export function Particles({
  className,
  density = 4,
  maxCount = 90,
  color = "46,229,157",
  speed = 1,
}: ParticlesProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = 64;
    const sctx = sprite.getContext("2d");
    if (!sctx) return;
    const gradient = sctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, `rgba(${color},1)`);
    gradient.addColorStop(0.22, `rgba(${color},0.55)`);
    gradient.addColorStop(1, `rgba(${color},0)`);
    sctx.fillStyle = gradient;
    sctx.fillRect(0, 0, 64, 64);

    let particles: Particle[] = [];
    let width = 0;
    let height = 0;
    let raf = 0;
    let last = 0;

    const spawn = (anywhere: boolean): Particle => ({
      x: Math.random() * width,
      y: anywhere ? Math.random() * height : height + 12,
      size: 2 + Math.random() ** 2 * 11,
      vx: (Math.random() - 0.5) * 0.15,
      vy: -(0.08 + Math.random() * 0.35) * speed,
      phase: Math.random() * Math.PI * 2,
      twinkle: 0.6 + Math.random() * 1.4,
      alpha: 0.2 + Math.random() * 0.6,
    });

    const draw = (t: number) => {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        const flicker = 0.55 + 0.45 * Math.sin(t * 0.001 * p.twinkle + p.phase);
        ctx.globalAlpha = p.alpha * flicker;
        ctx.drawImage(sprite, p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      }
      ctx.globalAlpha = 1;
    };

    const step = (t: number) => {
      const dt = Math.min(64, t - (last || t)) * 0.06;
      last = t;
      for (const p of particles) {
        p.x += (p.vx + Math.sin(t * 0.0004 + p.phase) * 0.08) * dt;
        p.y += p.vy * dt;
        if (p.y < -20) Object.assign(p, spawn(false));
        if (p.x < -20) p.x = width + 20;
        else if (p.x > width + 20) p.x = -20;
      }
      draw(t);
      raf = requestAnimationFrame(step);
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(maxCount, Math.round(((width * height) / 100_000) * density));
      particles = Array.from({ length: count }, () => spawn(true));
      if (reduce) draw(0);
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    resize();

    const intersection = new IntersectionObserver(
      ([entry]) => {
        if (reduce) return;
        if (entry.isIntersecting && !raf) {
          last = 0;
          raf = requestAnimationFrame(step);
        } else if (!entry.isIntersecting && raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      },
      { rootMargin: "120px" },
    );
    intersection.observe(canvas);

    return () => {
      resizeObserver.disconnect();
      intersection.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [color, density, maxCount, speed]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={cn("pointer-events-none absolute inset-0 h-full w-full", className)}
    />
  );
}
