// "He sold the Eiffel Tower. Twice."  Every spoken action is SHOWN with real contact:
// stamps hit, cash goes from one hand into another, a hammer hits a sign, a pigeon snatches a baguette...
// One component, two languages: words, anchors and texts come from story.en.json / story.hi.json.
import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import {
  Backdrop, Badge, Baguette, Burst, Case, Cash, Clock, Coat, Dizzy, Dust, Eiffel, Emote, Envelope, FallingCoin, Ghost, Hammer,
  IdCard, Impact, Invoice, Layer, Megaphone, Moth, Newspaper, Person, Phone, Pigeon, Poof, Sack, Ship, Shot, Sparkle,
  SpeedLines, Stamp, StampTool, Tears, Train, Vignette, Wrench,
} from "../../cartoon";
import { brand as defaultBrand } from "../../brand";
import { ReelFrame, type ReelProps } from "../../components";
import { timing, type Word } from "../../timing";

export type Cfg = { cuts: (null | [string, number])[]; a: Record<string, [string, number]>; t: Record<string, string> };

type Pt = [number, number];
type PersonProps = React.ComponentProps<typeof Person>;
type PP = Partial<PersonProps>;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpPt = (a: Pt, b: Pt, t: number): Pt => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
const ramp = (f: number, a: number, b: number) => Math.max(0, Math.min(1, (f - a) / (b - a)));
const toLocal = (px: number, py: number, x: number, y: number, s: number, flip?: boolean): Pt => [((flip ? -1 : 1) * (px - x)) / s, (py - y) / s];
const toFrame = (p: Pt, x: number, y: number, s: number, flip?: boolean): Pt => [x + (flip ? -1 : 1) * p[0] * s, y + p[1] * s];

const SUIT = "#34384a";
const PANTS = "#232634";
const RED = "#b3262b";
const SHIRT = "#f4f1e8";
const REST: Pt = [92, -190];

const Lustig: React.FC<PersonProps> = (p) => <Person hat="top" stache tie={RED} body={SUIT} pants={PANTS} mood="sly" {...p} />;
const Poisson: React.FC<PersonProps> = (p) => <Person hat="bowler" body="#6b4a2a" pants={PANTS} {...p} />;
const Capone: React.FC<PersonProps> = (p) => <Person hat="fedora" cigar body="#2d2d35" pants="#1c1c22" tie="#d6c24a" {...p} />;

type Kind = "cash" | "case" | "sack" | "envelope" | null;
const Item: React.FC<{ k: Kind }> = ({ k }) =>
  k === "cash" ? <Cash x={0} y={-6} s={1.7} /> : k === "case" ? <Case x={0} y={-34} open /> : k === "sack" ? <Sack x={0} y={-34} s={0.9} /> : k === "envelope" ? <Envelope /> : null;

/** A strike that lands exactly on frame `hit`: raise, smash, recoil. */
const swing = (f: number, hit: number, raised: Pt, target: Pt) => {
  const t = f - hit;
  if (t < -14) return { hand: REST, ang: 0 };
  if (t < -6) { const k = ramp(f, hit - 14, hit - 6); return { hand: lerpPt(REST, raised, k), ang: lerp(0, -50, k) }; }
  if (t <= 0) { const k = ramp(f, hit - 6, hit); return { hand: lerpPt(raised, target, k * k), ang: lerp(-50, 95, k) }; }
  const k = ramp(f, hit, hit + 10);
  return { hand: lerpPt(target, REST, k), ang: lerp(95, 0, k) };
};

/** Person swinging a tool at a spot on screen. Frame `hits[i]` is the moment of contact. */
const Striker: React.FC<{ x: number; y: number; s: number; flip?: boolean; hits: number[]; target: Pt; tool: "hammer" | "stamp" | "wrench"; who?: "lustig" | "plain"; person?: PP }> = ({
  x, y, s, flip, hits, target, tool, who = "lustig", person,
}) => {
  const f = useCurrentFrame();
  const h = hits.find((v) => f <= v + 10) ?? hits[hits.length - 1];
  const tl = toLocal(target[0], target[1], x, y, s, flip);
  const { hand, ang } = swing(f, h, [96, -450], [tl[0] - 135, tl[1] - 10]);
  const held = tool === "hammer" ? <Hammer a={ang} /> : tool === "stamp" ? <StampTool a={ang} /> : <Wrench a={ang} />;
  const C = who === "lustig" ? Lustig : Person;
  return <C x={x} y={y} scale={s} flip={flip} handR={hand} holdR={held} {...(person as object)} />;
};

