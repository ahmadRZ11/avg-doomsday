"use client";

import { Volume2, VolumeX } from "lucide-react";
import { sound, useSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

/**
 * The site's mute control (beside the countdown).
 * Before the browser allows audio it reads "Tap for sound"; after that "Sound on" / "Sound off".
 */
export function SoundToggle({ className, compact = false }: { className?: string; compact?: boolean }) {
  const { enabled, playing } = useSound();
  const label = playing ? "Sound on" : enabled ? "Tap for sound" : "Sound off";
  const Icon = playing ? Volume2 : VolumeX;

  return (
    <button
      type="button"
      data-sound-toggle
      onClick={sound.toggle}
      aria-pressed={playing}
      aria-label={compact ? label : undefined}
      title={compact ? label : undefined}
      className={cn(
        "inline-flex items-center gap-2 text-sm font-semibold transition-colors",
        playing ? "text-jade-bright hover:text-mist" : "text-gunmetal hover:text-jade-bright",
        className,
      )}
    >
      <span className="relative grid place-items-center">
        <Icon size={16} strokeWidth={2} absoluteStrokeWidth aria-hidden />
        {/* Until audio is allowed, a slow ring says "this does something" without nagging */}
        {enabled && !playing && (
          <span aria-hidden className="absolute -inset-1.5 animate-ping rounded-full border border-jade/40 [animation-duration:2.4s]" />
        )}
      </span>
      {compact ? null : label}
    </button>
  );
}
