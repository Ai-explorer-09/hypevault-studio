import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

const INK = "#161616";

/** Eiffel Tower. (x, y) is the middle of its base, h is its height in px. */
export const Eiffel: React.FC<{ x: number; y: number; h: number; color?: string }> = ({ x, y, h, color = "#6a5a4c" }) => {
  const k = h / 1000;
  const hw = (yy: number) => 300 - (205 / 480) * Math.min(Math.abs(yy), 480) - (Math.max(0, Math.abs(yy) - 480) / 320) * 55 * 1.0;
  const brace = (y1: number, y2: number) => (
    <>
      <line x1={-hw(y1)} y1={y1} x2={hw(y2)} y2={y2} stroke={INK} strokeWidth="5" />
      <line x1={hw(y1)} y1={y1} x2={-hw(y2)} y2={y2} stroke={INK} strokeWidth="5" />
    </>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <path
        fillRule="evenodd"
        fill={color}
        stroke={INK}
        strokeWidth={7 / k > 14 ? 14 : 7 / k}
        strokeLinejoin="round"
        d="M-300 0 L300 0 L95 -480 L40 -800 L10 -1000 L-10 -1000 L-40 -800 L-95 -480 Z M-190 0 Q-190 -170 0 -182 Q190 -170 190 0 Z"
      />
      {brace(-200, -330)}
      {brace(-330, -480)}
      {brace(-500, -650)}
      {brace(-680, -800)}
      <rect x="-178" y="-340" width="356" height="26" rx="6" fill={color} stroke={INK} strokeWidth="6" />
      <rect x="-104" y="-492" width="208" height="24" rx="6" fill={color} stroke={INK} strokeWidth="6" />
      <rect x="-60" y="-806" width="120" height="20" rx="6" fill={color} stroke={INK} strokeWidth="6" />
      <line x1="0" y1="-1000" x2="0" y2="-1090" stroke={INK} strokeWidth="8" />
    </g>
  );
};

/** A row of Parisian apartment blocks: cream stone, grey mansard roofs, shutters, balconies. */
export const Buildings: React.FC<{ y: number; seed?: number; tall?: number; palette?: string[]; night?: boolean; roof?: string }> = ({
  y, seed = 1, tall = 440, night, roof = "#4d5a6e", palette = ["#efe0bd", "#e6d2a8", "#d9cdb6", "#d3dae0", "#ead0ad", "#ddd5c2"],
}) => {
  let r = seed * 9301 + 49297;
  const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
  const out: React.ReactNode[] = [];
  let x = -40;
  let i = 0;
  while (x < 1120) {
    const w = 150 + rnd() * 60;
    const floors = Math.max(3, Math.floor((tall * (0.72 + rnd() * 0.28)) / 78));
    const h = floors * 78;
    const col = palette[i % palette.length];
    const cols = Math.max(2, Math.floor((w - 24) / 46));
    const gap = (w - cols * 28) / (cols + 1);
    out.push(
      <g key={i}>
        <rect x={x} y={y - h} width={w} height={h} fill={col} stroke={INK} strokeWidth="5" />
        <polygon points={`${x - 6},${y - h} ${x + w + 6},${y - h} ${x + w - 18},${y - h - 54} ${x + 18},${y - h - 54}`} fill={roof} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
        <rect x={x + w * 0.68} y={y - h - 92} width="24" height="42" fill="#b9a58c" stroke={INK} strokeWidth="4" />
        {Array.from({ length: floors }).map((_, row) =>
          row === floors - 1 ? (
            <rect key={`d${row}`} x={x + w / 2 - 24} y={y - 84} width="48" height="84" rx="24" fill={night ? "#ffd98a" : "#5a3a2e"} stroke={INK} strokeWidth="4" />
          ) : (
            <g key={`r${row}`}>
              {Array.from({ length: cols }).map((__, c) => {
                const wx = x + gap + c * (28 + gap);
                const wy = y - h + 16 + row * 78;
                const lit = night && rnd() > 0.45;
                return (
                  <g key={c}>
                    <rect x={wx - 7} y={wy} width="6" height="46" fill="#6e8aa6" stroke={INK} strokeWidth="2" />
                    <rect x={wx + 29} y={wy} width="6" height="46" fill="#6e8aa6" stroke={INK} strokeWidth="2" />
                    <rect x={wx} y={wy} width="28" height="46" rx="3" fill={lit ? "#ffe9a3" : night ? "#2c3358" : "#a9d3e6"} stroke={INK} strokeWidth="3" />
                  </g>
                );
              })}
              {row === 1 && <rect x={x + 4} y={y - h + 16 + row * 78 + 46} width={w - 8} height="8" fill="#2a2f3a" />}
            </g>
          ),
        )}
      </g>,
    );
    x += w;
    i++;
  }
  return <>{out}</>;
};

export const Lamp: React.FC<{ x: number; y: number; glow?: boolean }> = ({ x, y, glow }) => (
  <g>
    {glow && <circle cx={x} cy={y - 400} r="150" fill="#ffd98a" opacity="0.28" />}
    <rect x={x - 7} y={y - 380} width="14" height="380" fill="#2f3441" stroke={INK} strokeWidth="4" />
    <rect x={x - 22} y={y - 14} width="44" height="14" fill="#2f3441" stroke={INK} strokeWidth="4" />
    <path d={`M${x - 30} ${y - 380} L${x + 30} ${y - 380} L${x + 20} ${y - 430} L${x - 20} ${y - 430} Z`} fill={glow ? "#ffe9a3" : "#cfe6f0"} stroke={INK} strokeWidth="5" />
    <rect x={x - 12} y={y - 444} width="24" height="14" fill="#2f3441" stroke={INK} strokeWidth="3" />
  </g>
);

