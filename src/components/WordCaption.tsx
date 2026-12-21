import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import type { Word } from "../timing";
import { useBrand } from "./useBrand";

/** One big word at a time in the middle-lower screen (the story-channel look): white, thick black outline. */
export const WordCaption: React.FC<{ words: Word[]; top?: number }> = ({ words, top = 1330 }) => {
  const { fontFamily } = useBrand();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  let i = -1;
  for (let k = 0; k < words.length; k++) if (words[k].start <= t) i = k;
  if (i < 0) return null;
  const w = words[i];
  const next = words[i + 1];
  if (t > w.end + 0.35 && (!next || next.start > t)) return null;
  const age = (t - w.start) * fps;
  const scale = interpolate(age, [0, 4], [1.22, 1], { extrapolateRight: "clamp" });
  return (
    <div
      data-probe="caption"
      style={{
        position: "absolute",
        left: 40,
        width: 1000,
        top,
        textAlign: "center",
        fontFamily,
        fontSize: 112,
        lineHeight: 1.05,
        fontWeight: 900,
        color: "#fff",
        WebkitTextStroke: "16px #111",
        paintOrder: "stroke fill",
        textShadow: "0 10px 0 rgba(0,0,0,0.4)",
        transform: `scale(${scale})`,
      }}
    >
      {w.word.replace(/[,;।]$/, "")}
    </div>
  );
};
