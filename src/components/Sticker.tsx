import React from "react";
import { usePop } from "./pop";
import { useBrand } from "./useBrand";

/** A small tilted badge placed with full-frame coordinates (x, y = top-left, in px). Keep it inside the safe box. */
export const Sticker: React.FC<{
  x: number;
  y: number;
  at?: number;
  rotate?: number;
  size?: number;
  children?: React.ReactNode;
}> = ({ x, y, at = 0, rotate = -6, size = 54, children }) => {
  const { colors, radius } = useBrand();
  const pop = usePop(at);
  return (
    <div
      data-probe="sticker"
      style={{
        ...pop.style,
        transform: `${pop.style.transform} rotate(${rotate}deg)`,
        position: "absolute",
        left: x,
        top: y,
        background: colors.accent2,
        color: "#fff",
        fontSize: size,
        fontWeight: 800,
        padding: "16px 34px",
        borderRadius: Math.min(radius, 40),
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </div>
  );
};
