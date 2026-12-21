import React from "react";
import words from "../../../public/reels/lustig/captions.words.json";
import type { ReelProps } from "../../components";
import { timing, type Word } from "../../timing";
import cfg from "./story.en.json";
import { Story, type Cfg } from "./Story";

const W = words as Word[];
export const durationInFrames = timing(W).duration();
export const Reel: React.FC<ReelProps> = (props) => <Story id="lustig" words={W} cfg={cfg as unknown as Cfg} lang="en" {...props} />;
