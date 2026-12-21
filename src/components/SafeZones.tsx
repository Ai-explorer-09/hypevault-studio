import React from "react";
import { getInputProps } from "remotion";
import { HEIGHT, SAFE, WIDTH } from "../layout";

/** Draws Instagram's no-go zones in red. Shown by `npm run check` (inputProps { safeZones: true }). */
export const SafeZones: React.FC<{ force?: boolean }> = ({ force }) => {
  if (!force && !(getInputProps() as { safeZones?: boolean }).safeZones) return null;
  const box: React.CSSProperties = {
    position: "absolute",
    background: "rgba(255,0,0,0.16)",
    border: "2px dashed rgba(255,0,0,0.7)",
    boxSizing: "border-box",
    pointerEvents: "none",
  };
  return (
    <>
      <div style={{ ...box, left: 0, top: 0, width: WIDTH, height: SAFE.top }} />
      <div style={{ ...box, left: 0, top: HEIGHT - SAFE.bottom, width: WIDTH, height: SAFE.bottom }} />
      <div style={{ ...box, left: WIDTH - SAFE.right, top: SAFE.top, width: SAFE.right, height: HEIGHT - SAFE.top - SAFE.bottom }} />
      <div style={{ ...box, left: 0, top: SAFE.top, width: SAFE.left, height: HEIGHT - SAFE.top - SAFE.bottom }} />
    </>
  );
};
