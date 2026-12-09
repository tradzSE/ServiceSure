import React from "react";
import { Composition } from "remotion";
import { ServiceSurePromo } from "./ServiceSurePromo";
import manifest from "./generated-manifest.json";

const FPS = 30;
const DURATION_IN_FRAMES = Math.max(
  FPS * 10,
  Math.ceil((manifest.totalDurationSec || 26) * FPS)
);

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="ServiceSureLandscape"
        component={ServiceSurePromo}
        durationInFrames={DURATION_IN_FRAMES}
        fps={FPS}
        width={1920}
        height={1080}
        defaultProps={{ variant: "landscape" as const }}
      />
      <Composition
        id="ServiceSureVertical"
        component={ServiceSurePromo}
        durationInFrames={DURATION_IN_FRAMES}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{ variant: "vertical" as const }}
      />
    </>
  );
};