/** Two people exchange something: both arms reach, the item changes hands exactly at the touch. */
const Exchange: React.FC<{
  at: number; gx: number; rx: number; y: number; s: number; item: Kind; giver: React.ComponentType<PersonProps>; receiver: React.ComponentType<PersonProps>;
  gp?: PP; rp?: PP; early?: boolean; fast?: boolean; shake?: boolean; rxTo?: number; recvHand?: (f: number, c: number) => Pt | undefined; dropAt?: number; impact?: string;
}> = ({ at, gx, rx, y, s, item, giver: G, receiver: R, gp, rp, early, fast, shake, rxTo, recvHand, dropAt, impact }) => {
  const f = useCurrentFrame();
  const dur = fast ? 6 : 9;
  const c = at + dur + 4;
  const hx = Math.min(185, (rx - gx) / (2 * s));
  const meet: Pt = [hx, -240];
  const reachG = ramp(f, at, at + dur) * (1 - ramp(f, c + 6, c + 18));
  const reachR = (early ? ramp(f, at - 16, at - 4) : ramp(f, at + 3, at + dur + 3)) * (1 - ramp(f, c + 8, c + 20));
  const wob = shake && f > c && f < c + 16 ? Math.sin((f - c) * 1.7) * 14 : 0;
  const gh = lerpPt(REST, [meet[0], meet[1] + wob], reachG);
  let rh = lerpPt(REST, [meet[0], meet[1] + wob], reachR);
  const ov = recvHand?.(f, c);
  if (ov) rh = ov;
  const rxNow = rxTo !== undefined ? lerp(rx, rxTo, ramp(f, c + 24, c + 46)) : rx;
  const fade = rxTo !== undefined ? 1 - ramp(f, c + 40, c + 50) : 1;
  const dropped = dropAt !== undefined && f >= dropAt;
  const [cx, cy] = [(gx + rx) / 2, y + meet[1] * s];
  return (
    <>
      <G x={gx} y={y} scale={s} handR={gh} holdR={f < c ? <Item k={item} /> : undefined} {...(gp as object)} />
      <R x={rxNow} y={y} scale={s} flip handR={rh} holdR={f >= c && !dropped ? <Item k={item} /> : undefined} opacity={fade} {...(rp as object)} />
      <Layer>
        <Impact x={cx} y={cy} at={c} s={0.8} />
        {impact && <Sparkle x={cx} y={cy - 70} at={c + 2} s={0.9} />}
        {dropped && item === "sack" && <g transform={`translate(${rx - 92 * s} ${Math.min(y - 20, y - 190 * s + (f - dropAt!) ** 2 * 3)})`}><Sack x={0} y={0} s={1.1} /></g>}
      </Layer>
    </>
  );
};

const dealerColors = ["#6b4a2a", "#3f6a4f", "#7a3b3b", "#4a5f86", "#8a6a2a", "#5a3f7a"];

