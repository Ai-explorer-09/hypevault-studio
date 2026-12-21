import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";

export type Mood = "smile" | "sly" | "shock" | "sad" | "angry" | "greedy" | "overreact" | "boil";
export type ArmPose = "down" | "up" | "point" | "hold" | "shh" | "wave" | "shrug" | "run";
export type Hat = "top" | "bowler" | "police" | "fedora" | "helmet" | "hair" | "none";

const INK = "#161616";
const SKIN = "#FBF1D9";
type Pt = [number, number];

// Hand targets (right hand, left hand) in the person's own coordinates: feet at (0,0), y goes up as it gets more negative.
const HANDS: Record<Exclude<ArmPose, "run">, { r: Pt; l: Pt }> = {
  down: { r: [64, -150], l: [-64, -150] },
  up: { r: [92, -430], l: [-92, -430] },
  point: { r: [200, -290], l: [-64, -150] },
  hold: { r: [92, -190], l: [-64, -150] },
  shh: { r: [10, -338], l: [-64, -150] },
  wave: { r: [104, -430], l: [-64, -150] },
  shrug: { r: [120, -250], l: [-120, -250] },
};

type Props = {
  x: number; // centre of the feet, in frame px
  y: number; // feet height, in frame px
  scale?: number;
  flip?: boolean;
  body?: string;
  pants?: string;
  hat?: Hat;
  hair?: string;
  stache?: boolean;
  tie?: string;
  mood?: Mood;
  arms?: ArmPose;
  /** Slide in from this many px to the side, starting at frame `at`. */
  from?: number;
  at?: number;
  run?: boolean;
  cigar?: boolean;
  /** Override the hand positions (person coordinates, feet at 0,0) to animate real reaching, grabbing, hitting. */
  handR?: Pt;
  handL?: Pt;
  /** Things drawn in the hand (origin = the hand). */
  holdR?: React.ReactNode;
  holdL?: React.ReactNode;
  /** Delayed reaction: show `mood2` from absolute frame `switchAt`. */
  mood2?: Mood;
  switchAt?: number;
  tilt?: number;
  lookDown?: boolean;
  pockets?: boolean;
  shadow?: boolean;
  opacity?: number;
  /** SVG drawn on top of the face (glasses, fake nose...). */
  face?: React.ReactNode;
  /** Tilt the whole person in degrees around their feet (fainting: 0 -> 90). */
  rot?: number;
  /** SVG drawn in the person's coordinates, on top of the arms (a briefcase in the hand, a badge...). */
  children?: React.ReactNode;
};

const Brow: React.FC<{ a: Pt; b: Pt }> = ({ a, b }) => (
  <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={INK} strokeWidth="8" strokeLinecap="round" />
);

