import React from "react";
import { usePop } from "./pop";
import { useBrand } from "./useBrand";

/** Last scene: the ask. `keyword` is the comment keyword (the CTA rule: "Comment KIT"). */
export const EndCard: React.FC<{ cta: string; keyword?: string; at?: number }> = ({ cta, keyword, at = 0 }) => {
  const { colors, radius, handle, cardShadow, fontFamily } = useBrand();
  const pop = usePop(at);
  const pop2 = usePop(at + 8);
  return (
    <div data-probe="endcard" style={{ ...pop.style, width: "100%", textAlign: "center", fontFamily }}>
      <div style={{ fontSize: 88, fontWeight: 800, lineHeight: 1.08, color: colors.text }}>{cta}</div>
      {keyword && (
        <div
          style={{
            ...pop2.style,
            display: "inline-block",
            marginTop: 40,
            padding: "26px 56px",
            background: colors.accent,
            color: "#fff",
            fontSize: 84,
            fontWeight: 800,
            borderRadius: Math.min(radius, 56),
            boxShadow: cardShadow,
          }}
        >
          Comment {keyword}
        </div>
      )}
      <div style={{ marginTop: 36, fontSize: 48, fontWeight: 600, color: colors.accent2 }}>{handle}</div>
    </div>
  );
};