export const Tree: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x="-14" y="-190" width="28" height="190" fill="#7a5230" stroke={INK} strokeWidth="5" />
    <circle cx="0" cy="-250" r="92" fill="#6ab04c" stroke={INK} strokeWidth="5" />
    <circle cx="-62" cy="-205" r="62" fill="#5aa03e" stroke={INK} strokeWidth="5" />
    <circle cx="64" cy="-210" r="64" fill="#78c256" stroke={INK} strokeWidth="5" />
  </g>
);

export const Birds: React.FC<{ y?: number }> = ({ y = 330 }) => {
  const f = useCurrentFrame();
  return (
    <g stroke={INK} strokeWidth="5" fill="none" strokeLinecap="round">
      {[0, 1, 2].map((i) => {
        const x = ((f * (1.1 + i * 0.2) + i * 330) % 1300) - 120;
        const fl = Math.sin(f / 3 + i) * 10;
        return <path key={i} d={`M${x - 24} ${y + i * 60 - fl} Q${x} ${y + i * 60 + 8} ${x + 24} ${y + i * 60 - fl}`} />;
      })}
    </g>
  );
};

export const Vignette: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: "radial-gradient(ellipse at 50% 42%, rgba(0,0,0,0) 52%, rgba(12,8,34,0.42) 100%)" }} />
);

export const Cloud: React.FC<{ x: number; y: number; s?: number; drift?: number }> = ({ x, y, s = 1, drift = 0.25 }) => {
  const frame = useCurrentFrame();
  const dx = (x + frame * drift) % 1400;
  return (
    <g transform={`translate(${dx - 150} ${y}) scale(${s})`} opacity="0.95">
      <ellipse cx="0" cy="0" rx="90" ry="34" fill="#fff" />
      <ellipse cx="-50" cy="12" rx="60" ry="26" fill="#fff" />
      <ellipse cx="55" cy="10" rx="64" ry="28" fill="#fff" />
    </g>
  );
};

export type BackKind = "day" | "dusk" | "night" | "hotel" | "sea";

