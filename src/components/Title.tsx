import React from "react";
import { usePop } from "./pop";
import { useBrand } from "./useBrand";

/** "Your reel dies in [[3 seconds]]": text inside [[ ]] is drawn in the accent colour. */
const marked = (text: string, accent: string) =>
  text.split(/(\[\[.*?\]\])/g).map((part, i) =>
    part.startsWith("[[") ? (
      <span key={i} style={{ color: accent }}>
        {part.slice(2, -2)}
      </span>
    ) : (
      <React.Fragment key={i}>{part}</React.Fragment>
    ),
  );

export const Title: React.FC<{
  text: string;
  /** Small line above the title. Default: the brand handle. `false` hides it. */
  kicker?: string | false;
  /** Frame (absolute) when it pops in. */
  at?: number;
  size?: number;
}> = ({ text, kicker, at = 0, size = 96 }) => {
  const { colors, handle, fontFamily } = useBrand();
  const pop = usePop(at);
  const k = kicker === undefined ? handle : kicker;
  return (
    <div data-probe="title" style={{ ...pop.style, width: "100%", textAlign: "center", fontFamily }}>
      {k !== false && (
        <div style={{ fontSize: 38, fontWeight: 600, letterSpacing: 2, color: colors.accent2, marginBottom: 18 }}>{k}</div>
      )}
      <div style={{ fontSize: size, fontWeight: 800, lineHeight: 1.06, color: colors.text }}>{marked(text, colors.accent)}</div>
    </div>
  );
};
