"use client";

import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { useSmoothScroll } from "@/components/providers/smooth-scroll";
import { cn, isPlainLeftClick } from "@/lib/utils";

type CinematicButtonProps = {
  href: `#${string}`;
  children: ReactNode;
  /** `primary`: the chamfered armour plate. `link`: a quiet underlined text link. */
  variant?: "primary" | "link";
  /** Optional icon, only when it says something the label doesn't (e.g. direction). */
  icon?: LucideIcon;
  className?: string;
};

/** In-page call to action that scrolls with the shared smooth-scroll instance. */
export function CinematicButton({
  href,
  children,
  variant = "primary",
  icon: Icon,
  className,
}: CinematicButtonProps) {
  const { scrollTo } = useSmoothScroll();

  return (
    <a
      href={href}
      onClick={(event) => {
        if (!isPlainLeftClick(event)) return;
        event.preventDefault();
        scrollTo(href);
      }}
      className={cn(
        "inline-flex items-center justify-center gap-2.5 whitespace-nowrap text-base font-semibold",
        variant === "primary" &&
          "chamfer bg-linear-to-b from-[#1fc27f] to-jade py-3.5 text-ink transition-[filter,translate] duration-300 hover:brightness-115 active:translate-y-px",
        // Optical alignment: the icon side gets 2px less padding, so the label reads as centred.
        variant === "primary" && (Icon ? "ps-7 pe-6.5" : "px-7"),
        variant === "link" &&
          "text-mist underline decoration-jade/70 decoration-1 underline-offset-[6px] transition-[color,text-decoration-color] duration-300 hover:text-jade-bright hover:decoration-jade-bright",
        className,
      )}
    >
      {children}
      {/* 2px rendered stroke to match the semibold label */}
      {Icon && <Icon aria-hidden size={16} strokeWidth={2} absoluteStrokeWidth />}
    </a>
  );
}