/** Full-frame backdrop: sky, skyline, ground (or a hotel room). Horizon is at y = 1180. */
const BackdropBase: React.FC<{ kind?: BackKind; seed?: number; skyline?: boolean }> = ({ kind = "day", seed = 3, skyline = true }) => {
  const sky: Record<BackKind, [string, string]> = {
    day: ["#7cc4ee", "#e3f4fb"],
    dusk: ["#f5915a", "#fde2a8"],
    night: ["#141a3a", "#3b4382"],
    hotel: ["#7b2230", "#5e1822"],
    sea: ["#7cc4ee", "#e3f4fb"],
  };
  const [a, b] = sky[kind];
  const ground = kind === "night" ? "#2b2f45" : kind === "dusk" ? "#4a3a46" : kind === "hotel" ? "#6b4226" : "#4b5060";
  return (
    <svg style={{ position: "absolute", inset: 0 }} width="1080" height="1920" viewBox="0 0 1080 1920">
      <defs>
        <linearGradient id={`sky-${kind}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={a} />
          <stop offset="1" stopColor={b} />
        </linearGradient>
      </defs>
      <rect width="1080" height="1920" fill={`url(#sky-${kind})`} />
      {kind === "hotel" ? (
        <>
          {Array.from({ length: 14 }).map((_, i) => (
            <rect key={i} x={i * 80} y="0" width="40" height="1180" fill="#6a1c28" />
          ))}
          <rect x="0" y="0" width="1080" height="46" fill="#d9b04a" stroke={INK} strokeWidth="6" />
          <rect x="0" y="960" width="1080" height="220" fill="#4a1520" />
          <rect x="0" y="956" width="1080" height="12" fill="#d9b04a" />
          {[170, 910].map((px) => (
            <g key={px}>
              <rect x={px - 90} y="250" width="180" height="240" fill="#d9b04a" stroke={INK} strokeWidth="8" />
              <rect x={px - 70} y="270" width="140" height="200" fill="#2d3b5e" stroke={INK} strokeWidth="4" />
              <circle cx={px} cy="360" r="40" fill="#e6c9a0" />
            </g>
          ))}
          <g>
            <line x1="540" y1="46" x2="540" y2="150" stroke={INK} strokeWidth="6" />
            <ellipse cx="540" cy="170" rx="150" ry="30" fill="#d9b04a" stroke={INK} strokeWidth="6" />
            {[-110, -55, 0, 55, 110].map((o) => (
              <ellipse key={o} cx={540 + o} cy="204" rx="14" ry="22" fill="#ffe9a3" stroke={INK} strokeWidth="4" />
            ))}
          </g>
          <rect x="0" y="1180" width="1080" height="740" fill={ground} />
          <path d="M120 1230 L960 1230 L1040 1760 L40 1760 Z" fill="#8a1f33" stroke="#d9b04a" strokeWidth="10" opacity="0.9" />
          <path d="M170 1260 L910 1260 L976 1720 L104 1720 Z" fill="none" stroke="#d9b04a" strokeWidth="4" opacity="0.8" />
          {Array.from({ length: 9 }).map((_, i) => (
            <line key={i} x1="0" y1={1180 + i * 86} x2="1080" y2={1180 + i * 86} stroke="#4a2c18" strokeWidth="5" />
          ))}
        </>
      ) : (
        <>
          {kind === "night" && (
            <>
              <circle cx="840" cy="300" r="90" fill="#fff6cf" />
              {Array.from({ length: 28 }).map((_, i) => (
                <circle key={i} cx={(i * 197) % 1080} cy={(i * 131) % 700} r="3.5" fill="#fff" />
              ))}
            </>
          )}
          {kind === "dusk" && <circle cx="250" cy="980" r="150" fill="#ffd36e" />}
          {kind === "day" && (
            <>
              <Cloud x={100} y={260} />
              <Cloud x={700} y={420} s={1.3} drift={0.18} />
            </>
          )}
          {kind === "sea" ? (
            <Sea />
          ) : (
            <>
              {skyline && (
                <>
                  <g opacity="0.5"><Buildings y={1110} seed={seed + 7} tall={330} roof="#8e9db3" palette={["#b9c7d8", "#c4cfdc", "#aebfd4"]} night={false} /></g>
                  <Buildings y={1180} seed={seed} night={kind === "night"} />
                </>
              )}
              <rect x="0" y="1180" width="1080" height="740" fill={ground} />
              <rect x="0" y="1180" width="1080" height="26" fill={kind === "night" ? "#555a78" : "#d8d4c8"} stroke={INK} strokeWidth="5" />
              {Array.from({ length: 7 }).map((_, i) => (
                <rect key={i} x={i * 190 + 20} y="1560" width="110" height="16" fill="#f3e9b6" />
              ))}
              {skyline && <><Lamp x={46} y={1190} glow={kind !== "day"} /><Lamp x={1036} y={1190} glow={kind !== "day"} /></>}
              {(kind === "day" || kind === "dusk") && <Birds />}
            </>
          )}
        </>
      )}
    </svg>
  );
};

export const Cash: React.FC<{ x: number; y: number; rot?: number; s?: number }> = ({ x, y, rot = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x="-34" y="-18" width="68" height="36" rx="4" fill="#4fbf6b" stroke={INK} strokeWidth="5" />
    <circle cx="0" cy="0" r="10" fill="#2f8f4a" stroke={INK} strokeWidth="3" />
  </g>
);

/** Briefcase in a person's coordinates. open = full of cash. */
export const Case: React.FC<{ x: number; y: number; open?: boolean }> = ({ x, y, open }) => (
  <g transform={`translate(${x} ${y})`}>
    {open && (
      <>
        <Cash x={-18} y={-44} rot={-8} />
        <Cash x={16} y={-50} rot={6} />
        <Cash x={0} y={-62} rot={-2} />
      </>
    )}
    <path d="M-24 -4 Q-24 -34 0 -34 Q24 -34 24 -4" fill="none" stroke={INK} strokeWidth="8" />
    <rect x="-58" y="-6" width="116" height="78" rx="10" fill="#8a5a2b" stroke={INK} strokeWidth="6" />
    <rect x="-10" y="18" width="20" height="16" rx="3" fill="#f2c230" stroke={INK} strokeWidth="3" />
  </g>
);

export const Badge: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M0 -34 L30 -22 L30 10 Q30 34 0 44 Q-30 34 -30 10 L-30 -22 Z" fill="#f2c230" stroke={INK} strokeWidth="5" />
    <text x="0" y="12" fontSize="34" fontWeight="900" textAnchor="middle" fill={INK}>★</text>
  </g>
);

/** A coin / dollar sign that falls down the screen. */
export const FallingCoin: React.FC<{ x: number; from: number; speed?: number; size?: number }> = ({ x, from, speed = 9, size = 54 }) => {
  const frame = useCurrentFrame();
  const t = Math.max(0, frame - from);
  const y = -80 + ((t * speed) % 1500);
  return (
    <g transform={`translate(${x} ${y}) rotate(${t * 4})`} opacity={interpolate(t, [0, 3], [0, 1], { extrapolateRight: "clamp" })}>
      <circle r={size} fill="#f2c230" stroke={INK} strokeWidth="6" />
      <text y={size * 0.34} fontSize={size * 1.1} fontWeight="900" textAnchor="middle" fill={INK}>$</text>
    </g>
  );
};

export const Train: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const frame = useCurrentFrame();
  const puff = (i: number) => {
    const t = (frame * 2 + i * 40) % 160;
    return <circle key={i} cx={-300 - t * 1.4} cy={-300 - t * 0.9} r={30 + t * 0.35} fill="#fff" opacity={1 - t / 170} />;
  };
  return (
    <g transform={`translate(${x} ${y})`}>
      {[0, 1, 2, 3].map(puff)}
      <rect x="-420" y="-260" width="420" height="230" rx="16" fill="#b8312f" stroke={INK} strokeWidth="8" />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={-390 + i * 130} y="-230" width="100" height="90" rx="10" fill="#bfe3f5" stroke={INK} strokeWidth="6" />
      ))}
      <rect x="0" y="-210" width="170" height="180" rx="14" fill="#2b2b2b" stroke={INK} strokeWidth="8" />
      <rect x="40" y="-330" width="46" height="130" fill="#2b2b2b" stroke={INK} strokeWidth="8" />
      {[-340, -220, -100, 60, 130].map((cx) => (
        <g key={cx} transform={`translate(${cx} -26) rotate(${frame * 8})`}>
          <circle r="44" fill="#333" stroke={INK} strokeWidth="7" />
          <line x1="-44" y1="0" x2="44" y2="0" stroke="#999" strokeWidth="6" />
        </g>
      ))}
    </g>
  );
};

/** Full-frame SVG layer for drawing props in frame coordinates (1080 x 1920). */
export const Layer: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: "absolute", inset: 0 }} width="1080" height="1920" viewBox="0 0 1080 1920">
    {children}
  </svg>
);

