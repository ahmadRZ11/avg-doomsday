import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type TitleVariant = "steel" | "plate";

/** Paint layers per variant, back to front. The face (`f`) is always last. */
const LAYERS: Record<TitleVariant, readonly string[]> = {
  steel: ["x", "r", "h"],
  plate: ["x", "s", "r"],
};

type TitleTextProps = {
  /** Plain text. It is rendered once per layer, so keep ids and interactive content out of it. */
  children: ReactNode;
  variant?: TitleVariant;
  /** Green halo. Only outside overflow-hidden masks, which would clip it into a visible box. */
  glow?: boolean;
  /** Thinner edges for small text (roughly under 24px), so letter counters stay open. */
  compact?: boolean;
  className?: string;
};

/**
 * Cast-metal title text after the Avengers: Doomsday logo: a dark extrusion, a chamfered rim lit
 * from the top-left, a bevel highlight and a textured face, stacked in one grid cell. Styles live
 * in globals.css (`.tt`). Screen readers get the face layer only.
 */
export function TitleText({
  children,
  variant = "steel",
  glow = false,
  compact = false,
  className,
}: TitleTextProps) {
  return (
    <span className={cn("tt", `tt-${variant}`, glow && "tt-glow", compact && "tt-compact", className)}>
      {LAYERS[variant].map((layer) => (
        <span key={layer} aria-hidden className={`tt-${layer}`}>
          {children}
        </span>
      ))}
      <span className="tt-f">{children}</span>
    </span>
  );
}
