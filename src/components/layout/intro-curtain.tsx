import { Emblem } from "@/components/ui/emblem";
import { TitleText } from "@/components/ui/title-text";

/**
 * Opening title card. Animated entirely in CSS (see globals.css) and
 * `pointer-events: none`, so it can never trap the page if JS is slow.
 */
export function IntroCurtain() {
  return (
    <div
      aria-hidden
      className="intro-curtain pointer-events-none fixed inset-0 z-[100] flex flex-col items-center justify-center gap-6 bg-ink"
    >
      <Emblem className="intro-emblem size-11 text-jade" />
      <p className="intro-word pl-[0.2em] text-2xl tracking-[0.2em] sm:text-3xl">
        <TitleText variant="plate">DOOMSDAY</TitleText>
      </p>
      <span className="intro-rule h-px w-44 bg-linear-to-r from-transparent via-jade to-transparent" />
    </div>
  );
}