const Sea: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <rect x="0" y="1180" width="1080" height="740" fill="#2c7fb8" />
      <rect x="0" y="1180" width="1080" height="24" fill="#1b4f7a" />
      {Array.from({ length: 6 }).map((_, i) => (
        <path key={i} d={`M-100 ${1260 + i * 110} q 60 -30 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0`} transform={`translate(${((f * (1.4 + i * 0.3)) % 120) * (i % 2 ? 1 : -1)} 0)`} fill="none" stroke="#a9d8f0" strokeWidth="8" strokeLinecap="round" opacity="0.8" />
      ))}
    </>
  );
};

export const Newspaper: React.FC<{ x: number; y: number; rot?: number; s?: number; title: string; lines: string[] }> = ({ x, y, rot = -3, s = 1, title, lines }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x="-360" y="-250" width="720" height="500" rx="10" fill="#efe6cf" stroke={INK} strokeWidth="8" />
    <text x="0" y="-180" fontSize="58" fontWeight="900" textAnchor="middle" fill={INK}>{title}</text>
    <line x1="-320" y1="-150" x2="320" y2="-150" stroke={INK} strokeWidth="6" />
    {lines.map((l, i) => (
      <text key={i} x="0" y={-70 + i * 84} fontSize="68" fontWeight="900" textAnchor="middle" fill="#c4281f">{l}</text>
    ))}
    {[110, 150, 190].map((yy) => (
      <line key={yy} x1="-320" y1={yy} x2={yy === 190 ? 100 : 320} y2={yy} stroke="#9a9078" strokeWidth="9" strokeLinecap="round" />
    ))}
  </g>
);

export const Ship: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const f = useCurrentFrame();
  const bob = Math.sin(f / 9) * 8;
  return (
    <g transform={`translate(${x} ${y + bob}) rotate(${Math.sin(f / 12) * 2})`}>
      <path d="M-300 -90 L300 -90 L230 40 L-230 40 Z" fill="#b8312f" stroke={INK} strokeWidth="8" strokeLinejoin="round" />
      <rect x="-220" y="-230" width="380" height="140" fill="#f4efe2" stroke={INK} strokeWidth="8" />
      {[-170, -90, -10, 70, 120].map((wx) => (<circle key={wx} cx={wx} cy="-160" r="22" fill="#bfe3f5" stroke={INK} strokeWidth="5" />))}
      <rect x="-40" y="-340" width="90" height="112" fill="#222" stroke={INK} strokeWidth="8" />
      <rect x="-40" y="-300" width="90" height="22" fill="#f2c230" />
      <circle cx="10" cy={-380 - (f * 2) % 60} r={28 + ((f * 2) % 60) / 3} fill="#fff" opacity={0.7} />
      <line x1="200" y1="-90" x2="200" y2="-330" stroke={INK} strokeWidth="8" />
      <g transform="translate(200 -330)">
        <rect x="0" y="0" width="170" height="100" fill="#fff" stroke={INK} strokeWidth="5" />
        {[0, 1, 2, 3].map((i) => (<rect key={i} x="0" y={i * 25 + 6} width="170" height="12" fill="#d6281f" />))}
        <rect x="0" y="0" width="72" height="56" fill="#2b4a9a" />
      </g>
    </g>
  );
};

export const Emote: React.FC<{ kind: "!" | "?" | "idea" | "sweat"; x: number; y: number; at?: number; size?: number }> = ({ kind, x, y, at = 0, size = 1 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < at) return null;
  const p = spring({ frame: f - at, fps, config: { damping: 9, stiffness: 170 } });
  const wob = Math.sin(f / 4) * 5;
  return (
    <g transform={`translate(${x} ${y + wob}) scale(${p * size})`}>
      {(kind === "!" || kind === "?") && (
        <text x="0" y="50" fontSize="170" fontWeight="900" textAnchor="middle" fill={kind === "!" ? "#ff3b30" : "#3b82f6"} stroke={INK} strokeWidth="12" paintOrder="stroke">{kind}</text>
      )}
      {kind === "idea" && (
        <g>
          {[-60, -30, 0, 30, 60].map((a) => (<line key={a} x1={Math.sin((a * Math.PI) / 180) * 70} y1={-Math.cos((a * Math.PI) / 180) * 70} x2={Math.sin((a * Math.PI) / 180) * 105} y2={-Math.cos((a * Math.PI) / 180) * 105} stroke="#f2c230" strokeWidth="9" strokeLinecap="round" />))}
          <circle cx="0" cy="0" r="52" fill="#ffe36a" stroke={INK} strokeWidth="8" />
          <rect x="-24" y="44" width="48" height="34" rx="6" fill="#bbb" stroke={INK} strokeWidth="6" />
        </g>
      )}
      {kind === "sweat" && (
        <g>
          {[-40, 10, 60].map((dx, i) => (<path key={dx} d={`M${dx} ${i * 18} q-20 34 0 46 q20 -12 0 -46 Z`} fill="#6ec1ff" stroke={INK} strokeWidth="5" />))}
        </g>
      )}
    </g>
  );
};

