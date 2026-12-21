import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { AVATAR_BOX } from "../layout";
import type { Word } from "../timing";
import { FlatMascot } from "./FlatMascot";
import { SHEETS, type SheetConfig } from "./sheets";
import { SpritePlayer } from "./SpritePlayer";
import type { AvatarStyle } from "./types";
import { useMouth } from "./useMouth";

/** "From second `at`, show this pose." `pose` is a name from the sheet's poseNames or a cell number. */
export type Pose = { at: number; pose: string | number };

const cellFor = (pose: string | number, names?: string[]) => {
  if (typeof pose === "number") return pose;
  const i = names?.indexOf(pose) ?? -1;
  if (i < 0) console.warn(`Unknown pose "${pose}". Known: ${names?.join(", ")}`);
  return Math.max(0, i);
};

/** Places the avatar in AVATAR_BOX and picks the style. To use your own sheet, change SHEETS.illustrated / SHEETS.pixel below. */
export const Avatar: React.FC<{
  style: Exclude<AvatarStyle, "none">;
  words: Word[];
  mouth?: number[];
  poses?: Pose[];
  debugCell?: boolean;
}> = ({ style, words, mouth, poses, debugCell }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const open = useMouth(mouth, words);
  const bob = Math.sin((frame / fps) * Math.PI * 1.2) * 6;
  const fadeIn = interpolate(frame, [0, 8], [0, 1], { extrapolateRight: "clamp" });

  let body: React.ReactNode;
  if (style === "flat") {
    body = <FlatMascot mouth={open} size={AVATAR_BOX.size} />;
  } else {
    const sheet: SheetConfig = style === "pixel" ? SHEETS.pixel : SHEETS.illustrated;
    const t = frame / fps;
    const cue = [...(poses ?? [])].sort((a, b) => a.at - b.at).filter((p) => p.at <= t).pop();
    const cell = cue ? cellFor(cue.pose, sheet.poseNames) : 0;
    body = <SpritePlayer sheet={sheet} cell={cell} mouth={open} frame={frame} size={AVATAR_BOX.size} debugCell={debugCell} />;
  }

  return (
    <div
      data-probe="avatar"
      style={{
        position: "absolute",
        left: AVATAR_BOX.x,
        top: AVATAR_BOX.y,
        width: AVATAR_BOX.size,
        height: AVATAR_BOX.size,
        opacity: fadeIn,
        transform: `translateY(${bob}px)`,
      }}
    >
      {body}
    </div>
  );
};
