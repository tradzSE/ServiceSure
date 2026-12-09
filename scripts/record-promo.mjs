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
const FINAL_MP4 = path.join(OUT_DIR, "servicesure-promo.mp4");

const PROMO_PORT = process.env.PROMO_PORT || "3100";
const PROMO_URL = process.env.PROMO_URL || `http://127.0.0.1:${PROMO_PORT}`;
const PROMO_EMAIL = process.env.PROMO_EMAIL || "";
const PROMO_PASSWORD = process.env.PROMO_PASSWORD || "";
const TTS_VOICE = process.env.PROMO_VOICE || "en-US-AndrewNeural";

// ASD-STE100 voiceover script (short sentences, active voice, plain words).
const VOICEOVER_SCRIPT = [
  "Meet ServiceSure, a free 3D reviewer for the Philippine Civil Service Exam.",
  "Select Professional or Subprofessional level.",
  "Practice 150 balanced questions with shuffled choices and verified legal sources.",
  "Join shared 3D classrooms, talk in room chat, and take a five-minute water break every 15 minutes.",
  "Try the beta today and send your feedback.",
].join(" ");

function ensureCleanDir(dir) {
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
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
    await page.waitForTimeout(2600);

    if (PROMO_EMAIL && PROMO_PASSWORD) {
      await page.goto(`${PROMO_URL}/login?next=start-exam`, {
        waitUntil: "networkidle",
      });
      await page.fill('input[type="email"]', PROMO_EMAIL);
      await page.fill('input[type="password"]', PROMO_PASSWORD);
      await page.click('button[type="submit"]');
      await page.waitForTimeout(4500);

      // Look around the 3D classroom
      await page.mouse.move(640, 360);
      await page.mouse.down();
      await page.mouse.move(780, 350, { steps: 18 });
      await page.mouse.up();
      await page.waitForTimeout(1500);

      // Open the exam paper and answer one item
      await page.keyboard.press("e");
      await page.waitForTimeout(2400);
      const firstOption = page.locator("button:has-text('A.')").first();
      if (await firstOption.count()) {
        await firstOption.click();
        await page.waitForTimeout(2500);
      }

      // Close paper and trigger 5-minute free-roam water break
      await page.keyboard.press("e");
      await page.waitForTimeout(1000);
      const breakBtn = page.locator("button:has-text('Break')").first();
      if (await breakBtn.count()) {
        await breakBtn.click();
        await page.waitForTimeout(1200);
        await page.keyboard.down("w");
        await page.waitForTimeout(1800);
        await page.keyboard.up("w");
        await page.waitForTimeout(1200);
      }
    } else {
      // Public showcase flow (Main Menu -> Settings -> Customize -> Study Guide -> Login 3D Preview)
      await page.waitForTimeout(3000);

      const settingsBtn = page.locator("button:has-text('Settings')").first();
      if (await settingsBtn.count()) {
        await settingsBtn.click();
        await page.waitForTimeout(3800);
      }

      const customizeBtn = page.locator("button:has-text('Customize')").first();
      if (await customizeBtn.count()) {
        await customizeBtn.click();
        await page.waitForTimeout(3600);
      }

      const guideBtn = page.locator("button:has-text('Study Guide')").first();
      if (await guideBtn.count()) {
        await guideBtn.click();
        await page.waitForTimeout(3600);
      }

      await page.goto(`${PROMO_URL}/login`, { waitUntil: "networkidle" });
      await page.waitForTimeout(6500);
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

  await runCommand(ffmpegPath, [
    "-y",
    "-i",
    videoPath,
    "-i",
    audioPath,
    "-vf",
    "fps=30",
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

    console.log("Merging video and voiceover into MP4...");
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
