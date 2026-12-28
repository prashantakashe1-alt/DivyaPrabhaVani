"use client";

import { useId } from "react";
import { getKavachRingConfig } from "@/lib/seo/kavach-ring-config";

/**
 * Luminous Golden 360° Circular Kavach-Mandala Shield Overlay (16:9 SVG).
 * Wide slim golden halo ring (`innerR = 288`, `outerR = 328`) with larger,
 * upright, 100% spelling-accurate Sanskrit mantras wrapping around the entire ring.
 */
export function KavachMandalaOverlay({ slug }: { slug: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const cfg = getKavachRingConfig(slug);
  if (!cfg) return null;

  const cx = cfg.cx ?? 600;
  const cy = 338;
  const outerR = 302;
  const innerR = 266;
  const midR = (outerR + innerR) / 2; // 284

  // Delicate scalloped lotus petals along the outer perimeter (100% inside 675px height!)
  const petals: string[] = [];
  const step = (Math.PI * 2) / cfg.petalCount;
  for (let i = 0; i < cfg.petalCount; i++) {
    const a0 = i * step - Math.PI / 2;
    const aMid = a0 + step / 2;
    const a1 = a0 + step;
    const x0 = cx + Math.cos(a0) * outerR;
    const y0 = cy + Math.sin(a0) * outerR;
    const xTip = cx + Math.cos(aMid) * (outerR + 14);
    const yTip = cy + Math.sin(aMid) * (outerR + 14);
    const x1 = cx + Math.cos(a1) * outerR;
    const y1 = cy + Math.sin(a1) * outerR;
    const cp1x = cx + Math.cos(a0 + step * 0.25) * (outerR + 10);
    const cp1y = cy + Math.sin(a0 + step * 0.25) * (outerR + 10);
    const cp2x = cx + Math.cos(a0 + step * 0.75) * (outerR + 10);
    const cp2y = cy + Math.sin(a0 + step * 0.75) * (outerR + 10);
    petals.push(
      `M ${x0.toFixed(1)} ${y0.toFixed(1)} Q ${cp1x.toFixed(1)} ${cp1y.toFixed(1)} ${xTip.toFixed(1)} ${yTip.toFixed(1)} Q ${cp2x.toFixed(1)} ${cp2y.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`
    );
  }

  const upperPathId = `kavach-upper-${uid}`;
  const lowerPathId = `kavach-lower-${uid}`;
  const glowId = `kavach-glow-${uid}`;
  const ringGradId = `kavach-ring-grad-${uid}`;

  return (
    <svg
      viewBox="0 0 1200 675"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none select-none"
    >
      <defs>
        <filter id={glowId} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <linearGradient id={ringGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFF8DC" stopOpacity="0.96" />
          <stop offset="50%" stopColor="#F4C562" stopOpacity="0.94" />
          <stop offset="100%" stopColor="#FFF1BD" stopOpacity="0.94" />
        </linearGradient>

        {/* Full Upper Semi-Circle: 9 o'clock -> 12 o'clock -> 3 o'clock (clockwise, upright text) */}
        <path
          id={upperPathId}
          d={`M ${cx - midR} ${cy} A ${midR} ${midR} 0 1 1 ${cx + midR} ${cy}`}
          fill="none"
        />

        {/* Full Lower Semi-Circle: 9 o'clock -> 6 o'clock -> 3 o'clock (counter-clockwise, upright text) */}
        <path
          id={lowerPathId}
          d={`M ${cx - midR} ${cy} A ${midR} ${midR} 0 1 0 ${cx + midR} ${cy}`}
          fill="none"
        />
      </defs>

      {/* Subtle warm golden halo track for crisp mantra contrast */}
      <circle
        cx={cx}
        cy={cy}
        r={midR}
        fill="none"
        stroke="rgba(116, 56, 12, 0.22)"
        strokeWidth={outerR - innerR}
      />

      {/* Luminous Golden Mandala Ring + Scalloped Petals */}
      <g filter={`url(#${glowId})`}>
        {petals.map((d, idx) => (
          <path
            key={idx}
            d={d}
            fill="rgba(255, 236, 179, 0.13)"
            stroke={`url(#${ringGradId})`}
            strokeWidth="1.9"
          />
        ))}

        <circle
          cx={cx}
          cy={cy}
          r={outerR}
          fill="none"
          stroke={`url(#${ringGradId})`}
          strokeWidth="2.5"
        />
        <circle
          cx={cx}
          cy={cy}
          r={innerR}
          fill="none"
          stroke={`url(#${ringGradId})`}
          strokeWidth="1.9"
          opacity="0.9"
        />
      </g>

      {/* Larger Pure Sanskrit Mantra — Full Upper Half */}
      <text
        fill="#FFFBE6"
        fontSize="22"
        fontWeight="700"
        letterSpacing="0.9"
        dominantBaseline="central"
        style={{
          fontFamily: '"Tiro Devanagari Hindi", "Noto Sans Devanagari", serif',
          textShadow: "0 1px 4px rgba(48, 18, 4, 0.96), 0 0 9px rgba(48, 18, 4, 0.72)",
        }}
      >
        <textPath href={`#${upperPathId}`} startOffset="50%" textAnchor="middle">
          {cfg.upperHalfText}
        </textPath>
      </text>

      {/* Larger Pure Sanskrit Mantra — Full Lower Half */}
      <text
        fill="#FFF5CC"
        fontSize="21"
        fontWeight="700"
        letterSpacing="0.8"
        dominantBaseline="central"
        style={{
          fontFamily: '"Tiro Devanagari Hindi", "Noto Sans Devanagari", serif',
          textShadow: "0 1px 4px rgba(48, 18, 4, 0.96), 0 0 9px rgba(48, 18, 4, 0.72)",
        }}
      >
        <textPath href={`#${lowerPathId}`} startOffset="50%" textAnchor="middle">
          {cfg.lowerHalfText}
        </textPath>
      </text>
    </svg>
  );
}