export const SpeedLines: React.FC<{ x?: number; y?: number; color?: string; opacity?: number; n?: number }> = ({ x = 540, y = 700, color = "#ffffff", opacity = 0.28, n = 30 }) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y}) rotate(${f * 0.7})`} opacity={opacity}>
      {Array.from({ length: n }).map((_, i) => {
        const a = (i / n) * Math.PI * 2;
        const w = ((Math.PI * 2) / n) * 0.42;
        const R = 1800;
        return <polygon key={i} points={`0,0 ${Math.cos(a - w) * R},${Math.sin(a - w) * R} ${Math.cos(a + w) * R},${Math.sin(a + w) * R}`} fill={color} />;
      })}
    </g>
  );
};

export const Stamp: React.FC<{ at: number; x?: number; y: number; text: string; color?: string; size?: number }> = ({ at, x = 540, y, text, color = "#d6281f", size = 150 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const s = interpolate(f - at, [0, 5], [3.2, 1], { extrapolateRight: "clamp" });
  const w = Math.min(880, text.length * size * 0.72 + 90);
  const fs = Math.min(size, (w - 90) / Math.max(1, text.length * 0.76));
  return (
    <g transform={`translate(${x} ${y}) rotate(-10) scale(${s})`} opacity={interpolate(f - at, [0, 3], [0, 1], { extrapolateRight: "clamp" })}>
      <rect x={-w / 2} y={-size * 0.62} width={w} height={size * 1.24} rx="24" fill="rgba(255,255,255,0.88)" stroke={color} strokeWidth="16" />
      <text x="0" y={fs * 0.36} fontSize={fs} fontWeight="900" textAnchor="middle" fill={color}>{text}</text>
    </g>
  );
};

export const Sparkle: React.FC<{ x: number; y: number; s?: number; at?: number }> = ({ x, y, s = 1, at = 0 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const k = (0.75 + 0.25 * Math.sin((f - at) / 2.5)) * s * interpolate(f - at, [0, 5], [0, 1], { extrapolateRight: "clamp" });
  return (
    <g transform={`translate(${x} ${y}) scale(${k}) rotate(${(f - at) * 2})`}>
      <path d="M0 -44 Q7 -7 44 0 Q7 7 0 44 Q-7 7 -44 0 Q-7 -7 0 -44 Z" fill="#fff" stroke={INK} strokeWidth="4" />
    </g>
  );
};

export const Clock: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 80 }) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill="#fff" stroke={INK} strokeWidth="8" />
      <line x1="0" y1="0" x2="0" y2={-r * 0.7} stroke={INK} strokeWidth="8" strokeLinecap="round" transform={`rotate(${f * 14})`} />
      <line x1="0" y1="0" x2="0" y2={-r * 0.45} stroke={INK} strokeWidth="10" strokeLinecap="round" transform={`rotate(${f * 1.2})`} />
      <circle r="8" fill={INK} />
    </g>
  );
};

/** Money sack, in a person's coordinates. */
export const Sack: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-34 -62 Q0 -86 34 -62 L24 -40 Q70 -8 58 40 Q0 70 -58 40 Q-70 -8 -24 -40 Z" fill="#c9a24a" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
    <text x="0" y="28" fontSize="64" fontWeight="900" textAnchor="middle" fill="#2f8f4a" stroke={INK} strokeWidth="3">$</text>
  </g>
);

/** Things people hold (origin = the hand) and extra effects. */
export const Phone: React.FC = () => (
  <g transform="rotate(-12)"><rect x="-16" y="-52" width="32" height="64" rx="8" fill="#222" stroke={INK} strokeWidth="4" /><rect x="-11" y="-44" width="22" height="38" rx="3" fill="#7ad0ff" /></g>
);
export const Hammer: React.FC<{ a?: number }> = ({ a = 0 }) => (
  <g transform={`rotate(${a})`}><rect x="-7" y="-120" width="14" height="124" rx="5" fill="#8a5a2b" stroke={INK} strokeWidth="4" /><rect x="-38" y="-148" width="76" height="40" rx="8" fill="#9aa0ad" stroke={INK} strokeWidth="5" /></g>
);
export const Wrench: React.FC<{ a?: number }> = ({ a = 0 }) => (
  <g transform={`rotate(${a})`}><rect x="-8" y="-120" width="16" height="124" rx="6" fill="#b8bdc8" stroke={INK} strokeWidth="4" /><circle cx="0" cy="-130" r="26" fill="#b8bdc8" stroke={INK} strokeWidth="5" /><rect x="-10" y="-160" width="20" height="26" fill="#ecdcb8" /></g>
);
export const StampTool: React.FC<{ a?: number }> = ({ a = 0 }) => (
  <g transform={`rotate(${a})`}><rect x="-13" y="-100" width="26" height="104" rx="12" fill="#8a5a2b" stroke={INK} strokeWidth="5" /><rect x="-52" y="-146" width="104" height="48" rx="8" fill="#d6281f" stroke={INK} strokeWidth="5" /></g>
);
export const Envelope: React.FC = () => (
  <g transform="rotate(-8)"><rect x="-34" y="-24" width="68" height="46" rx="4" fill="#fffaf0" stroke={INK} strokeWidth="4" /><path d="M-34 -24 L0 4 L34 -24" fill="none" stroke={INK} strokeWidth="4" /><circle cx="0" cy="4" r="8" fill="#d6281f" stroke={INK} strokeWidth="3" /></g>
);
export const Megaphone: React.FC = () => (
  <g><path d="M-6 -16 L-6 16 L96 52 L96 -52 Z" fill="#e8b02b" stroke={INK} strokeWidth="5" strokeLinejoin="round" /><rect x="-30" y="-14" width="26" height="28" rx="6" fill="#444" stroke={INK} strokeWidth="4" /></g>
);
export const Baguette: React.FC<{ a?: number }> = ({ a = 0 }) => (
  <g transform={`rotate(${a})`}><rect x="-70" y="-14" width="140" height="28" rx="14" fill="#e0aa5a" stroke={INK} strokeWidth="5" />{[-40, -10, 20].map((x) => (<line key={x} x1={x} y1="-10" x2={x + 12} y2="10" stroke="#a8742f" strokeWidth="4" strokeLinecap="round" />))}</g>
);
export const IdCard: React.FC<{ text: string }> = ({ text }) => (
  <g transform="rotate(-6)"><rect x="-70" y="-90" width="140" height="92" rx="8" fill="#fffaf0" stroke={INK} strokeWidth="5" /><circle cx="-34" cy="-58" r="18" fill="#f2c230" stroke={INK} strokeWidth="3" /><text x="18" y="-46" fontSize="17" fontWeight="900" textAnchor="middle" fill="#d6281f" transform="rotate(-4)">{text}</text><line x1="-52" y1="-18" x2="52" y2="-18" stroke="#999" strokeWidth="4" /></g>
);
export const Coat: React.FC = () => (
  <g transform="rotate(8)"><path d="M-46 -4 L46 -4 L58 150 L-58 150 Z" fill="#34384a" stroke={INK} strokeWidth="6" strokeLinejoin="round" /><path d="M-46 -4 L0 40 L46 -4" fill="none" stroke={INK} strokeWidth="5" /></g>
);

export const Pigeon: React.FC<{ x: number; y: number; s?: number; flip?: boolean; hat?: boolean; peck?: boolean; flap?: boolean; hold?: "baguette" | "cash" | "coin" | null; shh?: boolean }> = ({
  x, y, s = 1, flip, hat, peck, flap, hold, shh,
}) => {
  const f = useCurrentFrame();
  const bob = peck ? Math.max(0, Math.sin(f / 3.2)) * 16 : Math.sin(f / 6) * 2;
  const wing = flap ? Math.sin(f * 1.1) * 38 : 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      {!flap && <><line x1="-8" y1="-26" x2="-8" y2="0" stroke="#e8893a" strokeWidth="5" /><line x1="12" y1="-26" x2="12" y2="0" stroke="#e8893a" strokeWidth="5" /></>}
      <polygon points="-40,-56 -86,-70 -80,-40" fill="#7e879b" stroke={INK} strokeWidth="4" />
      <ellipse cx="0" cy="-52" rx="46" ry="32" fill="#9aa3b5" stroke={INK} strokeWidth="5" />
      <ellipse cx="-6" cy="-54" rx="30" ry="18" fill="#7e879b" stroke={INK} strokeWidth="4" transform={`rotate(${wing - 10} -6 -54)`} />
      <ellipse cx="34" cy="-72" rx="16" ry="14" fill="#8a5fa8" opacity="0.8" />
      <circle cx="42" cy={-86 + bob} r="21" fill="#aab3c6" stroke={INK} strokeWidth="5" />
      {hat && <g transform={`translate(0 ${bob})`}><rect x="30" y="-132" width="28" height="30" fill={INK} /><rect x="22" y="-108" width="44" height="8" rx="4" fill={INK} /></g>}
      <circle cx="50" cy={-91 + bob} r="6" fill="#fff" stroke={INK} strokeWidth="2" /><circle cx="52" cy={-91 + bob} r="3" fill={INK} />
      <path d={`M60 ${-86 + bob} L84 ${-81 + bob} L60 ${-77 + bob} Z`} fill="#f2a23a" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      {hold === "baguette" && <g transform={`translate(98 ${-82 + bob}) scale(0.5)`}><Baguette a={-6} /></g>}
      {hold === "cash" && <g transform={`translate(96 ${-82 + bob})`}><Cash x={0} y={0} rot={-20} s={0.8} /></g>}
      {hold === "coin" && <circle cx="92" cy={-80 + bob} r="12" fill="#f2c230" stroke={INK} strokeWidth="3" />}
      {shh && <path d={`M10 -48 Q40 -60 58 ${-78 + bob}`} stroke={INK} strokeWidth="9" strokeLinecap="round" fill="none" />}
    </g>
  );
};

export const Moth: React.FC<{ x: number; y: number; at: number }> = ({ x, y, at }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const t = f - at;
  const px = x + t * 3 + Math.sin(t / 3) * 30;
  const py = y - t * 4 - Math.abs(Math.sin(t / 5)) * 30;
  const w = Math.sin(t * 1.5) * 12;
  return (
    <g transform={`translate(${px} ${py})`}>
      <ellipse cx="-14" cy={-4 - w * 0.4} rx="16" ry={10 + w * 0.5} fill="#cfcfd6" stroke={INK} strokeWidth="3" />
      <ellipse cx="14" cy={-4 - w * 0.4} rx="16" ry={10 + w * 0.5} fill="#cfcfd6" stroke={INK} strokeWidth="3" />
      <ellipse cx="0" cy="2" rx="5" ry="12" fill="#6b5a4a" stroke={INK} strokeWidth="2" />
    </g>
  );
};

export const Ghost: React.FC<{ x: number; y: number; at: number }> = ({ x, y, at }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const t = f - at;
  return (
    <g transform={`translate(${x + Math.sin(t / 6) * 18} ${y - t * 3.4})`} opacity={Math.max(0, 0.9 - t / 70)}>
      <path d="M-40 40 L-40 -10 Q-40 -60 0 -60 Q40 -60 40 -10 L40 40 Q28 28 20 40 Q10 28 0 40 Q-10 28 -20 40 Q-28 28 -40 40 Z" fill="#fff" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
      <circle cx="-14" cy="-14" r="6" fill={INK} /><circle cx="14" cy="-14" r="6" fill={INK} /><ellipse cx="0" cy="10" rx="9" ry="12" fill={INK} />
    </g>
  );
};

export const Dizzy: React.FC<{ x: number; y: number; at: number }> = ({ x, y, at }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  return (
    <g transform={`translate(${x} ${y})`}>
      {[0, 1, 2].map((i) => {
        const a = (f * 0.18 + (i * Math.PI * 2) / 3);
        return <path key={i} transform={`translate(${Math.cos(a) * 70} ${Math.sin(a) * 18}) scale(0.5)`} d="M0 -30 L9 -9 L32 -9 L14 5 L21 28 L0 14 L-21 28 L-14 5 L-32 -9 L-9 -9 Z" fill="#ffd400" stroke={INK} strokeWidth="5" strokeLinejoin="round" />;
      })}
    </g>
  );
};

/** A comic impact star: put it on the exact frame and spot where two things touch. */
export const Impact: React.FC<{ x: number; y: number; at: number; s?: number; color?: string }> = ({ x, y, at, s = 1, color = "#ffd400" }) => {
  const f = useCurrentFrame();
  const t = f - at;
  if (t < 0 || t > 12) return null;
  const k = interpolate(t, [0, 3, 12], [0.2, 1.25, 1.0], { extrapolateRight: "clamp" }) * s;
  const pts = Array.from({ length: 16 }).map((_, i) => { const a = (i / 16) * Math.PI * 2; const r = i % 2 ? 46 : 96; return `${Math.cos(a) * r},${Math.sin(a) * r}`; }).join(" ");
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} opacity={interpolate(t, [6, 12], [1, 0], { extrapolateLeft: "clamp" })}>
      <polygon points={pts} fill={color} stroke={INK} strokeWidth="6" strokeLinejoin="round" />
      <polygon points={pts} fill="#fff" transform="scale(0.5)" opacity="0.9" />
    </g>
  );
};

export const Dust: React.FC<{ x: number; y: number; at: number; s?: number }> = ({ x, y, at, s = 1 }) => {
  const f = useCurrentFrame();
  const t = f - at;
  if (t < 0 || t > 22) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={1 - t / 22}>
      {[-1, 1].map((d) => [0, 1].map((i) => (
        <circle key={`${d}${i}`} cx={d * (20 + t * (3 + i * 1.5))} cy={-10 - t * 0.9 - i * 14} r={14 + t * 1.1 + i * 6} fill="#efe6d0" stroke={INK} strokeWidth="3" />
      )))}
    </g>
  );
};

export const Poof: React.FC<{ x: number; y: number; at: number }> = ({ x, y, at }) => {
  const f = useCurrentFrame();
  const t = f - at;
  if (t < 0 || t > 30) return null;
  return (
    <g transform={`translate(${x} ${y})`} opacity={1 - t / 34}>
      {[[-50, 0, 70], [50, -10, 80], [0, -60, 90], [-30, 50, 60], [40, 50, 66]].map(([dx, dy, r], i) => (
        <circle key={i} cx={dx * (0.6 + t / 14)} cy={dy * (0.6 + t / 14)} r={r * (0.4 + t / 20)} fill="#fff" stroke={INK} strokeWidth="5" />
      ))}
    </g>
  );
};

export const Tears: React.FC<{ x: number; y: number; at: number; gap?: number; s?: number }> = ({ x, y, at, gap = 56, s = 1 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const t = f - at;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[-gap, gap].map((dx, i) => (
        <g key={i}>
          <rect x={dx - 9} y="0" width="18" height={Math.min(170, t * 9)} rx="9" fill="#6ec1ff" stroke={INK} strokeWidth="4" opacity="0.9" />
          <circle cx={dx} cy={Math.min(170, t * 9) + ((t * 6) % 40)} r="9" fill="#6ec1ff" stroke={INK} strokeWidth="3" />
        </g>
      ))}
    </g>
  );
};

export const Invoice: React.FC<{ x: number; y: number; at: number; text: string }> = ({ x, y, at, text }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const t = f - at;
  const yy = y - Math.max(0, 500 - t * 70);
  return (
    <g transform={`translate(${x} ${yy}) rotate(${Math.sin(t / 3) * 6})`}>
      <rect x="-150" y="-110" width="300" height="220" rx="8" fill="#fffaf0" stroke={INK} strokeWidth="6" />
      <text x="0" y="-60" fontSize="34" fontWeight="900" textAnchor="middle" fill={INK}>INVOICE</text>
      <text x="0" y="30" fontSize="58" fontWeight="900" textAnchor="middle" fill="#d6281f">{text}</text>
    </g>
  );
};

// ---------- decoration that makes the scenes feel full ----------
export const Bunting: React.FC<{ y?: number }> = ({ y = 70 }) => {
  const f = useCurrentFrame();
  const cols = ["#ff5a5f", "#ffc83d", "#3ddc97", "#4aa3ff", "#c77dff"];
  const pts = Array.from({ length: 17 }).map((_, i) => {
    const t = (i + 0.5) / 17;
    return { x: 2 * (1 - t) * t * 540 + t * t * 1080, y: (1 - t) * (1 - t) * y + 2 * (1 - t) * t * (y + 150) + t * t * y, i };
  });
  return (
    <g>
      <path d={`M0 ${y} Q540 ${y + 150} 1080 ${y}`} fill="none" stroke="#2a2f3a" strokeWidth="5" />
      {pts.map((p) => (
        <polygon key={p.i} points="-24,0 24,0 0,58" transform={`translate(${p.x} ${p.y}) rotate(${Math.sin(f / 9 + p.i) * 6})`} fill={cols[p.i % cols.length]} stroke="#161616" strokeWidth="4" strokeLinejoin="round" />
      ))}
    </g>
  );
};

export const Balloon: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y + Math.sin(f / 22) * 14}) scale(${s})`}>
      <ellipse cx="0" cy="0" rx="78" ry="92" fill="#ff6b6b" stroke="#161616" strokeWidth="6" />
      <path d="M-30 -86 Q-52 0 -22 88 M30 -86 Q52 0 22 88" fill="none" stroke="#ffd84a" strokeWidth="16" />
      <line x1="-40" y1="86" x2="-22" y2="140" stroke="#161616" strokeWidth="4" /><line x1="40" y1="86" x2="22" y2="140" stroke="#161616" strokeWidth="4" />
      <rect x="-26" y="138" width="52" height="34" rx="6" fill="#8a5a2b" stroke="#161616" strokeWidth="5" />
    </g>
  );
};

