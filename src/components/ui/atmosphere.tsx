import { cn } from "@/lib/utils";

/** Slow-drifting emerald fog (pure CSS). */
export function Fog({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}>
      <div className="fog fog-a" />
      <div className="fog fog-b" />
    </div>
  );
}

/** Fixed film-grain layer over the whole page. */
export function Grain() {
  return <div aria-hidden className="grain pointer-events-none fixed inset-0 z-[60]" />;
}
