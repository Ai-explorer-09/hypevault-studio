import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { cancelRender, continueRender, delayRender, staticFile } from "remotion";
import type { SheetConfig } from "./sheets";

// Deliberately basic: slice the sheet, key out the green, show the pose you ask for,
// open and close a simple mouth shape, blink now and then.

const hex = (c: string): [number, number, number] => {
  const h = c.replace("#", "");
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
};

const cache = new Map<string, Promise<HTMLCanvasElement>>();

/** Load the sheet once and make the key colour transparent (with a soft edge and green despill). */
const loadKeyed = (src: string, key: string) => {
  const id = `${src}|${key}`;
  let p = cache.get(id);
  if (!p) {
    p = new Promise<HTMLCanvasElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement("canvas");
        c.width = img.naturalWidth;
        c.height = img.naturalHeight;
        const ctx = c.getContext("2d", { willReadFrequently: true })!;
        ctx.drawImage(img, 0, 0);
        const data = ctx.getImageData(0, 0, c.width, c.height);
        const d = data.data;
        const [kr, kg, kb] = hex(key);
        for (let i = 0; i < d.length; i += 4) {
          const dist = Math.hypot(d[i] - kr, d[i + 1] - kg, d[i + 2] - kb);
          if (dist < 90) {
            d[i + 3] = 0;
          } else if (dist < 190) {
            d[i + 3] = Math.round(((dist - 90) / 100) * 255);
          }
          // despill: the character has no green, so pull green back to the level of red/blue
          const m = Math.max(d[i], d[i + 2]);
          if (d[i + 1] > m) d[i + 1] = m;
        }
        ctx.putImageData(data, 0, 0);
        resolve(c);
      };
      img.onerror = () => reject(new Error(`Cannot load sprite sheet: ${src}`));
      img.src = staticFile(src);
    });
    cache.set(id, p);
  }
  return p;
};

export const SpritePlayer: React.FC<{
  sheet: SheetConfig;
  /** Cell number (0-19), left to right, top to bottom. */
  cell: number;
  /** Mouth openness 0..1. */
  mouth: number;
  frame: number;
  size: number;
  debugCell?: boolean;
}> = ({ sheet, cell, mouth, frame, size, debugCell }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [keyed, setKeyed] = useState<HTMLCanvasElement | null>(null);
  const [handle] = useState(() => delayRender(`sprite sheet ${sheet.src}`));

  useEffect(() => {
    loadKeyed(sheet.src, sheet.key ?? "#00FF00")
      .then((c) => {
        setKeyed(c);
        continueRender(handle);
      })
      .catch((e) => cancelRender(e));
  }, [sheet.src, sheet.key, handle]);

  const cw = keyed ? keyed.width / sheet.cols : 400;
  const ch = keyed ? keyed.height / sheet.rows : 400;

  useLayoutEffect(() => {
    const canvas = ref.current;
    if (!canvas || !keyed) return;
    const ctx = canvas.getContext("2d")!;
    ctx.imageSmoothingEnabled = !sheet.pixelated;
    ctx.clearRect(0, 0, cw, ch);
    const col = cell % sheet.cols;
    const row = Math.floor(cell / sheet.cols) % sheet.rows;
    ctx.drawImage(keyed, col * cw, row * ch, cw, ch, 0, 0, cw, ch);

    // blink: about every 3.2 s, closed for 3 frames
    if (sheet.blink && (frame + 37) % 96 < 4 && (frame + 37) % 96 > 0) {
      const b = sheet.blink;
      for (const e of b.eyes) {
        const w = b.w * cw;
        const h = b.h * ch;
        ctx.fillStyle = b.lidColor;
        ctx.fillRect(e.x * cw - w / 2, e.y * ch - h / 2, w, h);
        ctx.fillStyle = b.lineColor;
        ctx.fillRect(e.x * cw - w / 2, e.y * ch - 1.5, w, 3);
      }
    }

    // mouth: the sheet draws it closed; we draw an open one on top while the voice is loud
    if (mouth > 0.12) {
      const m = sheet.mouth;
      const w = m.w * cw * (0.55 + 0.45 * mouth);
      const h = Math.max(4, m.h * ch * mouth);
      const cx = m.x * cw;
      const cy = m.y * ch;
      ctx.fillStyle = m.color ?? "#6B2B2B";
      if (sheet.pixelated) {
        ctx.fillRect(Math.round(cx - w / 2), Math.round(cy - h / 2), Math.round(w), Math.round(h));
      } else {
        ctx.beginPath();
        ctx.ellipse(cx, cy, w / 2, h / 2, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }, [keyed, cell, mouth, frame, sheet, cw, ch]);

  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <canvas
        ref={ref}
        width={cw}
        height={ch}
        style={{ width: size, height: size, imageRendering: sheet.pixelated ? "pixelated" : "auto" }}
      />
      {debugCell && (
        <div style={{ position: "absolute", left: 0, top: 0, background: "#000", color: "#fff", fontSize: 36, padding: "2px 10px" }}>
          {cell}
        </div>
      )}
    </div>
  );
};
