import { cn } from "@/lib/utils";

/** Original site mark: a diamond crest with a mask's eye slits. */
export function Emblem({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden className={cn("shrink-0", className)}>
      <path d="M20 1.5 38.5 20 20 38.5 1.5 20Z" stroke="currentColor" strokeWidth="1.2" />
      <path d="M20 8 32 20 20 32 8 20Z" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1" />
      <path
        d="M13.5 17.5h5M21.5 17.5h5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path d="M20 21v6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}
