"use client";

import type { ComponentProps } from "react";
import { useSmoothScroll } from "@/components/providers/smooth-scroll";
import { isPlainLeftClick } from "@/lib/utils";

type ScrollLinkProps = Omit<ComponentProps<"a">, "href"> & {
  href: `#${string}`;
  /** Runs right before scrolling (e.g. to close a menu). */
  onNavigate?: () => void;
};

/** In-page anchor that glides with Lenis but still works as a plain link without JS. */
export function ScrollLink({ href, onClick, onNavigate, ...rest }: ScrollLinkProps) {
  const { scrollTo } = useSmoothScroll();

  return (
    <a
      href={href}
      {...rest}
      onClick={(event) => {
        onClick?.(event);
        if (!isPlainLeftClick(event)) return;
        event.preventDefault();
        onNavigate?.();
        scrollTo(href);
      }}
    />
  );
}
