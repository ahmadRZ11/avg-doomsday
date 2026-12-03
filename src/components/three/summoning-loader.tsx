import { cn } from "@/lib/utils";

/**
 * Small in-place loader where the 3D figure will appear, over the hero's painted poster frame.
 * It never covers the page: the hero copy and buttons stay usable while the model streams in.
 * `progress` is a real percentage (model bytes, then shader compile and GPU upload).
 */
export function SummoningLoader({ progress, done = false }: { progress?: number; done?: boolean }) {
  const pct = progress === undefined ? null : Math.round(progress);
  return (
    <div
      className={cn(
        "absolute left-1/2 top-[30%] flex w-56 -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-4 transition-opacity duration-1000 md:left-[72%] md:top-1/2 lg:left-[74%]",
        done ? "opacity-0" : "opacity-100",
      )}
    >
      <div className="relative grid size-16 place-items-center">
        <span className="absolute inset-0 animate-ring-spin rounded-full border border-jade/15 border-t-jade/80" />
        <span className="absolute inset-2 animate-ring-spin-reverse rounded-full border border-jade/10 border-b-jade-bright/60" />
        <span className="size-1.5 animate-pulse-dot rounded-full bg-jade-bright shadow-[0_0_18px_4px_rgba(46,229,157,0.55)]" />
      </div>
      <p className="font-display text-lg uppercase tracking-[0.12em] text-mist">Summoning Doom</p>
      <div className="relative h-px w-full overflow-hidden bg-mist/10">
        {pct === null ? (
          <span className="summon-sweep absolute inset-y-0 left-0 w-1/3 bg-linear-to-r from-transparent via-jade-bright to-transparent" />
        ) : (
          <span
            className="absolute inset-0 origin-left bg-linear-to-r from-jade/40 to-jade-bright transition-transform duration-500 ease-out"
            style={{ transform: `scaleX(${Math.max(0.04, pct / 100)})` }}
          />
        )}
      </div>
      <p className="flex w-full justify-between text-sm text-gunmetal">
        <span>3D model</span>
        <span className="tabular-nums text-mist/80">{pct === null ? "" : `${pct}%`}</span>
      </p>
    </div>
  );
}
