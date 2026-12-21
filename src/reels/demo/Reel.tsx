// The worked example: 15 s, no API key needed (placeholder hum instead of a voice).
// Everything is timed from the spoken words (captions.words.json) so cuts and pop-ups land on them.
import React from "react";
import mouthData from "../../../public/reels/demo/mouth.json";
import words from "../../../public/reels/demo/captions.words.json";
import {
  BigNumber, Card, EndCard, Line, ReelFrame, SceneBlock, Sticker, Title, type ReelProps,
} from "../../components";
import { FPS } from "../../layout";
import { timing, type Word } from "../../timing";

const W = words as Word[];
const t = timing(W);
export const durationInFrames = t.duration();

// scene boundaries, taken from the words
const hookEnd = t.atText("Here", 3);
const ruleStart = t.atText("Rule", 5, 0);
const endStart = t.atText("Want", 12);

const s = (frame: number) => frame / FPS;
// Pose cues for the sprite avatars (ignored by the flat mascot). { at: seconds, pose: name }
const poses = [
  { at: 0, pose: "explain" },
  { at: s(t.atText("three")), pose: "finger-up" },
  { at: s(hookEnd), pose: "present" },
  { at: s(t.atText("one")), pose: "one" },
  { at: s(t.atText("two")), pose: "two" },
  { at: s(t.atText("three", 0, 1)), pose: "three" },
  { at: s(endStart), pose: "point-down" },
];

export const Reel: React.FC<ReelProps> = (props) => (
  <ReelFrame id="demo" words={W} mouth={mouthData as number[]} poses={poses} {...props}>
    <SceneBlock id="hook" from={0} to={hookEnd}>
      <Title text="Your reel dies in [[3 seconds]]" at={0} />
      <BigNumber value="3s" label="to win them" at={t.atText("three")} />
    </SceneBlock>

    <SceneBlock id="promise" from={hookEnd} to={ruleStart}>
      <Title text="Here is how to [[save it]]" at={hookEnd} />
      <Sticker x={520} y={1010} at={t.atText("save")}>3 rules</Sticker>
    </SceneBlock>

    <SceneBlock id="rules" from={ruleStart} to={endStart}>
      <Title text="Three rules" at={ruleStart} size={84} />
      <Card at={ruleStart + 4}>
        <Line icon="1" at={t.atText("one")}>Hook first</Line>
        <Line icon="2" at={t.atText("two")}>New scene every 5 s</Line>
        <Line icon="3" at={t.atText("three", 0, 1)}>Something moves every 2 s</Line>
      </Card>
    </SceneBlock>

    <SceneBlock id="cta" from={endStart} to={durationInFrames}>
      <EndCard cta="Want the kit?" keyword="KIT" at={endStart} />
    </SceneBlock>
  </ReelFrame>
);
