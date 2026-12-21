import React from "react";
import words from "../../../public/reels/lustig-hi/captions.words.json";
import type { ReelProps } from "../../components";
import { timing, type Word } from "../../timing";
import { Story, type Cfg } from "../lustig/Story";
import cfg from "./story.hi.json";

const W = words as Word[];
export const durationInFrames = timing(W).duration();
export const Reel: React.FC<ReelProps> = (props) => <Story id="lustig-hi" words={W} cfg={cfg as unknown as Cfg} lang="hi" {...props} />;
