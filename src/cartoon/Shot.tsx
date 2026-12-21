import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { usePop } from "../components/pop";
import { useBrand } from "../components/useBrand";

/**
 * One cartoon shot: from frame `from` to `to` (absolute), with a slow camera push (zoom),
 * a small "punch" at the cut and an optional shake at frame `shakeAt`.
 */
export const Shot: React.FC<{
  from: number;
  to: number;
  zoom?: [number, number];
  origin?: string;
  shakeAt?: number;
  children?: React.ReactNode;
}> = ({ from, to, zoom = [1, 1.1], origin = "50% 62%", shakeAt, children }) => {
  const frame = useCurrentFrame();
  if (frame < from || frame >= to) return null;
  const p = (frame - from) / Math.max(1, to - from);
  const z = zoom[0] + (zoom[1] - zoom[0]) * p;
  const punch = interpolate(frame - from, [0, 6], [1.07, 1], { extrapolateRight: "clamp" });
  let dx = 0, dy = 0;
  if (shakeAt !== undefined && frame >= shakeAt && frame < shakeAt + 12) {
    const k = 1 - (frame - shakeAt) / 12;
    dx = Math.sin(frame * 5) * 22 * k;
    dy = Math.cos(frame * 7) * 14 * k;
  }
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, transformOrigin: origin, transform: `translate(${dx}px,${dy}px) scale(${z * punch})` }}>
        {children}
      </div>
    </div>
  );
};

/** Big comic-book word that pops in when it is spoken. (x, y) is its centre in frame px. */
export const Burst: React.FC<{
  at: number;
  x?: number;
  y: number;
  size?: number;
  color?: string;
  rot?: number;
  children: React.ReactNode;
}> = ({ at, x = 540, y, size = 130, color = "#FFD400", rot = -5, children }) => {
  const { fontFamily } = useBrand();
  const pop = usePop(at);
  // shrink long headlines so they never run off the screen (counts letters as people see them, so Hindi is measured fairly)
  const text = typeof children === "string" ? children : "";
  const seg = (l: string) => [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(l)].length;
  const widest = text ? Math.max(...text.split("\n").map(seg)) : 8;
  const fit = Math.min(1, 860 / (Math.max(widest, 1) * size * 0.74));
  const fs = Math.round(size * fit);
  return (
    <div
      style={{
        ...pop.style,
        transform: `${pop.style.transform} rotate(${rot}deg)`,
        position: "absolute",
        left: x - 520,
        width: 1040,
        top: Math.max(252, y - fs * 0.7),
        whiteSpace: "pre-line",
        textAlign: "center",
        fontFamily,
        fontSize: fs,
        lineHeight: 1.05,
        fontWeight: 900,
        color,
        WebkitTextStroke: `${Math.max(8, fs * 0.1)}px #111`,
        paintOrder: "stroke fill",
        textShadow: "0 8px 0 rgba(0,0,0,0.35)",
        letterSpacing: 1,
      }}
    >
      {children}
    </div>
  );
};