/** Four dealers standing in the hotel lobby. The last one can faint (ghost leaves his body, stars circle his head). */
const Lobby: React.FC<{ gaspAt?: number; faintAt?: number; covers?: boolean; sold?: boolean }> = ({ gaspAt, faintAt, covers, sold }) => {
  const f = useCurrentFrame();
  const shocked = gaspAt !== undefined && f >= gaspAt;
  return (
    <>
      <Backdrop kind="hotel" />
      {[0, 1, 2, 3].map((i) => {
        const victim = faintAt !== undefined && i === 3;
        const rot = victim ? -interpolate(f, [faintAt!, faintAt! + 9, faintAt! + 13], [0, 98, 90], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
        const mood = victim && f >= faintAt! ? "shock" : shocked ? "shock" : sold ? "greedy" : "smile";
        return <Person key={i} x={130 + i * 273} y={1400} scale={0.85} hat={i % 2 ? "bowler" : "hair"} hair="#2a2018" body={dealerColors[i]} mood={mood} rot={rot} arms={covers && !victim ? "up" : shocked && !victim ? "shrug" : "down"} />;
      })}
      {faintAt !== undefined && (
        <Layer>
          <Ghost x={949} y={1010} at={faintAt + 6} />
          <Impact x={620} y={1400} at={faintAt + 9} s={1.0} />
          <Dust x={620} y={1410} at={faintAt + 9} s={1.2} />
          <Dizzy x={620} y={1300} at={faintAt + 11} />
        </Layer>
      )}
    </>
  );
};

const TrainRide: React.FC<{ from: number; to: number }> = ({ from, to }) => {
  const f = useCurrentFrame();
  const x = interpolate(f, [from, to], [-250, 1500], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <>
      <Layer>
        <rect x="0" y="1170" width="1080" height="16" fill="#111" />
        <Train x={x} y={1170} />
        {Array.from({ length: 8 }).map((_, i) => (<Cash key={i} x={x - 380 - ((f * 14 + i * 90) % 700)} y={880 - ((f * 5 + i * 60) % 260)} rot={f * 9 + i * 40} s={0.9} />))}
      </Layer>
      <Lustig x={x - 345} y={1175} scale={0.55} mood="smile" arms="wave" />
      <Layer><Pigeon x={x - 240} y={912} s={0.8} hat /></Layer>
    </>
  );
};

const Siren: React.FC = () => {
  const f = useCurrentFrame();
  const on = Math.floor(f / 6) % 2 === 0;
  return (<Layer><circle cx="150" cy="150" r="120" fill={on ? "#ff3b30" : "#40201f"} opacity="0.85" /><circle cx="930" cy="150" r="120" fill={on ? "#2a2f55" : "#3b82f6"} opacity="0.85" /></Layer>);
};

/** Tower that sways, loses bolts when hit and drops them with a bounce. */
const Tower: React.FC<{ x: number; hits: number[]; target: Pt; color?: string }> = ({ x, hits, target, color = "#8a4b2a" }) => {
  const f = useCurrentFrame();
  return (
    <Layer>
      <g transform={`rotate(${Math.sin(f / 5) * 1.4} ${x} 1190)`}><Eiffel x={x} y={1190} h={1000} color={color} /></g>
      {hits.map((h, i) => {
        const t = f - h;
        if (t < 0) return null;
        const px = target[0] + t * (6 + i * 3);
        const py = Math.min(1180, target[1] - 120 * Math.sin(Math.min(1, t / 10) * Math.PI / 2) + 0.9 * t * t);
        return <g key={i}><circle cx={px} cy={py} r="16" fill="#8f96a3" stroke="#161616" strokeWidth="5" />{py >= 1175 && <Dust x={px} y={1185} at={h + Math.ceil(Math.sqrt(Math.max(1, (1180 - target[1] + 120) / 0.9)))} s={0.7} />}</g>;
      })}
    </Layer>
  );
};

export const Story: React.FC<ReelProps & { id: string; words: Word[]; cfg: Cfg; lang?: "en" | "hi" }> = ({ id, words, cfg, lang = "en", brand, ...props }) => {
  const f = useCurrentFrame();
  const tm = timing(words);
  const A = (k: [string, number]) => tm.atText(k[0], 0, k[1]);
  const S = (i: number) => (cfg.cuts[i] ? A(cfg.cuts[i]!) : 0);
  const X = (name: string) => A(cfg.a[name]);
  const end = tm.duration();
  const T = cfg.t;
  const sh = (i: number) => ({ from: S(i), to: i + 1 < cfg.cuts.length ? S(i + 1) : end });
  const fr = (i: number, k: number) => Math.round(S(i) + k * (sh(i).to - sh(i).from));
  const b = brand ?? (lang === "hi" ? { ...defaultBrand, font: "Devanagari" as const } : defaultBrand);

  // ---------- frames of the key contacts ----------
  const hit0 = Math.max(10, fr(0, 0.34));
  const hit1 = fr(1, 0.3);
  const pocketF = fr(2, 0.35);
  const conF = X("con"), readsF = X("reads");
  const baguetteF = Math.round(S(3) + 0.55 * (conF - S(3)));
  const wrench = [fr(4, 0.22), fr(4, 0.4)];
  const snapF = fr(5, 0.32);
  const hammer = [fr(6, 0.3), fr(6, 0.5)];

  return (
    <ReelFrame id={id} words={words} avatar="none" captionStyle="word" sfx brand={b} {...props}>
      {/* 0  HOOK: the SOLD stamp hits the tower while the sign says NOT FOR SALE */}
      <Shot {...sh(0)} zoom={[1, 1.12]} origin="50% 72%" shakeAt={hit0}>
        <Backdrop kind="day" seed={5} />
        <Layer>
          <SpeedLines y={760} opacity={0.16} />
          <Eiffel x={640} y={1190} h={980} />
          <g transform="translate(890 1190)"><rect x="-8" y="-210" width="16" height="210" fill="#8a5a2b" stroke="#161616" strokeWidth="5" /><rect x="-120" y="-330" width="240" height="120" rx="12" fill="#fff" stroke="#161616" strokeWidth="7" /><text x="0" y="-258" fontSize="40" fontWeight="900" textAnchor="middle" fill="#d6281f">{T.notForSale}</text></g>
          <Pigeon x={f < hit0 ? 640 : 640 + (f - hit0) * 16} y={f < hit0 ? 222 : 222 - (f - hit0) * 12} s={0.7} flap={f >= hit0} />
        </Layer>
        <Striker x={250} y={1330} s={1.35} hits={[hit0]} target={[495, 1040]} tool="stamp" />
        <Layer><Stamp at={hit0} x={560} y={960} text={T.sold} size={120} /><Impact x={495} y={1040} at={hit0} /></Layer>
        <Person x={850} y={1330} scale={0.7} flip mood="smile" mood2="shock" switchAt={hit0 + 3} arms="down" body="#3f6a4f" hat="hair" hair="#2a2018" />
        <Burst at={-8} y={330} size={112} color="#fff">{T.hook1}</Burst>
      </Shot>

      {/* 1  TWICE: a second stamp hits the NOT FOR SALE sign */}
      <Shot {...sh(1)} zoom={[1, 1.1]} origin="50% 70%" shakeAt={hit1}>
        <Backdrop kind="day" seed={5} />
        <Layer>
          <Eiffel x={290} y={1190} h={950} />
          <Stamp at={0} x={260} y={1010} text={T.sold} size={90} />
          <g transform="translate(700 1190)"><rect x="-8" y="-210" width="16" height="210" fill="#8a5a2b" stroke="#161616" strokeWidth="5" /><rect x="-120" y="-330" width="240" height="120" rx="12" fill="#fff" stroke="#161616" strokeWidth="7" /><text x="0" y="-258" fontSize="40" fontWeight="900" textAnchor="middle" fill="#d6281f">{T.notForSale}</text></g>
          <Stamp at={hit1} x={730} y={930} text={T.sold} size={100} />
          <Impact x={700} y={930} at={hit1} />
          <Pigeon x={f < fr(1, 0.55) ? 1200 : lerp(1200, 930, ramp(f, fr(1, 0.55), fr(1, 0.8)))} y={f < fr(1, 0.55) ? 330 : lerp(330, 594, ramp(f, fr(1, 0.55), fr(1, 0.8)))} s={0.8} flip flap={f < fr(1, 0.82)} />
        </Layer>
        <Striker x={940} y={1330} s={1.35} flip hits={[hit1]} target={[730, 930]} tool="stamp" />
        <Burst at={S(1)} y={330} size={230} color="#ff4a2e" rot={-8}>{T.twice}</Burst>
      </Shot>

      {/* 2  never owned it: pockets turned out, a moth flies out, delayed shock */}
      <Shot {...sh(2)} zoom={[1, 1.1]} origin="50% 60%">
        <Backdrop kind="day" seed={7} />
        <Layer>
          <Eiffel x={540} y={1190} h={1000} color="#8a8f99" />
          <g transform="translate(540 700)"><line x1="0" y1="-160" x2="0" y2="-40" stroke="#161616" strokeWidth="6" /><rect x="-190" y="-40" width="380" height="110" rx="14" fill="#fffaf0" stroke="#161616" strokeWidth="7" /><text x="0" y="36" fontSize="50" fontWeight="900" textAnchor="middle" fill="#161616">{T.ownerParis}</text></g>
          <Moth x={672} y={1130} at={pocketF} />
        </Layer>
        <Lustig x={540} y={1410} scale={1.7} pockets handR={[80, -168]} handL={[-80, -168]} mood="smile" mood2="shock" switchAt={pocketF + 16} from={-500} at={S(2)} />
        <Layer><Emote kind="?" x={800} y={800} at={pocketF + 18} /></Layer>
        <Burst at={S(2)} y={350} size={130} color="#fff">{T.never}</Burst>
      </Shot>

      {/* 3a  Paris: a pigeon snatches a baguette; the owner notices much later */}
      <Shot from={S(3)} to={conF} zoom={[1, 1.1]} origin="50% 72%">
        <Backdrop kind="day" seed={4} />
        <Layer><Eiffel x={820} y={1190} h={760} color="#9a9fab" /></Layer>
        <Person x={300} y={1340} scale={1.0} hat="bowler" body="#6b4a2a" mood="smile" mood2="shock" switchAt={baguetteF + 20} tilt={-6} holdR={f < baguetteF ? <Baguette a={-72} /> : undefined} />
        <Person x={640} y={1340} scale={0.85} flip hat="hair" hair="#2a2018" body="#3f6a4f" mood="smile" tilt={-5} />
        <Layer>
          <Pigeon
            x={f < baguetteF ? lerp(1260, 396, ramp(f, S(3) + 6, baguetteF)) : 396 - (f - baguetteF) * 16}
            y={f < baguetteF ? lerp(760, 1185, ramp(f, S(3) + 6, baguetteF)) : 1185 - (f - baguetteF) * 14}
            s={0.8} flip flap hold={f >= baguetteF ? "baguette" : null}
          />
          <Impact x={396} y={1150} at={baguetteF} s={0.6} />
          <Emote kind="!" x={300} y={760} at={baguetteF + 20} size={0.9} />
        </Layer>
        <Burst at={S(3)} y={320} size={150} color="#fff">{T.paris}</Burst>
      </Shot>

      {/* 3b  con artist: he tips his hat and straightens his tie */}
      <Shot from={conF} to={readsF} zoom={[1, 1.1]} origin="50% 40%">
        <Backdrop kind="dusk" seed={2} skyline={false} />
        <Layer><SpeedLines y={760} color="#fff" opacity={0.2} /></Layer>
        <Lustig x={540} y={1720} scale={2.3} mood="sly" handR={lerpPt(REST, [86, -466], ramp(f, conF + 4, conF + 12))} handL={lerpPt([-64, -150], [16, -258], ramp(f, conF + 10, conF + 18))} />
        <Layer><Sparkle x={715} y={640} s={1.3} at={conF + 12} /><Impact x={738} y={520} at={conF + 12} s={0.5} /></Layer>
        <Burst at={conF} y={345} size={100} color="#fff">{T.vlName}</Burst>
        <Burst at={conF + 8} y={650} size={140} color="#ff4a2e">{T.conArtist}</Burst>
      </Shot>

      {/* 3c  he reads the paper with both hands and finally gets it */}
      <Shot from={readsF} to={S(4)} zoom={[1, 1.1]} origin="50% 55%">
        <Backdrop kind="day" seed={4} />
        <Lustig x={540} y={1640} scale={1.5} handR={[165, -222]} handL={[-165, -222]} lookDown tilt={5} mood="sly" mood2="shock" switchAt={readsF + 38} />
        <Layer><Newspaper x={540} y={1318} s={0.7} rot={0} title={T.newsTitle} lines={[T.news1, T.news2]} /><Emote kind="!" x={820} y={860} at={readsF + 40} size={0.9} /></Layer>
        <Burst at={readsF} y={350} size={120} color="#ff4a2e">{T.breaking}</Burst>
      </Shot>

      {/* 4  falling apart: wrench hits make bolts fly; the bill drops on the repairman */}
      <Shot {...sh(4)} zoom={[1, 1.1]} origin="50% 70%" shakeAt={wrench[0]}>
        <Backdrop kind="dusk" seed={6} skyline={false} />
        <Tower x={640} hits={wrench} target={[470, 1060]} />
        <Striker x={250} y={1330} s={1.25} hits={wrench} target={[470, 1060]} tool="wrench" who="plain" person={{ hat: "helmet", body: "#e08a2b", pants: PANTS, mood: "angry", mood2: "overreact", switchAt: X("fortune") + 8 }} />
        <Layer>
          {wrench.map((h, i) => <Impact key={i} x={470} y={1060} at={h} s={0.8} />)}
          <Invoice x={250} y={860} at={X("fortune")} text={T.bill} />
          <Ghost x={250} y={900} at={X("fortune") + 14} />
          {[560, 740, 900].map((x, i) => <FallingCoin key={x} x={x} from={X("fortune") + 6 + i * 3} />)}
        </Layer>
        <Burst at={S(4)} y={350} size={120} color="#ff4a2e">{T.falling}</Burst>
        <Burst at={X("fortune")} y={700} size={105} color="#FFD400">{T.fortune}</Burst>
      </Shot>

      {/* 5  brilliant idea: finger SNAP, bulb pops (the pigeon on his hat gets one too) */}
      <Shot {...sh(5)} zoom={[1, 1.1]} origin="50% 40%">
        <Backdrop kind="night" seed={8} />
        <Layer><SpeedLines y={650} color="#ffe36a" opacity={0.16} /></Layer>
        <Lustig x={540} y={1720} scale={2.3} mood="sly" handR={lerpPt(REST, [112, -408], ramp(f, snapF - 12, snapF - 3))} />
        <Layer>
          <Impact x={800} y={800} at={snapF} s={0.45} color="#fff" />
          <Emote kind="idea" x={560} y={410} at={snapF} size={1.5} />
          <Pigeon x={470} y={470} s={1.15} hat />
          <Emote kind="idea" x={690} y={330} at={snapF + 9} size={0.7} />
        </Layer>
        <Burst at={S(5)} y={330} size={110} color="#FFD400">{T.idea}</Burst>
      </Shot>

      {/* 6  sell it: he hammers the FOR SALE sign into the ground (two hits), the pigeon lands on it */}
      <Shot {...sh(6)} zoom={[1, 1.1]} origin="50% 70%" shakeAt={hammer[0]}>
        <Backdrop kind="day" seed={9} />
        <Layer>
          <Eiffel x={290} y={1190} h={950} />
          <g transform={`translate(590 ${1190 + 70 * (1 - Math.min(1, (f >= hammer[0] ? 0.5 : 0) + (f >= hammer[1] ? 0.5 : 0)))})`}>
            <rect x="-10" y="-300" width="20" height="300" fill="#8a5a2b" stroke="#161616" strokeWidth="6" />
            <rect x="-190" y="-420" width="380" height="140" rx="16" fill="#fff" stroke="#161616" strokeWidth="8" />
            <text x="0" y="-322" fontSize="76" fontWeight="900" textAnchor="middle" fill="#d6281f">{T.forsale}</text>
          </g>
          {hammer.map((h, i) => (<g key={i}><Impact x={640} y={1140} at={h} s={0.7} /><Dust x={640} y={1190} at={h} s={0.9} /></g>))}
          <Pigeon x={f < fr(6, 0.7) ? 1180 : lerp(1180, 590, ramp(f, fr(6, 0.7), fr(6, 0.86)))} y={f < fr(6, 0.7) ? 300 : lerp(300, 775, ramp(f, fr(6, 0.7), fr(6, 0.86)))} s={0.8} flip flap={f < fr(6, 0.88)} />
        </Layer>
        <Striker x={925} y={1335} s={1.15} flip hits={hammer} target={[640, 1130]} tool="hammer" />
        <Burst at={S(6)} y={320} size={190} color="#ff4a2e">{T.sell}</Burst>
      </Shot>

      {/* 7  invites: he hands an envelope to a dealer; the dealer walks into the hotel */}
      <Shot {...sh(7)} zoom={[1, 1.08]} origin="50% 60%">
        <Backdrop kind="day" seed={2} skyline={false} />
        <Layer>
          <rect x="90" y="560" width="900" height="620" fill="#ecdcb6" stroke="#161616" strokeWidth="8" />
          {[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => (<rect key={`${r}${c}`} x={150 + c * 205} y={620 + r * 130} width="120" height="86" fill="#bfe3f5" stroke="#161616" strokeWidth="6" />)))}
          <rect x="430" y="930" width="220" height="250" rx="110" fill="#7a1f2b" stroke="#161616" strokeWidth="8" />
          <path d="M380 930 L700 930 L740 870 L340 870 Z" fill="#d6281f" stroke="#161616" strokeWidth="8" />
          <rect x="330" y="470" width="420" height="96" rx="12" fill="#d9b04a" stroke="#161616" strokeWidth="8" />
          <text x="540" y="542" fontSize="70" fontWeight="900" textAnchor="middle" fill="#161616">HOTEL</text>
        </Layer>
        {[0, 1, 2].map((i) => (<Person key={i} x={760 + i * 120} y={1340} scale={0.7} flip hat={i % 2 ? "bowler" : "hair"} hair="#2a2018" body={dealerColors[i + 1]} mood="smile" holdR={<Envelope />} handR={[96, -230]} />))}
        <Exchange at={fr(7, 0.18)} gx={170} rx={470} y={1340} s={1.0} item="envelope" giver={Lustig} receiver={Person} gp={{ mood: "smile" }} rp={{ hat: "bowler", body: "#6b4a2a", pants: PANTS, mood: "smile" }} rxTo={540} />
        <Burst at={S(7)} y={330} size={130} color="#fff">{T.invites}</Burst>
      </Shot>

      {/* 8  fake official: he shoves the ID into the dealer's face (contact), the dealer leans back */}
      <Shot {...sh(8)} zoom={[1, 1.08]}>
        <Backdrop kind="day" seed={12} />
        <Lustig x={300} y={1440} scale={1.7} handR={lerpPt(REST, [255, -372], ramp(f, fr(8, 0.15), fr(8, 0.3)))} holdR={<IdCard text={T.badge} />} />
        <Person x={850} y={1440} scale={1.5} flip hat="bowler" body="#4a5f86" pants={PANTS} mood="smile" mood2="overreact" switchAt={fr(8, 0.3) + 2} tilt={-14 * ramp(f, fr(8, 0.3), fr(8, 0.3) + 6)} />
        <Layer><Impact x={700} y={810} at={fr(8, 0.3)} s={0.6} /></Layer>
        <Burst at={S(8)} y={310} size={140} color="#ff4a2e">{T.official}</Burst>
      </Shot>

      {/* 9  whisper through a megaphone (contradiction); dealers cover their ears */}
      <Shot {...sh(9)} zoom={[1, 1.1]} origin="50% 68%">
        <Lobby covers gaspAt={S(9) + 6} />
        <Lustig x={540} y={1760} scale={1.3} handR={[62, -350]} holdR={<Megaphone />} mood="sly" />
        <Layer>
          <text x="640" y="1290" fontSize="46" fontWeight="900" textAnchor="middle" fill="#fff" stroke="#161616" strokeWidth="9" paintOrder="stroke">{T.whisperLabel}</text>
          <Emote kind="!" x={540} y={820} at={S(9) + 10} size={1.1} />
        </Layer>
        <Burst at={S(9)} y={330} size={140} color="#fff">{T.secret}</Burst>
      </Shot>

      {/* 10  sold for scrap: a dealer FAINTS (overreaction): ghost leaves the body, stars circle */}
      <Shot {...sh(10)} zoom={[1, 1.1]} origin="50% 68%" shakeAt={X("faint") + 9}>
        <Lobby gaspAt={S(10) + 4} faintAt={X("faint")} />
        <Lustig x={540} y={1760} scale={1.3} arms="shrug" mood="smile" />
        <Layer><Emote kind="!" x={400} y={780} at={S(10) + 4} size={1.0} /></Layer>
        <Burst at={X("faint")} y={330} size={120} color="#ff4a2e">{T.scrap}</Burst>
      </Shot>

      {/* 11  keep it secret: finger on lips, the pigeon on his shoulder does the same */}
      <Shot {...sh(11)} zoom={[1, 1.1]} origin="50% 40%">
        <Backdrop kind="hotel" />
        <Lustig x={540} y={1720} scale={2.3} arms="shh" mood="sly" />
        <Layer><Pigeon x={800} y={1075} s={1.1} flip shh /></Layer>
        <Burst at={S(11)} y={330} size={230} color="#fff">{T.shh}</Burst>
      </Shot>

      {/* 12  Poisson wants it: rubs his hands, poker face, then $ eyes and drool (delayed reaction) */}
      <Shot {...sh(12)} zoom={[1, 1.1]} origin="50% 40%">
        <Backdrop kind="hotel" />
        <Layer><SpeedLines y={760} color="#4fbf6b" opacity={0.14} /></Layer>
        <Poisson x={540} y={1700} scale={2.3} mood="smile" mood2="greedy" switchAt={X("wants")} handR={[-14 + Math.sin(f * 0.9) * 22, -196]} handL={[14 - Math.sin(f * 0.9) * 22, -196]} />
        {f >= X("wants") + 6 && <Layer><ellipse cx="548" cy={925 + ((f - X("wants")) * 5) % 70} rx="9" ry="14" fill="#6ec1ff" stroke="#161616" strokeWidth="4" /></Layer>}
        <Burst at={S(12)} y={345} size={100} color="#fff">{T.poisson}</Burst>
        <Burst at={X("wants")} y={660} size={100} color="#4fbf6b">{T.wants}</Burst>
      </Shot>

      {/* 13  he pays: the case goes from Poisson's hand into Lustig's hand */}
      <Shot {...sh(13)} zoom={[1, 1.1]} origin="50% 65%">
        <Backdrop kind="day" seed={9} />
        <Exchange at={fr(13, 0.2)} gx={395} rx={685} y={1360} s={1.45} item="case" giver={Poisson} receiver={Lustig} gp={{ mood: "greedy", mood2: "sad", switchAt: fr(13, 0.2) + 20 }} rp={{ mood: "sly", mood2: "smile", switchAt: fr(13, 0.2) + 20 }} impact="ding" />
        {[150, 400, 640, 900].map((x, i) => <Layer key={x}><FallingCoin x={x} from={fr(13, 0.2) + 17 + i * 3} /></Layer>)}
        <Burst at={S(13)} y={330} size={200} color="#4fbf6b">{T.pays}</Burst>
      </Shot>

      {/* 14  bribe: Lustig waits with an open palm; Poisson sweats, then SLAPS more cash into it */}
      <Shot {...sh(14)} zoom={[1, 1.1]} origin="50% 60%" shakeAt={fr(14, 0.5) + 10}>
        <Backdrop kind="hotel" />
        <Exchange at={fr(14, 0.5)} gx={395} rx={685} y={1380} s={1.45} item="cash" fast early shake giver={Poisson} receiver={Lustig} gp={{ mood: "sad", mood2: "shock", switchAt: fr(14, 0.5) + 14 }} rp={{ mood: "sly", mood2: "smile", switchAt: fr(14, 0.5) + 14 }} impact="slap" />
        <Layer><Emote kind="sweat" x={440} y={790} at={S(14) + 6} /></Layer>
        <Burst at={S(14)} y={310} size={150} color="#FFD400">{T.bribe}</Burst>
      </Shot>

      {/* 15  grabs the cash: both hands grab the case off the table and lift it */}
      <Shot {...sh(15)} zoom={[1, 1.1]} origin="50% 65%">
        <Backdrop kind="hotel" />
        <Layer><SpeedLines y={1000} color="#fff" opacity={0.18} /></Layer>
        {(() => {
          const g = fr(15, 0.28);
          const lift = ramp(f, g + 2, g + 16);
          const hy = lerp(-78, -250, lift);
          const caseY = 1490 + hy * 1.6;
          return (
            <>
              <Lustig x={540} y={1490} scale={1.6} handR={lerpPt(REST, [78, hy], ramp(f, g - 10, g))} handL={lerpPt([-64, -150], [-78, hy], ramp(f, g - 10, g))} mood="smile" />
              <Layer>
                <rect x="190" y="1390" width="700" height="130" rx="14" fill="#8a5a2b" stroke="#161616" strokeWidth="8" />
                <g transform={`translate(540 ${f < g ? 1345 : caseY - 30}) scale(1.7)`}><Case x={0} y={0} open /></g>
                <Impact x={540} y={1390} at={g} s={0.8} />
                {[0, 1, 2, 3].map((i) => <FallingCoin key={i} x={300 + i * 160} from={g + 8 + i * 3} />)}
              </Layer>
            </>
          );
        })()}
        <Burst at={S(15)} y={340} size={115} color="#4fbf6b">{T.grabs}</Burst>
      </Shot>

      {/* 16a  vanishes: tips his hat, POOF */}
      <Shot from={S(16)} to={fr(16, 0.3)} zoom={[1, 1.08]} origin="50% 55%">
        <Backdrop kind="dusk" seed={11} />
        <Lustig x={540} y={1450} scale={1.7} mood="smile" opacity={f < fr(16, 0.18) + 2 ? 1 : 0} handR={[86, -466]}>
          <Sack x={-110} y={-170} s={1.2} />
        </Lustig>
        <Layer><Poof x={540} y={1100} at={fr(16, 0.18)} /><Impact x={540} y={1100} at={fr(16, 0.18)} s={0.7} /></Layer>
      </Shot>
      {/* 16b  Vienna: the train, a pigeon in a top hat on the roof */}
      <Shot from={fr(16, 0.3)} to={S(17)} zoom={[1, 1.05]} origin="50% 70%">
        <Backdrop kind="dusk" seed={11} />
        <TrainRide from={fr(16, 0.3)} to={S(17)} />
        <Burst at={fr(16, 0.3)} y={380} size={190} color="#fff">{T.vienna}</Burst>
      </Shot>

      {/* 17  embarrassed: phone to the ear, boils with shame, SLAMS the phone down (no police) */}
      <Shot {...sh(17)} zoom={[1, 1.08]} origin="50% 60%" shakeAt={fr(17, 0.58)}>
        <Backdrop kind="night" seed={3} />
        {(() => {
          const slam = fr(17, 0.58);
          const hand = f < slam - 8 ? ([102, -388] as Pt) : lerpPt([102, -388], [190, -72], ramp(f, slam - 8, slam));
          return (
            <>
              <Poisson x={480} y={1660} scale={2.0} mood="smile" mood2="boil" switchAt={fr(17, 0.3)} handR={f > slam + 8 ? REST : hand} holdR={f > slam ? undefined : <Phone />} />
              <Layer>
                <rect x="620" y="1585" width="400" height="140" rx="12" fill="#8a5a2b" stroke="#161616" strokeWidth="8" />
                {f > slam && <g transform="translate(860 1580) rotate(-10)"><Phone /></g>}
                <Impact x={860} y={1580} at={slam} s={0.9} color="#ff6a4a" />
                <Dust x={860} y={1590} at={slam} />
              </Layer>
            </>
          );
        })()}
        <Layer><Clock x={170} y={560} /></Layer>
        <Burst at={S(17)} y={340} size={100} color="#fff">{T.embarrassed}</Burst>
        <Burst at={X("noPolice")} y={640} size={120} color="#ff4a2e">{T.noPolice}</Burst>
      </Shot>

      {/* 18  he's back in a ridiculous disguise (contradiction) */}
      <Shot {...sh(18)} zoom={[1, 1.1]}>
        <Backdrop kind="hotel" />
        <Lustig x={540} y={1470} scale={1.8} arms="hold" mood="smile" from={-650} at={S(18)} face={<g><circle cx="-30" cy="-395" r="27" fill="#fff" fillOpacity="0.5" stroke="#161616" strokeWidth="6" /><circle cx="30" cy="-395" r="27" fill="#fff" fillOpacity="0.5" stroke="#161616" strokeWidth="6" /><line x1="-4" y1="-395" x2="4" y2="-395" stroke="#161616" strokeWidth="6" /><ellipse cx="0" cy="-366" rx="19" ry="15" fill="#e86a7a" stroke="#161616" strokeWidth="4" /></g>}>
          <Case x={92} y={-190} />
        </Lustig>
        <Person x={850} y={1470} scale={1.2} flip hat="bowler" body="#4a5f86" pants={PANTS} mood="smile" arms="wave" />
        <Layer><Sparkle x={660} y={760} s={1.1} at={S(18) + 20} /></Layer>
        <Burst at={S(18)} y={340} size={150} color="#ff4a2e">{T.back}</Burst>
        <Burst at={fr(18, 0.45)} y={560} size={100} color="#fff">{T.disguise}</Burst>
      </Shot>

      {/* 19  sells again: handshake (hands really meet), then the SOLD stamp thumps down */}
      <Shot {...sh(19)} zoom={[1, 1.1]} origin="50% 66%" shakeAt={fr(19, 0.6)}>
        <Lobby sold />
        <Exchange at={fr(19, 0.25)} gx={395} rx={685} y={1500} s={1.35} item={null} shake giver={Lustig} receiver={Person} gp={{ mood: "smile" }} rp={{ hat: "bowler", body: "#4a5f86", pants: PANTS, mood: "greedy" }} impact="shake" />
        <Layer>
          <Stamp at={fr(19, 0.6)} y={820} text={T.soldAgain} size={140} />
          <Impact x={540} y={820} at={fr(19, 0.6)} />
          {[160, 420, 700, 930].map((x, i) => <FallingCoin key={x} x={x} from={fr(19, 0.62) + i * 3} />)}
        </Layer>
      </Shot>

      {/* 20  the buyer dials the police (thumb pokes the phone, then phone to the ear); the cop arrives */}
      <Shot {...sh(20)} zoom={[1, 1.1]} origin="50% 60%" shakeAt={X("police")}>
        <Backdrop kind="night" seed={13} />
        <Siren />
        <Poisson x={330} y={1400} scale={1.7} mood="angry" handR={f < fr(20, 0.4) ? [86 + Math.sin(f * 1.3) * 6, -270 + Math.sin(f * 1.3) * 10] : lerpPt([86, -270], [104, -388], ramp(f, fr(20, 0.4), fr(20, 0.4) + 8))} holdR={<Phone />} />
        <Person x={830} y={1400} scale={1.7} flip hat="police" body="#1f3b73" pants="#16264a" mood="angry" arms="point" from={450} at={fr(20, 0.45)} />
        <Burst at={X("police")} y={500} size={200} color="#6fa8ff">{T.police}</Burst>
      </Shot>

      {/* 21a  escape: the cop grabs his coat, Lustig slips out of it and runs (the coat stays in the cop's hand) */}
      {(() => {
        const c1 = S(21) + 10;
        const slip = c1 + 8;
        const runX = f < slip ? 560 : lerp(560, 1450, ramp(f, slip, slip + 28));
        return (
          <Shot from={S(21)} to={fr(21, 0.42)} zoom={[1, 1.1]} origin="50% 65%" shakeAt={slip}>
            <Backdrop kind="night" seed={13} />
            <Siren />
            <Person x={260} y={1420} scale={1.5} hat="police" body="#1f3b73" pants="#16264a" mood="angry" mood2="shock" switchAt={slip + 2} handR={lerpPt(REST, [180, -278], ramp(f, S(21) + 2, c1))} holdR={f >= slip ? <Coat /> : undefined} />
            <Lustig x={runX} y={1420} scale={1.5} body={f < slip ? SUIT : SHIRT} arms={f < slip ? "down" : "run"} run={f >= slip} mood="smile" />
            <Layer><Impact x={470} y={1000} at={c1} s={0.8} /><Dust x={560} y={1430} at={slip} /></Layer>
            <Burst at={S(21)} y={330} size={150} color="#ff4a2e">{T.america}</Burst>
          </Shot>
        );
      })()}
      {/* 21b  by ship to America; the cop waves the empty coat on the pier */}
      <Shot from={fr(21, 0.42)} to={S(22)} zoom={[1, 1.06]} origin="50% 70%">
        <Backdrop kind="sea" />
        <Layer><rect x="0" y="1200" width="260" height="40" fill="#8a5a2b" stroke="#161616" strokeWidth="6" /><Ship x={640} y={1280} /></Layer>
        <Person x={100} y={1205} scale={0.8} hat="police" body="#1f3b73" pants="#16264a" mood="angry" arms="up" holdR={<Coat />} />
        <Lustig x={520} y={1190} scale={0.6} body={SHIRT} arms="wave" mood="smile" />
      </Shot>

      {/* 22  scams Capone: Capone hands over the sack of money */}
      <Shot {...sh(22)} zoom={[1, 1.1]} origin="50% 62%" shakeAt={S(22) + 2}>
        <Backdrop kind="night" seed={17} />
        <Layer><SpeedLines y={760} color="#ff3b30" opacity={0.12} /></Layer>
        <Exchange at={fr(22, 0.22)} gx={395} rx={685} y={1440} s={1.45} item="sack" giver={Capone} receiver={Lustig} gp={{ mood: "angry", mood2: "smile", switchAt: fr(22, 0.22) + 16 }} rp={{ mood: "sly" }} />
        <Layer><Emote kind="!" x={395} y={760} at={S(22) + 6} size={1.0} /></Layer>
        <Burst at={S(22)} y={300} size={160} color="#ff4a2e">{T.capone}</Burst>
        <Burst at={fr(22, 0.72)} y={470} size={96} color="#FFD400">{T.twoMonths}</Burst>
      </Shot>

      {/* 23  rewards: Lustig gives it back, Capone cries, drops the sack and pins a medal on him */}
      {(() => {
        const g = fr(23, 0.12);
        const c = g + 13;
        const pin = fr(23, 0.58);
        return (
          <Shot {...sh(23)} zoom={[1, 1.1]} origin="50% 62%" shakeAt={pin}>
            <Backdrop kind="hotel" />
            <Exchange at={g} gx={395} rx={685} y={1440} s={1.45} item="sack" giver={Lustig} receiver={Capone} gp={{ mood: "smile", mood2: "sly", switchAt: pin + 4 }} rp={{ mood: "angry", mood2: "sad", switchAt: c + 4 }} dropAt={pin - 12}
              recvHand={(ff) => (ff >= pin - 10 ? lerpPt(REST, toLocal(395 + 28, 1440 - 252 * 1.45, 685, 1440, 1.45, true), ramp(ff, pin - 10, pin)) : undefined)} />
            <Layer>
              <Tears x={671} y={880} at={c + 6} gap={36} s={0.9} />
              {f >= pin && <g transform="translate(420 1100)"><path d="M-22 -50 L0 0 L22 -50" fill="#d6281f" stroke="#161616" strokeWidth="5" /><circle cx="0" cy="22" r="34" fill="#f2c230" stroke="#161616" strokeWidth="6" /><text x="0" y="32" fontSize="22" fontWeight="900" textAnchor="middle" fill="#161616">{T.honest}</text></g>}
              <Impact x={420} y={1110} at={pin} s={0.7} />
              {[230, 450, 700, 930].map((x, i) => <FallingCoin key={x} x={x} from={pin + 4 + i * 3} />)}
              <Sparkle x={470} y={820} s={1.2} at={pin + 8} />
            </Layer>
            <Burst at={S(23)} y={300} size={160} color="#4fbf6b">{T.reward}</Burst>
          </Shot>
        );
      })()}

      {/* 24  payoff of the running gag: the pigeon (top hat, stolen cash) stamps SOLD and sells the tower to another pigeon */}
      {(() => {
        const st = fr(24, 0.4);
        const a = swing(f, st, [-20, -300], [-130, -80]);
        return (
          <Shot {...sh(24)} zoom={[1, 1.1]} origin="50% 70%" shakeAt={st}>
            <Backdrop kind="dusk" seed={14} skyline={false} />
            <Layer>
              <SpeedLines y={900} color="#fff" opacity={0.16} />
              <Eiffel x={540} y={1190} h={700} />
              <rect x="260" y="1210" width="560" height="60" rx="10" fill="#8a5a2b" stroke="#161616" strokeWidth="7" />
              <rect x="460" y="1170" width="160" height="40" fill="#fffaf0" stroke="#161616" strokeWidth="5" />
              <Pigeon x={300} y={1225} s={2.0} hat />
              <g transform={`translate(${300 + 130} ${1225 - 100})`}><StampTool a={a.ang} /></g>
              <Pigeon x={830} y={1225} s={1.9} flip hold="cash" />
              <Impact x={540} y={1175} at={st} s={0.8} />
              <Stamp at={st} x={540} y={1000} text={T.sold} size={100} />
            </Layer>
            <Lustig x={950} y={1340} scale={0.85} flip arms="shrug" mood="sly" mood2="shock" switchAt={st + 8} />
            <Layer><Emote kind="?" x={950} y={760} at={st + 10} size={0.9} /></Layer>
            <Burst at={S(24)} y={380} size={210} color="#fff">{T.follow}</Burst>
            <Burst at={S(24) + 12} y={700} size={92} color="#FFD400">{T.more}</Burst>
          </Shot>
        );
      })()}
      <Vignette />
    </ReelFrame>
  );
};