export const Bush: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx="-44" cy="-34" r="44" fill="#4f9d3f" stroke="#161616" strokeWidth="5" /><circle cx="34" cy="-40" r="52" fill="#5db04a" stroke="#161616" strokeWidth="5" /><circle cx="-4" cy="-62" r="46" fill="#6cc356" stroke="#161616" strokeWidth="5" />
    {[[-40, -40], [20, -70], [50, -30], [-8, -24]].map(([a, b], i) => (<circle key={i} cx={a} cy={b} r="7" fill={["#ff8fab", "#ffe066", "#fff", "#ff8fab"][i]} stroke="#161616" strokeWidth="2" />))}
  </g>
);

export const Plant: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-40 -90 L40 -90 L30 0 L-30 0 Z" fill="#c4683b" stroke="#161616" strokeWidth="5" strokeLinejoin="round" />
    {[-60, -30, 0, 30, 60].map((a) => (<ellipse key={a} cx={Math.sin((a * Math.PI) / 180) * 70} cy={-150 - Math.cos((a * Math.PI) / 180) * 40} rx="22" ry="62" transform={`rotate(${a} ${Math.sin((a * Math.PI) / 180) * 70} ${-150 - Math.cos((a * Math.PI) / 180) * 40})`} fill="#3f9a4a" stroke="#161616" strokeWidth="4" />))}
  </g>
);

