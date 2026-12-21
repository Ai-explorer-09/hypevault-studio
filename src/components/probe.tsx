import React, { useEffect } from "react";
import { continueRender, delayRender, getInputProps, interpolate, useCurrentFrame } from "remotion";
import { AVATAR_BOX, HEIGHT, SAFE_BOX, WIDTH } from "../layout";
import { CONTENT_BOX } from "./zones";

/** True while `npm run check` renders (it passes inputProps { probe: true }). */
export const probeMode = () => Boolean((getInputProps() as { probe?: boolean }).probe);

/**
 * One scene = one block of time. It shows its children from frame `from` to `to`
 * (ABSOLUTE frames, the same numbers timing() gives you) and lays them out in a
 * centred column inside CONTENT_BOX. Children with position:absolute (Sticker)
 * use full-frame coordinates.
 */
export const SceneBlock: React.FC<{
  id: string;
  from: number;
  to: number;
  fade?: number;
  children?: React.ReactNode;
}> = ({ id, from, to, fade = 6, children }) => {
  const frame = useCurrentFrame();
  if (frame < from || frame >= to) return null;
  const opacity = interpolate(frame, [to - fade, to], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div
      data-probe="scene"
      data-id={id}
      style={{
        position: "absolute",
        inset: 0,
        opacity,
        boxSizing: "border-box",
        paddingLeft: CONTENT_BOX.x,
        paddingRight: WIDTH - CONTENT_BOX.x - CONTENT_BOX.width,
        paddingTop: CONTENT_BOX.y,
        paddingBottom: HEIGHT - CONTENT_BOX.y - CONTENT_BOX.height,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 36,
      }}
    >
      {children}
    </div>
  );
};

const effectiveOpacity = (el: Element | null): number => {
  let o = 1;
  while (el && el instanceof HTMLElement) {
    o *= parseFloat(getComputedStyle(el).opacity || "1");
    el = el.parentElement;
  }
  return o;
};

/**
 * Only active in check mode. After every frame it measures every element that
 * carries data-probe and prints one line the check script reads:
 *   __PROBE__{"frame":..,"items":[{kind,id,rect,textRect,opacity}]}
 */
export const LayoutProbe: React.FC = () => {
  const frame = useCurrentFrame();
  const on = probeMode();
  useEffect(() => {
    if (!on) return;
    const handle = delayRender("layout probe");
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const items = Array.from(document.querySelectorAll<HTMLElement>("[data-probe]")).map((el) => {
          const r = el.getBoundingClientRect();
          const range = document.createRange();
          range.selectNodeContents(el);
          const t = range.getBoundingClientRect();
          return {
            kind: el.dataset.probe,
            id: el.dataset.id ?? "",
            rect: { x: r.left, y: r.top, w: r.width, h: r.height },
            textRect: { x: t.left, y: t.top, w: t.width, h: t.height },
            opacity: effectiveOpacity(el),
          };
        });
        console.log(
          "__PROBE__" +
            JSON.stringify({ frame, width: WIDTH, height: HEIGHT, safe: SAFE_BOX, avatar: AVATAR_BOX, content: CONTENT_BOX, items }),
        );
        continueRender(handle);
      }),
    );
  }, [frame, on]);
  return null;
};
