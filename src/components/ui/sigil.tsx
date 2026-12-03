/**
 * Art-directed stand-ins for characters without supplied artwork.
 * Deterministic SVG (no randomness) so server and client markup always match.
 */

const TICKS = Array.from({ length: 72 }, (_, i) => i);
const RUNES = Array.from({ length: 8 }, (_, i) => i);

function MysticSigil() {
  return (
    <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,#0e3d2c_0%,#071a13_45%,#050706_100%)]">
      <svg
        viewBox="0 0 200 200"
        fill="none"
        className="absolute left-1/2 top-[36%] w-[88%] max-w-[22rem] -translate-x-1/2 -translate-y-1/2 text-jade drop-shadow-[0_0_18px_rgba(0,168,107,0.55)]"
      >
        <g className="animate-ring-spin" style={{ transformOrigin: "100px 100px" }}>
          <circle cx="100" cy="100" r="94" stroke="currentColor" strokeOpacity="0.5" />
          {TICKS.map((i) => (
            <line
              key={i}
              x1="100"
              y1="6"
              x2="100"
              y2={i % 6 === 0 ? 16 : 11}
              stroke="currentColor"
              strokeOpacity={i % 6 === 0 ? 0.9 : 0.4}
              transform={`rotate(${i * 5} 100 100)`}
            />
          ))}
          <circle cx="100" cy="100" r="82" stroke="currentColor" strokeOpacity="0.35" strokeDasharray="1 4" />
        </g>
        <g className="animate-ring-spin-reverse" style={{ transformOrigin: "100px 100px" }}>
          <rect x="48" y="48" width="104" height="104" stroke="currentColor" strokeOpacity="0.7" />
          <rect
            x="48"
            y="48"
            width="104"
            height="104"
            stroke="currentColor"
            strokeOpacity="0.7"
            transform="rotate(45 100 100)"
          />
          {RUNES.map((i) => (
            <rect
              key={i}
              x="97"
              y="22"
              width="6"
              height="6"
              stroke="currentColor"
              transform={`rotate(${i * 45 + 22.5} 100 100)`}
            />
          ))}
        </g>
        <circle cx="100" cy="100" r="40" stroke="currentColor" strokeOpacity="0.8" />
        <circle cx="100" cy="100" r="24" stroke="currentColor" strokeOpacity="0.45" strokeDasharray="3 3" />
        <circle cx="100" cy="100" r="5" fill="currentColor" />
      </svg>
    </div>
  );
}

function StormSigil() {
  return (
    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,#1b4a3a_0%,#08140f_52%,#050706_100%)]">
      <div className="absolute inset-0 opacity-25 [background-image:repeating-linear-gradient(105deg,transparent_0_14px,rgba(232,245,238,0.14)_14px_15px)]" />
      <div className="absolute inset-x-0 top-0 h-1/2 bg-[radial-gradient(60%_70%_at_50%_0%,rgba(46,229,157,0.22),transparent_70%)]" />
      <svg
        viewBox="0 0 200 260"
        fill="none"
        preserveAspectRatio="xMidYMin meet"
        className="absolute left-1/2 top-[4%] h-[62%] -translate-x-1/2 animate-flicker text-mist drop-shadow-[0_0_14px_rgba(46,229,157,0.95)]"
      >
        <path
          d="M112 0 92 62l26 4-34 74 20 4-34 92"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinejoin="bevel"
        />
        <path d="m92 62-28 30 8 4-22 34" stroke="currentColor" strokeOpacity="0.6" strokeWidth="1.3" />
        <path d="m118 66 28 38-8 4 22 38" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.1" />
        <path d="m84 140-24 30" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1" />
      </svg>
    </div>
  );
}

export function Sigil({ kind }: { kind: "mystic" | "storm" }) {
  return kind === "mystic" ? <MysticSigil /> : <StormSigil />;
}
