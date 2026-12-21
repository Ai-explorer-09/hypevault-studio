import React from "react";
import { usePop } from "./pop";
import { useBrand } from "./useBrand";

export const Card: React.FC<{ at?: number; children?: React.ReactNode }> = ({ at = 0, children }) => {
  const { colors, radius, cardShadow } = useBrand();
  const pop = usePop(at);
  return (
    <div
      data-probe="card"
      style={{
        ...pop.style,
        width: "100%",
        boxSizing: "border-box",
        background: colors.surface,
        borderRadius: radius,
        boxShadow: cardShadow,
        padding: "40px 44px",
        display: "flex",
        flexDirection: "column",
        gap: 28,
      }}
    >
      {children}
    </div>
  );
};

/** One line inside a Card. It pops in at its own frame. `icon` is a short badge (1, 2, an emoji...). */
export const Line: React.FC<{ at?: number; icon?: string; size?: number; children?: React.ReactNode }> = ({
  at = 0,
  icon,
  size = 50,
  children,
}) => {
  const { colors } = useBrand();
  const pop = usePop(at);
  return (
    <div style={{ ...pop.style, display: "flex", alignItems: "center", gap: 28, fontSize: size, fontWeight: 600, color: colors.text, lineHeight: 1.15 }}>
      {icon !== undefined && (
        <div
          style={{
            flex: "0 0 auto",
            width: 84,
            height: 84,
            borderRadius: 999,
            background: colors.accent,
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 44,
            fontWeight: 800,
          }}
        >
          {icon}
        </div>
      )}
      <div style={{ flex: 1 }}>{children}</div>
    </div>
  );
};
