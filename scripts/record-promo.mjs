import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";
import ffmpegPath from "ffmpeg-static";
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";

const ROOT_DIR = process.cwd();
const OUT_DIR = path.join(ROOT_DIR, "promo-output");
const VIDEO_TMP_DIR = path.join(OUT_DIR, "tmp-video");
const AUDIO_DIR = path.join(OUT_DIR, "tmp-audio");
const SUBTITLES_PATH = path.join(OUT_DIR, "captions.srt");
const FINAL_MP4 = path.join(OUT_DIR, "servicesure-promo.mp4");

const PROMO_PORT = process.env.PROMO_PORT || "3100";
const PROMO_URL = process.env.PROMO_URL || `http://127.0.0.1:${PROMO_PORT}`;
const PROMO_EMAIL = process.env.PROMO_EMAIL || "";
const PROMO_PASSWORD = process.env.PROMO_PASSWORD || "";
const TTS_VOICE = process.env.PROMO_VOICE || "en-US-AndrewNeural";

// ASD-STE100 voiceover cues (short sentences, active voice, plain words).
const VOICEOVER_CUES = [
  {
    start: "00:00:00,200",
    end: "00:00:04,500",
    text: "Meet ServiceSure, a free 3D reviewer for the Philippine Civil Service Exam.",
  },
  {
    start: "00:00:04,600",
    end: "00:00:07,800",
    text: "Select Professional or Subprofessional level.",
  },
  {
    start: "00:00:07,900",
    end: "00:00:13,400",
    text: "Practice 150 balanced questions with shuffled choices and verified legal sources.",
  },
  {
    start: "00:00:13,500",
    end: "00:00:19,300",
    text: "Join shared 3D classrooms, talk in room chat, and take a five-minute water break every 15 minutes.",
  },
  {
    start: "00:00:19,400",
    end: "00:00:22,500",
    text: "Try the beta today and send your feedback.",
  },
];

const VOICEOVER_SCRIPT = VOICEOVER_CUES.map((c) => c.text).join(" ");

function ensureCleanDir(dir) {
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
}

function writeSrtFile() {
  const srt = VOICEOVER_CUES.map(
    (c, idx) => `${idx + 1}\n${c.start} --> ${c.end}\n${c.text}\n`
  ).join("\n");
  fs.writeFileSync(SUBTITLES_PATH, srt, "utf8");
}

