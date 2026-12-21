import React from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { Avatar, type Pose } from "../avatars/Avatar";
import type { AvatarStyle } from "../avatars/types";
import { brand as defaultBrand, type Brand } from "../brand";
import { FONTS } from "../fonts";
import type { Word } from "../timing";
import { Karaoke } from "./Karaoke";
import { LayoutProbe } from "./probe";
import { SafeZones } from "./SafeZones";
import { WordCaption } from "./WordCaption";
import { BrandContext } from "./useBrand";

export type { AvatarStyle };

/** The props every reel accepts. The registry uses them for variants (another avatar, another brand preset). */
export type ReelProps = { brand?: Brand; avatar?: AvatarStyle };

type FrameProps = ReelProps & {
  /** Project id: the voice is read from public/reels/<id>/vo.wav. */
  id: string;
  words: Word[];
  /** Loudness per frame (public/reels/<id>/mouth.json). Without it the mouth flaps on spoken words. */
  mouth?: number[];
  /** Pose cues for the sprite avatars: { at: seconds, pose: name or cell number }. */
  poses?: Pose[];
  captions?: boolean;
  /** "karaoke" = phrase strip (default), "word" = one big word at a time (story channels). */
  captionStyle?: "karaoke" | "word";
  audio?: boolean;
  /** Also play public/reels/<id>/sfx.wav (sound effects made by tools/sfx.py). */
  sfx?: boolean;
  /** Print the cell number on the sprite avatar (to pick poses). */
  debugCell?: boolean;
  children?: React.ReactNode;
};

/** Background, voice, scenes, avatar, captions. Everything a reel needs around its scenes. */
export const ReelFrame: React.FC<FrameProps> = ({
  id,
  words,
  mouth,
  poses,
  brand: b = defaultBrand,
  avatar = "flat",
  captions = true,
  captionStyle = "karaoke",
  audio = true,
  sfx,
  debugCell,
  children,
}) => (
  <BrandContext.Provider value={b}>
    <AbsoluteFill style={{ background: b.colors.bg, color: b.colors.text, fontFamily: FONTS[b.font] }}>
      {audio && <Audio src={staticFile(`reels/${id}/vo.wav`)} />}
      {sfx && <Audio src={staticFile(`reels/${id}/sfx.wav`)} volume={0.8} />}
      {children}
      {avatar !== "none" && <Avatar style={avatar} words={words} mouth={mouth} poses={poses} debugCell={debugCell} />}
      {captions && (captionStyle === "word" ? <WordCaption words={words} /> : <Karaoke words={words} />)}
      <SafeZones />
      <LayoutProbe />
    </AbsoluteFill>
  </BrandContext.Provider>
);
