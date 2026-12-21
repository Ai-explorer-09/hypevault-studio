import React from "react";
import { Composition } from "remotion";
import { FPS, HEIGHT, WIDTH } from "./layout";
import { REELS } from "./reels/registry";

/** One composition per reel in src/reels/registry.ts, plus its variants (Demo-Pixel, Demo-BoldDark...). */
export const Root: React.FC = () => (
  <>
    {REELS.map((r) => (
      <React.Fragment key={r.id}>
        <Composition id={r.id} component={r.Component} durationInFrames={r.durationInFrames} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{}} />
        {r.variants?.map((v) => (
          <Composition
            key={v.suffix}
            id={`${r.id}-${v.suffix}`}
            component={r.Component}
            durationInFrames={r.durationInFrames}
            fps={FPS}
            width={WIDTH}
            height={HEIGHT}
            defaultProps={v.props}
          />
        ))}
      </React.Fragment>
    ))}
  </>
);
