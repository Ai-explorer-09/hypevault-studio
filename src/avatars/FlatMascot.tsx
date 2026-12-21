import React from "react";
import { useCurrentFrame } from "remotion";
import { useBrand } from "../components/useBrand";

/**
 * A generic code-drawn robot (SVG). It follows your brand colours, the mouth opens with
 * `mouth` (0..1) and it blinks. Edit the shapes below to make it your own character.
 */
export const FlatMascot: React.FC<{ mouth: number; size?: number }> = ({ mouth, size = 340 }) => {
  const { colors, radius } = useBrand();
  const frame = useCurrentFrame();
  const blink = (frame + 20) % 100 < 4;
  const rx = Math.min(radius, 56);
  const open = 3 + mouth * 24;
  return (
    <svg width={size} height={size} viewBox="0 0 340 340">
      {/* antenna */}
      <line x1="170" y1="34" x2="170" y2="66" stroke={colors.text} strokeWidth="8" strokeLinecap="round" />
      <circle cx="170" cy="28" r="13" fill={colors.accent2} />
      {/* head */}
      <rect x="58" y="62" width="224" height="172" rx={rx} fill={colors.accent} />
      <rect x="84" y="88" width="172" height="120" rx={Math.min(rx, 36)} fill={colors.surface} />
      {/* eyes */}
      <ellipse cx="128" cy="134" rx="17" ry={blink ? 2 : 18} fill={colors.text} />
      <ellipse cx="212" cy="134" rx="17" ry={blink ? 2 : 18} fill={colors.text} />
      {/* mouth */}
      <ellipse cx="170" cy="182" rx="28" ry={open / 2} fill={colors.text} />
      {/* body, arms, legs */}
      <rect x="96" y="242" width="148" height="72" rx={Math.min(rx, 30)} fill={colors.accent} />
      <circle cx="82" cy="280" r="20" fill={colors.accent2} />
      <circle cx="258" cy="280" r="20" fill={colors.accent2} />
      <rect x="128" y="310" width="30" height="26" rx="8" fill={colors.text} />
      <rect x="182" y="310" width="30" height="26" rx="8" fill={colors.text} />
    </svg>
  );
};
