import React, { useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { CAPTION_BOTTOM, SAFE_BOX } from "../layout";
import type { Word } from "../timing";
import { useBrand } from "./useBrand";

/** Split the spoken words into short caption chunks: end of sentence, 4 words or about 20 letters. */
const chunk = (words: Word[]): Word[][] => {
  const out: Word[][] = [];
  let cur: Word[] = [];
  let chars = 0;
  for (const w of words) {
    cur.push(w);
    chars += w.word.length;
    if (/[.!?:]$/.test(w.word) || cur.length >= 4 || chars >= 20) {
      out.push(cur);
      cur = [];
      chars = 0;
    }
  }
  if (cur.length) out.push(cur);
  return out;
};

/** Word-by-word captions: the word being spoken is in the accent colour. */
export const Karaoke: React.FC<{ words: Word[] }> = ({ words }) => {
  const { colors, radius, cardShadow, fontFamily } = useBrand();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const chunks = useMemo(() => chunk(words), [words]);
  const t = frame / fps;

  let idx = -1;
  for (let i = 0; i < chunks.length; i++) if (chunks[i][0].start <= t) idx = i;
  if (idx < 0) return null;
  const cur = chunks[idx];
  const next = chunks[idx + 1];
  const hideAt = Math.min(next ? next[0].start : Infinity, cur[cur.length - 1].end + 0.6);
  if (t >= hideAt) return null;
  let active = 0;
  cur.forEach((w, i) => {
    if (w.start <= t) active = i;
  });

  return (
    <div
      style={{
        position: "absolute",
        left: SAFE_BOX.x,
        width: SAFE_BOX.width,
        bottom: CAPTION_BOTTOM,
        display: "flex",
        justifyContent: "center",
      }}
    >
      <div
        data-probe="caption"
        style={{
          boxSizing: "border-box",
          maxWidth: "100%",
          background: colors.surface,
          opacity: 0.96,
          borderRadius: Math.min(radius, 40),
          boxShadow: cardShadow,
          padding: "20px 36px",
          textAlign: "center",
          fontFamily,
          fontSize: 68,
          fontWeight: 800,
          lineHeight: 1.12,
        }}
      >
        {cur.map((w, i) => (
          <span
            key={i}
            style={{
              color: i === active ? colors.accent : colors.text,
              display: "inline-block",
              marginRight: i < cur.length - 1 ? "0.28em" : 0,
              transform: i === active ? "scale(1.06)" : "none",
            }}
          >
            {w.word}
          </span>
        ))}
      </div>
    </div>
  );
};