export const Curtain: React.FC<{ side: "left" | "right" }> = ({ side }) => {
  const sx = side === "left" ? 1 : -1;
  const ox = side === "left" ? 0 : 1080;
  return (
    <g transform={`translate(${ox} 0) scale(${sx} 1)`}>
      <path d="M0 0 L170 0 Q120 300 150 640 Q170 900 120 1180 L0 1180 Z" fill="#8a1f33" stroke="#161616" strokeWidth="6" />
      {[40, 80, 120].map((x, i) => (<path key={x} d={`M${x} 0 Q${x - 20 + i * 8} 600 ${x + 6} 1180`} fill="none" stroke="#6a1526" strokeWidth="6" />))}
      <path d="M0 640 Q90 700 150 640" fill="none" stroke="#d9b04a" strokeWidth="14" strokeLinecap="round" />
      <circle cx="150" cy="640" r="16" fill="#d9b04a" stroke="#161616" strokeWidth="4" />
    </g>
  );
};

/** Floating specks of light: makes every scene feel alive. */
export const Motes: React.FC<{ color?: string; n?: number }> = ({ color = "#fff3b0", n = 24 }) => {
  const f = useCurrentFrame();
  return (
    <g fill={color}>
      {Array.from({ length: n }).map((_, i) => {
        const x = (i * 137 + f * (0.3 + (i % 3) * 0.25)) % 1080;
        const y = 1700 - ((i * 211 + f * (0.7 + (i % 4) * 0.35)) % 1500);
        return <circle key={i} cx={x} cy={y} r={2 + (i % 3)} opacity={0.25 + 0.35 * Math.abs(Math.sin(f / 14 + i))} />;
      })}
    </g>
  );
};

