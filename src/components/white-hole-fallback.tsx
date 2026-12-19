import styles from "@/components/inner-universe.module.css";

/**
 * Lightweight procedural SVG stand-in for the live 3D white hole.
 *
 * Used for server HTML, hardware without WebGL2, and a lost GPU context.
 * Mirrors the live tilted sweeping disk, lensed halo arch, and blazing ivory
 * core with subtle limb warmth — zero raster images, pauses cleanly under
 * data-motion-paused and prefers-reduced-motion.
 */

interface FilamentCurve {
  d: string;
  strokeWidth: number;
  opacity: number;
  ivory: boolean;
  delay: number;
  left: boolean;
}

function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const R = 11.75;

function buildFilaments(): FilamentCurve[] {
  const rng = mulberry32(0x9a4b1f);
  const curves: FilamentCurve[] = [];

  for (const side of [-1, 1] as const) {
    for (let i = 0; i < 20; i++) {
      const spread = (i / 19 - 0.5) * 2;
      const y0 = spread * R * 0.34 + (rng() - 0.5) * 1.1;
      const x0 = side * (R * 1.05 + Math.abs(spread) * 2.0 + rng() * 1.2);
      const xMid = side * (R * 2.9 + rng() * 9);
      const yMid = y0 * 1.45 + spread * 2.8 + (rng() - 0.5) * 1.8;
      const xEnd = side * (R * 5.0 + rng() * 16);
      const yEnd = y0 * 0.65 + spread * 4.8 + (rng() - 0.5) * 2.0;
      curves.push({
        d: `M ${x0.toFixed(2)} ${y0.toFixed(2)} Q ${xMid.toFixed(2)} ${yMid.toFixed(2)}, ${xEnd.toFixed(2)} ${yEnd.toFixed(2)}`,
        strokeWidth: Number((0.14 + (1 - Math.abs(spread)) * 0.28 + rng() * 0.08).toFixed(3)),
        opacity: Number((0.26 + (1 - Math.abs(spread)) * 0.54 + rng() * 0.14).toFixed(3)),
        ivory: i % 3 === 0,
        delay: Number((rng() * -9).toFixed(2)),
        left: side < 0,
      });
    }
  }
  return curves;
}

const FALLBACK_CURVES = buildFilaments();

export function WhiteHoleFallback({ className }: { className?: string }) {
  return (
    <div className={className} aria-hidden="true" data-white-hole-fallback="true">
      <svg
        viewBox="-160 -55 320 110"
        preserveAspectRatio="xMidYMid meet"
        focusable="false"
        className={styles.fallbackSvg}
      >
        <defs>
          <radialGradient id="wh-fb-body" cx="46%" cy="46%" r="54%">
            <stop offset="0%" stopColor="#FFFDF7" />
            <stop offset="52%" stopColor="#FFF4DC" />
            <stop offset="82%" stopColor="#F5BD6F" />
            <stop offset="100%" stopColor="#A64B16" />
          </radialGradient>
          <radialGradient id="wh-fb-corona" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFE9C2" stopOpacity="0.68" />
            <stop offset="28%" stopColor="#EFA24D" stopOpacity="0.24" />
            <stop offset="68%" stopColor="#7A3A14" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#030405" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="wh-fb-gold" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FFF2D6" />
            <stop offset="46%" stopColor="#F2B46B" />
            <stop offset="100%" stopColor="#7A3A14" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="wh-fb-ivory" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FFFDF7" />
            <stop offset="52%" stopColor="#EBD6B4" />
            <stop offset="100%" stopColor="#8E7B62" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="wh-fb-gold-l" x1="100%" y1="0%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#FFF2D6" />
            <stop offset="46%" stopColor="#F2B46B" />
            <stop offset="100%" stopColor="#7A3A14" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="wh-fb-ivory-l" x1="100%" y1="0%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#FFFDF7" />
            <stop offset="52%" stopColor="#EBD6B4" />
            <stop offset="100%" stopColor="#8E7B62" stopOpacity="0" />
          </linearGradient>
        </defs>

        <g transform="rotate(-14)">
          <circle cx="0" cy="0" r={R * 3.3} fill="url(#wh-fb-corona)" />

          {/* Lensed outer halo arch echoing the 3D Schwarzschild silhouette */}
          <ellipse
            cx="0"
            cy="0"
            rx={R * 1.48}
            ry={R * 1.42}
            fill="none"
            stroke="#F4C17B"
            strokeWidth="0.9"
            opacity="0.45"
          />
          <ellipse
            cx="0"
            cy="0"
            rx={R * 1.24}
            ry={R * 1.22}
            fill="none"
            stroke="#FFF4DC"
            strokeWidth="0.55"
            opacity="0.68"
          />

          <g fill="none" strokeLinecap="round">
            {FALLBACK_CURVES.map((c, idx) => (
              <path
                key={idx}
                d={c.d}
                stroke={`url(#wh-fb-${c.ivory ? "ivory" : "gold"}${c.left ? "-l" : ""})`}
                strokeWidth={c.strokeWidth}
                opacity={c.opacity}
                strokeDasharray="8 11"
                className={styles.fallbackFlow}
                style={{ animationDelay: `${c.delay}s` }}
              />
            ))}
          </g>

          <circle cx="0" cy="0" r={R} fill="url(#wh-fb-body)" />

          {/* Foreground equatorial plasma filament */}
          <path
            d={`M ${(-R * 2.4).toFixed(1)} 1.2 Q 0 3.2, ${(R * 2.4).toFixed(1)} -1.1`}
            fill="none"
            stroke="#FFF9EE"
            strokeWidth="0.7"
            opacity="0.88"
          />
          <path
            d={`M ${(-R * 2.9).toFixed(1)} 2.0 Q 0 4.0, ${(R * 2.8).toFixed(1)} -0.4`}
            fill="none"
            stroke="#D98B3D"
            strokeWidth="0.45"
            opacity="0.58"
          />
        </g>
      </svg>
    </div>
  );
}
