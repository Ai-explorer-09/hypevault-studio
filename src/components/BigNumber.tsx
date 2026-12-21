import React from "react";
import { usePop } from "./pop";
import { useBrand } from "./useBrand";

export const BigNumber: React.FC<{ value: string; label?: string; at?: number; size?: number }> = ({
  value,
  label,
  at = 0,
  size = 280,
}) => {
  const { colors, fontFamily } = useBrand();
  const pop = usePop(at);
  return (
    <div data-probe="number" style={{ ...pop.style, width: "100%", textAlign: "center", fontFamily }}>
      <div style={{ fontSize: size, fontWeight: 800, lineHeight: 1, color: colors.accent }}>{value}</div>
      {label && <div style={{ fontSize: 56, fontWeight: 600, marginTop: 12, color: colors.text }}>{label}</div>}
    </div>
  );
};