function runCommand(cmd, args, cwd = ROOT_DIR) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { cwd, stdio: "inherit" });
    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${cmd} exited with code ${code}`));
    });
  });
}

async function waitForServer(url, timeoutMs = 45_000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // Wait for server boot
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

async function generateVoiceover() {
  ensureCleanDir(AUDIO_DIR);
  const tts = new MsEdgeTTS();
  await tts.setMetadata(
    TTS_VOICE,
    OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3
  );
  const { audioFilePath } = await tts.toFile(AUDIO_DIR, VOICEOVER_SCRIPT);
  return audioFilePath;
}

async function installDemoEffects(page) {
  await page.evaluate(() => {
    if (document.getElementById("promo-cursor")) return;

    const style = document.createElement("style");
    style.textContent = `
      html {
        transition: transform 850ms cubic-bezier(0.22, 1, 0.36, 1);
        will-change: transform;
      }
      #promo-cursor {
        position: fixed;
        top: 0;
        left: 0;
        width: 22px;
        height: 22px;
        border-radius: 9999px;
        background: rgba(29, 78, 216, 0.22);
        border: 2.5px solid #1d4ed8;
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.28);
        pointer-events: none;
        z-index: 999999;
        transform: translate3d(-100px, -100px, 0) scale(1);
        transition: transform 140ms ease-out;
      }
      #promo-cursor.clicking {
        transform: translate3d(var(--cx), var(--cy), 0) scale(0.75);
        background: rgba(29, 78, 216, 0.45);
      }
    `;
    document.head.appendChild(style);

    const cursor = document.createElement("div");
    cursor.id = "promo-cursor";
    document.body.appendChild(cursor);

    window.__movePromoCursor = (x, y) => {
      cursor.style.setProperty("--cx", `${x - 11}px`);
      cursor.style.setProperty("--cy", `${y - 11}px`);
      cursor.style.transform = `translate3d(${x - 11}px, ${y - 11}px, 0) scale(1)`;
    };

    window.__pulsePromoCursor = () => {
      cursor.classList.add("clicking");
      setTimeout(() => cursor.classList.remove("clicking"), 180);
    };

    window.__promoZoom = (scale, originXPercent = 50, originYPercent = 50) => {
      document.documentElement.style.transformOrigin = `${originXPercent}% ${originYPercent}%`;
      document.documentElement.style.transform = `scale(${scale})`;
    };
  });
}

async function glideAndClick(page, locator, zoomScale = 1.18) {
  await locator.waitFor({ state: "visible", timeout: 8000 });
  const box = await locator.boundingBox();
  if (!box) {
    await locator.click();
    return;
  }

  const targetX = box.x + box.width / 2;
  const targetY = box.y + box.height / 2;

  await page.evaluate(
    ([x, y]) => window.__movePromoCursor?.(x, y),
    [targetX, targetY]
  );
  await page.mouse.move(targetX, targetY, { steps: 20 });
  await page.waitForTimeout(250);

  if (zoomScale > 1) {
    const ox = Math.round((targetX / 1280) * 100);
    const oy = Math.round((targetY / 720) * 100);
    await page.evaluate(
      ([s, x, y]) => window.__promoZoom?.(s, x, y),
      [zoomScale, ox, oy]
    );
    await page.waitForTimeout(650);
  }

  await page.evaluate(() => window.__pulsePromoCursor?.());
  await locator.click();
  await page.waitForTimeout(350);
  await page.evaluate(() => window.__promoZoom?.(1, 50, 50));
}

async function recordBrowserDemo() {
  ensureCleanDir(VIDEO_TMP_DIR);

  const browser = await chromium.launch({
    channel: "chrome",
    headless: false,
    args: [
      "--use-gl=angle",
      "--use-angle=d3d11",
      "--ignore-gpu-blocklist",
      "--disable-background-timer-throttling",
      "--disable-renderer-backgrounding",
      "--window-size=1280,760",
    ],
  });

  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    recordVideo: {
      dir: VIDEO_TMP_DIR,
      size: { width: 1280, height: 720 },
    },
  });

  const page = await context.newPage();
  const video = page.video();

  try {
    await page.goto(PROMO_URL, { waitUntil: "networkidle" });
    await page.waitForTimeout(1800);
    await installDemoEffects(page);

    if (PROMO_EMAIL && PROMO_PASSWORD) {
      await page.goto(`${PROMO_URL}/login?next=start-exam`, {
        waitUntil: "networkidle",
      });
      await page.fill('input[type="email"]', PROMO_EMAIL);
      await page.fill('input[type="password"]', PROMO_PASSWORD);
      await page.click('button[type="submit"]');
      await page.waitForTimeout(4500);
      await installDemoEffects(page);

      await page.mouse.move(640, 360);
      await page.mouse.down();
      await page.mouse.move(800, 350, { steps: 24 });
      await page.mouse.up();
      await page.waitForTimeout(1200);

      await page.keyboard.press("e");
      await page.waitForTimeout(2200);
      const firstOption = page.locator("button:has-text('A.')").first();
      if (await firstOption.count()) {
        await glideAndClick(page, firstOption, 1.15);
        await page.waitForTimeout(2200);
      }

      await page.keyboard.press("e");
      await page.waitForTimeout(900);
      const breakBtn = page.locator("button:has-text('Break')").first();
      if (await breakBtn.count()) {
        await glideAndClick(page, breakBtn, 1.15);
        await page.waitForTimeout(900);
        await page.keyboard.down("w");
        await page.waitForTimeout(1800);
        await page.keyboard.up("w");
        await page.waitForTimeout(1000);
      }
    } else {
      // Main Menu zoom onto the 3D scene & hero
      await page.evaluate(() => window.__promoZoom?.(1.12, 65, 45));
      await page.waitForTimeout(2000);
      await page.evaluate(() => window.__promoZoom?.(1, 50, 50));
      await page.waitForTimeout(600);

      // Click Settings and zoom in on the 150-item configuration
      const settingsBtn = page.locator("button:has-text('Settings')").first();
      if (await settingsBtn.count()) {
        await glideAndClick(page, settingsBtn, 1.15);
        await installDemoEffects(page);
        await page.waitForTimeout(1200);
        await page.evaluate(() => window.scrollBy({ top: 180, behavior: "smooth" }));
        await page.waitForTimeout(900);
        await page.evaluate(() => window.__promoZoom?.(1.18, 45, 72));
        await page.waitForTimeout(1800);
        await page.evaluate(() => window.__promoZoom?.(1, 50, 50));
      }

      // Click Customize and zoom on avatar preview
      const customizeBtn = page.locator("button:has-text('Customize')").first();
      if (await customizeBtn.count()) {
        await glideAndClick(page, customizeBtn, 1.14);
        await installDemoEffects(page);
        await page.waitForTimeout(900);
        await page.evaluate(() => window.__promoZoom?.(1.16, 70, 48));
        await page.waitForTimeout(1800);
        await page.evaluate(() => window.__promoZoom?.(1, 50, 50));
      }

      // Click Study Guide and smoothly scroll sources
      const guideBtn = page.locator("button:has-text('Study Guide')").first();
      if (await guideBtn.count()) {
        await glideAndClick(page, guideBtn, 1.14);
        await installDemoEffects(page);
        await page.waitForTimeout(1000);
        await page.evaluate(() => window.scrollBy({ top: 220, behavior: "smooth" }));
        await page.waitForTimeout(1800);
      }

      // Transition to /login 3D Classroom Preview with slow cinematic zoom
      await page.goto(`${PROMO_URL}/login`, { waitUntil: "networkidle" });
      await installDemoEffects(page);
      await page.waitForTimeout(1200);
      await page.evaluate(() => window.__promoZoom?.(1.2, 28, 52));
      await page.waitForTimeout(3500);
    }
  } finally {
    await context.close();
    await browser.close();
  }

  return await video.path();
}

async function mergeVideoAndAudio(videoPath, audioPath) {
  if (!ffmpegPath) {
    throw new Error("ffmpeg-static binary path was not found.");
  }

  const escapedSrt = SUBTITLES_PATH.replace(/\\/g, "/").replace(/:/g, "\\:");
  const subtitleFilter = `subtitles='${escapedSrt}':force_style='FontName=Arial,FontSize=17,PrimaryColour=&H00FFFFFF,OutlineColour=&H0014171F,BackColour=&H9914171F,BorderStyle=4,Outline=1,Shadow=0,MarginV=24'`;

  await runCommand(ffmpegPath, [
    "-y",
    "-i",
    videoPath,
    "-i",
    audioPath,
    "-vf",
    `tpad=stop_mode=clone:stop_duration=5,${subtitleFilter}`,
    "-c:v",
    "libx264",
    "-preset",
    "fast",
    "-crf",
    "18",
    "-pix_fmt",
    "yuv420p",
    "-c:a",
    "aac",
    "-b:a",
    "192k",
    "-shortest",
    "-movflags",
    "+faststart",
    FINAL_MP4,
  ]);
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  writeSrtFile();

  let serverProc = null;
  if (!process.env.PROMO_URL) {
    console.log(`Starting local Next.js server on ${PROMO_URL}...`);
    const nextBin = path.join(ROOT_DIR, "node_modules", "next", "dist", "bin", "next");
    serverProc = spawn(process.execPath, [nextBin, "start", "-p", PROMO_PORT], {
      cwd: ROOT_DIR,
      stdio: "ignore",
    });
    await waitForServer(PROMO_URL);
  }

  try {
    console.log(`Generating ASD-STE100 voiceover (${TTS_VOICE})...`);
    const audioPath = await generateVoiceover();

    console.log("Recording Playwright browser demo (1280x720)...");
    const videoPath = await recordBrowserDemo();

    console.log("Merging video, captions, and voiceover into MP4...");
    await mergeVideoAndAudio(videoPath, audioPath);

    console.log(`Done! Promo video saved to: ${FINAL_MP4}`);
  } finally {
    if (serverProc) {
      serverProc.kill();
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
