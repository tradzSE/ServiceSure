import React from "react";
import {
  AbsoluteFill,
  Audio,
  OffthreadVideo,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import manifest from "./generated-manifest.json";

interface WordTiming {
  word: string;
  startSec: number;
  durationSec: number;
}

interface SceneItem {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  zoomTarget: { scale: number; x: number; y: number };
  line: string;
}

interface PromoProps {
  variant: "landscape" | "vertical";
}

const WORDS_PER_CHUNK = 5;

function getCaptionChunk(words: WordTiming[], currentSec: number) {
  if (!words.length) return { chunk: [] as WordTiming[], activeIndex: -1 };
  let idx = words.findIndex(
    (w, i) =>
      currentSec >= w.startSec &&
      (i === words.length - 1 || currentSec < words[i + 1].startSec)
  );
  if (idx < 0) {
    idx = currentSec < words[0].startSec ? 0 : words.length - 1;
  }
  const chunkStart = Math.floor(idx / WORDS_PER_CHUNK) * WORDS_PER_CHUNK;
  const chunk = words.slice(chunkStart, chunkStart + WORDS_PER_CHUNK);
  return { chunk, activeIndex: idx - chunkStart };
}

export const ServiceSurePromo: React.FC<PromoProps> = ({ variant }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const currentSec = frame / fps;
  const isVertical = variant === "vertical";

  const scenes = manifest.scenes as SceneItem[];
  const words = manifest.words as WordTiming[];

  // Distribute scenes evenly across the voiceover duration
  const framesPerScene = Math.floor(durationInFrames / scenes.length);
  const sceneIndex = Math.min(
    scenes.length - 1,
    Math.floor(frame / framesPerScene)
  );
  const scene = scenes[sceneIndex];
  const localFrame = frame - sceneIndex * framesPerScene;

  // Smooth spring entrance + zoom into focal target
  const enterSpring = spring({
    frame: localFrame,
    fps,
    config: { damping: 16, stiffness: 90 },
  });

  const zoomSpring = spring({
    frame: Math.max(0, localFrame - Math.round(fps * 0.6)),
    fps,
    config: { damping: 18, stiffness: 55 },
  });

  const targetScale = scene.zoomTarget?.scale ?? 1.15;
  const currentScale = interpolate(zoomSpring, [0, 1], [1.0, targetScale]);
  const gentleDriftX = interpolate(
    localFrame,
    [0, framesPerScene],
    [0, -14],
    { extrapolateRight: "clamp" }
  );

  // Fade out slightly at end of video
  const outroFade = interpolate(
    frame,
    [durationInFrames - Math.round(fps * 0.6), durationInFrames],
    [1, 0.85],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Animated cursor gliding toward the zoom target
  const cursorMove = spring({
    frame: Math.max(0, localFrame - Math.round(fps * 0.25)),
    fps,
    config: { damping: 15, stiffness: 70 },
  });
  const cursorX = interpolate(cursorMove, [0, 1], [20, scene.zoomTarget.x]);
  const cursorY = interpolate(cursorMove, [0, 1], [80, scene.zoomTarget.y]);
  const clickPulse =
    localFrame > Math.round(fps * 0.85) && localFrame < Math.round(fps * 1.15);

  const { chunk, activeIndex } = getCaptionChunk(words, currentSec);

  const cardWidth = isVertical ? 960 : 1520;
  const cardHeight = isVertical ? 540 : 855;
  const cardScale = interpolate(enterSpring, [0, 1], [0.92, 1]);
  const cardOpacity = interpolate(enterSpring, [0, 1], [0.25, 1]);

  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(circle at 20% 20%, #172554 0%, #0b1120 55%, #050814 100%)",
        fontFamily: "Inter, system-ui, -apple-system, sans-serif",
        color: "#f8fafc",
        opacity: outroFade,
        overflow: "hidden",
      }}
    >
      {/* Subtle animated blueprint grid */}
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(rgba(59,130,246,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(59,130,246,0.08) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          transform: `translate3d(${(frame * 0.35) % 56}px, ${(frame * 0.2) % 56}px, 0)`,
        }}
      />

      {/* Ambient glow */}
      <div
        style={{
          position: "absolute",
          width: isVertical ? 760 : 980,
          height: isVertical ? 760 : 980,
          borderRadius: "9999px",
          background:
            "radial-gradient(circle, rgba(37,99,235,0.28) 0%, transparent 70%)",
          top: isVertical ? "18%" : "-10%",
          left: isVertical ? "12%" : "22%",
          filter: "blur(40px)",
        }}
      />

      {/* Top Feature Header / Hook */}
      <div
        style={{
          position: "absolute",
          top: isVertical ? 140 : 38,
          left: 0,
          right: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: isVertical ? 14 : 8,
          transform: `translateY(${interpolate(enterSpring, [0, 1], [24, 0])}px)`,
          opacity: cardOpacity,
          zIndex: 20,
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
            padding: isVertical ? "10px 22px" : "6px 16px",
            borderRadius: 999,
            backgroundColor: "rgba(37, 99, 235, 0.22)",
            border: "1.5px solid rgba(96, 165, 250, 0.55)",
            fontSize: isVertical ? 26 : 18,
            fontWeight: 700,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            color: "#93c5fd",
          }}
        >
          <span>{scene.badge}</span>
        </div>
        <div
          style={{
            fontSize: isVertical ? 64 : 40,
            fontWeight: 800,
            letterSpacing: "-0.02em",
            textAlign: "center",
            lineHeight: 1.08,
            textShadow: "0 4px 24px rgba(0,0,0,0.45)",
          }}
        >
          {scene.title}
        </div>
        {isVertical && (
          <div
            style={{
              fontSize: 30,
              fontWeight: 500,
              color: "#cbd5e1",
              textAlign: "center",
            }}
          >
            {scene.subtitle}
          </div>
        )}
      </div>

      {/* Floating Browser Frame */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          paddingTop: isVertical ? 40 : 62,
          zIndex: 10,
        }}
      >
        <div
          style={{
            width: cardWidth,
            borderRadius: isVertical ? 24 : 20,
            overflow: "hidden",
            border: "1.5px solid rgba(148, 163, 184, 0.28)",
            boxShadow:
              "0 32px 90px rgba(0, 0, 0, 0.65), 0 0 0 1px rgba(255,255,255,0.06)",
            backgroundColor: "#0f172a",
            transform: `scale(${cardScale})`,
            opacity: cardOpacity,
          }}
        >
          {/* Browser Chrome Top Bar */}
          <div
            style={{
              height: isVertical ? 40 : 38,
              backgroundColor: "#1e293b",
              borderBottom: "1px solid rgba(148, 163, 184, 0.18)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0 16px",
            }}
          >
            <div style={{ display: "flex", gap: 8 }}>
              <span
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: 99,
                  backgroundColor: "#ef4444",
                }}
              />
              <span
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: 99,
                  backgroundColor: "#f59e0b",
                }}
              />
              <span
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: 99,
                  backgroundColor: "#22c55e",
                }}
              />
            </div>
            <div
              style={{
                fontSize: 13,
                fontWeight: 600,
                color: "#94a3b8",
                backgroundColor: "rgba(15, 23, 42, 0.7)",
                padding: "3px 14px",
                borderRadius: 8,
              }}
            >
              ServiceSure · CSE 3D Reviewer
            </div>
            <div style={{ width: 44 }} />
          </div>

          {/* Live Browser Recording Viewport with Smooth Camera Zoom & Cursor */}
          <div
            style={{
              position: "relative",
              width: cardWidth,
              height: cardHeight,
              overflow: "hidden",
              backgroundColor: "#ffffff",
            }}
          >
            <OffthreadVideo
              src={staticFile("assets/demo-live.mp4")}
              muted
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                transformOrigin: `${scene.zoomTarget.x}% ${scene.zoomTarget.y}%`,
                transform: `scale(${currentScale}) translate3d(${gentleDriftX}px, 0, 0)`,
              }}
            />

            {/* Animated Mouse Cursor + Click Ripple */}
            <div
              style={{
                position: "absolute",
                left: `${cursorX}%`,
                top: `${cursorY}%`,
                transform: `translate(-20%, -20%) scale(${clickPulse ? 0.85 : 1})`,
                pointerEvents: "none",
              }}
            >
              {clickPulse && (
                <div
                  style={{
                    position: "absolute",
                    width: 54,
                    height: 54,
                    borderRadius: 999,
                    border: "3px solid #2563eb",
                    backgroundColor: "rgba(37, 99, 235, 0.22)",
                    transform: "translate(-35%, -35%)",
                  }}
                />
              )}
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                <path
                  d="M4 3L19 11L12 13L9 20L4 3Z"
                  fill="#ffffff"
                  stroke="#0f172a"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Kinetic Word-by-Word Captions */}
      <div
        style={{
          position: "absolute",
          bottom: isVertical ? 210 : 34,
          left: isVertical ? 60 : 120,
          right: isVertical ? 60 : 120,
          display: "flex",
          justifyContent: "center",
          flexWrap: "wrap",
          gap: isVertical ? "10px 14px" : "6px 10px",
          zIndex: 30,
        }}
      >
        <div
          style={{
            display: "inline-flex",
            flexWrap: "wrap",
            justifyContent: "center",
            alignItems: "center",
            gap: isVertical ? "8px 12px" : "6px 10px",
            padding: isVertical ? "16px 26px" : "10px 22px",
            borderRadius: 18,
            backgroundColor: "rgba(15, 23, 42, 0.86)",
            border: "1px solid rgba(148, 163, 184, 0.25)",
            boxShadow: "0 12px 32px rgba(0, 0, 0, 0.45)",
          }}
        >
          {chunk.map((w, idx) => {
            const isActive = idx === activeIndex;
            return (
              <span
                key={`${w.startSec}-${idx}`}
                style={{
                  fontSize: isVertical ? 40 : 28,
                  fontWeight: 800,
                  lineHeight: 1.2,
                  padding: isActive ? "2px 10px" : "2px 4px",
                  borderRadius: 10,
                  backgroundColor: isActive ? "#2563eb" : "transparent",
                  color: isActive ? "#ffffff" : "#e2e8f0",
                  transform: isActive ? "scale(1.06)" : "scale(1)",
                }}
              >
                {w.word}
              </span>
            );
          })}
        </div>
      </div>

      <Audio src={staticFile("assets/voiceover.mp3")} volume={1} />
      <Audio src={staticFile("assets/bg-music.mp3")} volume={0.18} loop />
    </AbsoluteFill>
  );
};