const Cobbles: React.FC = () => (
  <g opacity="0.55">
    <defs>
      <pattern id="cobbles" width="64" height="36" patternUnits="userSpaceOnUse">
        <path d="M0 0H64M0 18H64M32 18V36M0 0V18" stroke="rgba(0,0,0,0.22)" strokeWidth="3" fill="none" />
        <rect x="4" y="4" width="22" height="9" rx="4" fill="rgba(255,255,255,0.07)" /><rect x="36" y="22" width="22" height="9" rx="4" fill="rgba(255,255,255,0.07)" />
      </pattern>
    </defs>
    <rect x="0" y="1210" width="1080" height="710" fill="url(#cobbles)" />
  </g>
);

export const Backdrop: React.FC<{ kind?: BackKind; seed?: number; skyline?: boolean }> = (p) => {
  const kind = p.kind ?? "day";
  const skyline = p.skyline ?? true;
  return (
    <>
      <BackdropBase {...p} />
      <svg style={{ position: "absolute", inset: 0 }} width="1080" height="1920" viewBox="0 0 1080 1920">
        {kind === "hotel" && (
          <>
            <polygon points="470,190 610,190 860,1180 220,1180" fill="#ffe9a3" opacity="0.1" />
            <Curtain side="left" /><Curtain side="right" />
            <Plant x={90} y={1290} s={1.1} /><Plant x={990} y={1290} s={1.1} />
          </>
        )}
        {kind === "sea" && <Birds y={420} />}
        {kind !== "hotel" && kind !== "sea" && (
          <>
            <Cobbles />
            {(kind === "day" || kind === "dusk") && <Bunting y={64} />}
            {skyline && <><Bush x={70} y={1215} s={1.1} /><Bush x={1015} y={1215} s={1.2} /></>}
            {kind === "day" && skyline && <Balloon x={930} y={640} s={0.7} />}
          </>
        )}
        <Motes color={kind === "night" ? "#cfe0ff" : "#fff3b0"} />
      </svg>
    </>
  );
};