export const Person: React.FC<Props> = ({
  x, y, scale = 1, flip, body = "#3b4a6b", pants = "#232a3d", hat = "none", hair = "#3a2a1c", stache, tie,
  mood: moodProp = "smile", arms = "down", from, at = 0, run, cigar, rot, handR, handL, holdR, holdL, mood2, switchAt, tilt = 0, lookDown, pockets, shadow = true, opacity = 1, face, children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const mood: Mood = mood2 && switchAt !== undefined && frame >= switchAt ? mood2 : moodProp;
  const skin = mood === "boil" ? "#f4806f" : SKIN;
  const enter = from ? spring({ frame: frame - at, fps, config: { damping: 14, stiffness: 110 } }) : 1;
  const dx = from ? (1 - enter) * from : 0;
  const bob = Math.sin((frame / fps) * Math.PI * 2 * 1.4) * (run ? 12 : 4);
  const blink = (frame + 13) % 90 < 3;
  const s = Math.sin(frame / 2.2);

  // arms
  let R: Pt, L: Pt;
  if (arms === "run") {
    R = [60 + 46 * s, -215 + 20 * Math.abs(s)];
    L = [-60 - 46 * s, -215 + 20 * Math.abs(s)];
  } else {
    const h = HANDS[arms];
    const wob = arms === "wave" ? Math.sin(frame / 3) * 16 : 0;
    R = [h.r[0] + wob, h.r[1]];
    L = h.l;
  }
  if (handR) R = handR;
  if (handL) L = handL;
  const arm = (sx: number, h: Pt, front: boolean, hold?: React.ReactNode) => {
    const sy = -285;
    const d = `M${sx} ${sy} Q${(sx + h[0]) / 2} ${(sy + h[1]) / 2 + 28} ${h[0]} ${h[1]}`;
    return (
      <g key={front ? "r" : "l"}>
        <path d={d} stroke={INK} strokeWidth="30" strokeLinecap="round" fill="none" />
        <path d={d} stroke={body} strokeWidth="18" strokeLinecap="round" fill="none" />
        <circle cx={h[0]} cy={h[1]} r="17" fill={SKIN} stroke={INK} strokeWidth="6" />
        {hold && <g transform={`translate(${h[0]} ${h[1]})`}>{hold}</g>}
      </g>
    );
  };

  // legs
  const lf: Pt = run ? [-30 + 60 * s, -34 * Math.max(0, s)] : [-30, 0];
  const rf: Pt = run ? [30 - 60 * s, -34 * Math.max(0, -s)] : [30, 0];
  const leg = (hip: number, f: Pt) => (
    <g key={hip}>
      <line x1={hip} y1={-150} x2={f[0]} y2={f[1] - 10} stroke={INK} strokeWidth="32" strokeLinecap="round" />
      <line x1={hip} y1={-150} x2={f[0]} y2={f[1] - 10} stroke={pants} strokeWidth="20" strokeLinecap="round" />
      <ellipse cx={f[0] + 6} cy={f[1] - 4} rx="30" ry="14" fill={INK} />
    </g>
  );

  // face
  const eyeY = -395;
  const eyes = () => {
    if (blink && mood !== "shock") {
      return (
        <>
          <line x1="-40" y1={eyeY} x2="-16" y2={eyeY} stroke={INK} strokeWidth="6" strokeLinecap="round" />
          <line x1="16" y1={eyeY} x2="40" y2={eyeY} stroke={INK} strokeWidth="6" strokeLinecap="round" />
        </>
      );
    }
    if (mood === "overreact") {
      const pop = 6 + 4 * Math.sin(frame / 1.8);
      return (
        <>
          <circle cx={-36 - pop * 0.4} cy={eyeY - pop} r="28" fill="#fff" stroke={INK} strokeWidth="5" />
          <circle cx={36 + pop * 0.4} cy={eyeY - pop} r="28" fill="#fff" stroke={INK} strokeWidth="5" />
          <circle cx={-36 - pop * 0.4} cy={eyeY - pop} r="5" fill={INK} />
          <circle cx={36 + pop * 0.4} cy={eyeY - pop} r="5" fill={INK} />
        </>
      );
    }
    if (mood === "shock")
      return (
        <>
          <circle cx="-28" cy={eyeY} r="19" fill="#fff" stroke={INK} strokeWidth="5" />
          <circle cx="28" cy={eyeY} r="19" fill="#fff" stroke={INK} strokeWidth="5" />
          <circle cx="-28" cy={eyeY} r="5" fill={INK} />
          <circle cx="28" cy={eyeY} r="5" fill={INK} />
        </>
      );
    if (mood === "greedy")
      return (
        <>
          <text x="-28" y={eyeY + 14} fontSize="42" fontWeight="900" fill="#1fa84f" stroke={INK} strokeWidth="2" textAnchor="middle">$</text>
          <text x="28" y={eyeY + 14} fontSize="42" fontWeight="900" fill="#1fa84f" stroke={INK} strokeWidth="2" textAnchor="middle">$</text>
        </>
      );
    return (
      <>
        <circle cx="-28" cy={eyeY + (lookDown ? 8 : 0)} r="8.5" fill={INK} />
        <circle cx="28" cy={eyeY + (lookDown ? 8 : 0)} r="8.5" fill={INK} />
        {mood === "sly" && (
          <>
            <path d={`M-42 ${eyeY - 4} L-14 ${eyeY - 4}`} stroke={INK} strokeWidth="7" strokeLinecap="round" />
            <path d={`M14 ${eyeY - 4} L42 ${eyeY - 4}`} stroke={INK} strokeWidth="7" strokeLinecap="round" />
          </>
        )}
      </>
    );
  };
  const brows = () => {
    switch (mood) {
      case "sad": return (<><Brow a={[-46, -418]} b={[-14, -434]} /><Brow a={[14, -434]} b={[46, -418]} /></>);
      case "overreact": return (<><Brow a={[-48, -452]} b={[-18, -458]} /><Brow a={[18, -458]} b={[48, -452]} /></>);
      case "boil":
      case "angry": return (<><Brow a={[-46, -436]} b={[-14, -420]} /><Brow a={[14, -420]} b={[46, -436]} /></>);
      case "shock": return (<><Brow a={[-44, -442]} b={[-14, -446]} /><Brow a={[14, -446]} b={[44, -442]} /></>);
      case "sly": return (<><Brow a={[-44, -432]} b={[-14, -440]} /><Brow a={[14, -426]} b={[44, -426]} /></>);
      default: return (<><Brow a={[-44, -426]} b={[-14, -426]} /><Brow a={[14, -426]} b={[44, -426]} /></>);
    }
  };
  const mouth = () => {
    const c = { fill: "none", stroke: INK, strokeWidth: 7, strokeLinecap: "round" as const };
    switch (mood) {
      case "shock": return <ellipse cx="0" cy="-346" rx="15" ry="22" fill="#7b1d1d" stroke={INK} strokeWidth="5" />;
      case "overreact": return (<g><path d="M-32 -352 Q0 -346 32 -352 L26 -288 Q0 -262 -26 -288 Z" fill="#7b1d1d" stroke={INK} strokeWidth="6" strokeLinejoin="round" /><ellipse cx="0" cy="-292" rx="14" ry="10" fill="#e86a7a" /></g>);
      case "boil": return <path d="M-32 -344 L-16 -358 L0 -344 L16 -358 L32 -344" fill="none" stroke={INK} strokeWidth="7" strokeLinejoin="round" strokeLinecap="round" />;
      case "sad": return <path d="M-24 -338 Q0 -362 24 -338" {...c} />;
      case "angry": return <path d="M-24 -344 L24 -344" {...c} />;
      case "sly": return <path d="M-24 -348 Q8 -332 30 -360" {...c} />;
      case "greedy": return <path d="M-34 -352 Q0 -318 34 -352 Z" fill="#fff" stroke={INK} strokeWidth="6" strokeLinejoin="round" />;
      default: return <path d="M-28 -350 Q0 -324 28 -350" {...c} />;
    }
  };
  const hatEl = () => {
    switch (hat) {
      case "top": return (<g><rect x="-48" y="-545" width="96" height="86" rx="6" fill={INK} /><rect x="-58" y="-552" width="116" height="10" fill="#8a1f1f" /><rect x="-84" y="-468" width="168" height="18" rx="9" fill={INK} /></g>);
      case "bowler": return (<g><path d="M-62 -462 Q-62 -540 0 -540 Q62 -540 62 -462 Z" fill="#2b2b2b" stroke={INK} strokeWidth="5" /><rect x="-86" y="-468" width="172" height="16" rx="8" fill="#2b2b2b" stroke={INK} strokeWidth="5" /></g>);
      case "police": return (<g><rect x="-62" y="-530" width="124" height="70" rx="12" fill="#1f3b73" stroke={INK} strokeWidth="5" /><rect x="-76" y="-472" width="152" height="16" rx="8" fill={INK} /><circle cx="0" cy="-496" r="14" fill="#f2c230" stroke={INK} strokeWidth="4" /></g>);
      case "fedora": return (<g><path d="M-58 -462 Q-58 -536 0 -536 Q58 -536 58 -462 Z" fill="#3a3a3a" stroke={INK} strokeWidth="5" /><rect x="-58" y="-486" width="116" height="16" fill="#111" /><ellipse cx="0" cy="-462" rx="96" ry="18" fill="#3a3a3a" stroke={INK} strokeWidth="5" /></g>);
      case "helmet": return (<g><path d="M-70 -452 Q-70 -540 0 -540 Q70 -540 70 -452 Z" fill="#f2c230" stroke={INK} strokeWidth="5" /><rect x="-84" y="-460" width="168" height="16" rx="8" fill="#f2c230" stroke={INK} strokeWidth="5" /></g>);
      case "hair": return <path d="M-80 -395 Q-84 -480 0 -478 Q84 -480 80 -395 Q50 -438 0 -432 Q-50 -438 -80 -395 Z" fill={hair} stroke={INK} strokeWidth="5" />;
      default: return null;
    }
  };

  return (
    <svg
      style={{ position: "absolute", left: x - 200 * scale + dx, top: y - 580 * scale + bob, width: 400 * scale, height: 600 * scale, overflow: "visible", opacity, transform: rot ? `rotate(${rot}deg)` : undefined, transformOrigin: "50% 96.7%" }}
      viewBox="-200 -580 400 600"
    >
      <g transform={flip ? "scale(-1,1)" : undefined}>
        {shadow && <ellipse cx="0" cy="8" rx="80" ry="16" fill="rgba(0,0,0,0.22)" />}
        {leg(-24, lf)}
        {leg(24, rf)}
        {arm(-46, L, false, holdL)}
        <rect x="-58" y="-312" width="116" height="168" rx="34" fill={body} stroke={INK} strokeWidth="7" />
        {pockets && (<g><rect x="-96" y="-190" width="46" height="58" rx="10" fill="#fff" stroke={INK} strokeWidth="5" transform="rotate(14 -73 -160)" /><rect x="50" y="-190" width="46" height="58" rx="10" fill="#fff" stroke={INK} strokeWidth="5" transform="rotate(-14 73 -160)" /></g>)}
        {tie && <path d="M0 -306 L-14 -280 L0 -200 L14 -280 Z" fill={tie} stroke={INK} strokeWidth="4" />}
        {arm(46, R, true, holdR)}
        {children}
        <g transform={`rotate(${tilt} 0 -300)`}>
        <circle cx="0" cy="-385" r="82" fill={skin} stroke={INK} strokeWidth="7" />
        {mood === "sad" && (<><circle cx="-52" cy="-362" r="14" fill="#f08a8a" opacity="0.7" /><circle cx="52" cy="-362" r="14" fill="#f08a8a" opacity="0.7" /></>)}
        {brows()}
        {eyes()}
        {mouth()}
        {cigar && (<g><line x1="8" y1="-342" x2="84" y2="-330" stroke="#6b3f1d" strokeWidth="13" strokeLinecap="round" /><circle cx="86" cy="-330" r="8" fill="#ff8a2b" /></g>)}
        {stache && <path d="M-40 -364 Q-20 -384 0 -366 Q20 -384 40 -364 Q22 -352 0 -361 Q-22 -352 -40 -364 Z" fill={INK} />}
        {face}
        {hatEl()}
        </g>
        {mood === "boil" && [-1, 1].map((sx) => [0, 1, 2].map((i) => { const k = ((frame * 3 + i * 20) % 60) / 60; return <circle key={`${sx}${i}`} cx={sx * (94 + k * 14)} cy={-380 - k * 100} r={14 + k * 18} fill="#fff" stroke={INK} strokeWidth="3" opacity={0.9 * (1 - k)} />; }))}
      </g>
    </svg>
  );
};
