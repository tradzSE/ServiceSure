import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("../node_modules/playwright-core");
const { MsEdgeTTS, OUTPUT_FORMAT } = require("../node_modules/msedge-tts");

const PROMO_VIDEO_DIR = process.cwd();
const CSE_ROOT = path.resolve(PROMO_VIDEO_DIR, "..");
const ASSETS_DIR = path.join(PROMO_VIDEO_DIR, "public", "assets");

const PROMO_PORT = process.env.PROMO_PORT || "3100";
const PROMO_URL = process.env.PROMO_URL || `http://127.0.0.1:${PROMO_PORT}`;
const PROMO_EMAIL = process.env.PROMO_EMAIL || "";
const PROMO_PASSWORD = process.env.PROMO_PASSWORD || "";
const TTS_VOICE = process.env.PROMO_VOICE || "en-US-AndrewNeural";

// ASD-STE100 scenes & voiceover lines
export const SCENES = [
  {
    id: "menu",
    image: "assets/01-menu.png",
    badge: "Free 3D CSE Reviewer",
    title: "ServiceSure",
    subtitle: "Philippine Civil Service Exam",
    zoomTarget: { scale: 1.14, x: 58, y: 45 },
    line: "Meet ServiceSure, a free 3D reviewer for the Philippine Civil Service Exam.",
  },
  {
    id: "settings",
    image: "assets/02-settings.png",
    badge: "150 Balanced Items",
    title: "Prof & Subprof",
    subtitle: "Shuffled Questions & Choices",
    zoomTarget: { scale: 1.26, x: 46, y: 74 },
    line: "Select Professional or Subprofessional level and practice 150 balanced items.",
  },
  {
    id: "guide",
    image: "assets/04-guide.png",
    badge: "Verified Sources",
    title: "Legal & CSC Basis",
    subtitle: "1987 Constitution & R.A. 6713",
    zoomTarget: { scale: 1.18, x: 50, y: 55 },
    line: "Read clear explanations backed by the 1987 Constitution and CSC guidelines.",
  },
  {
    id: "customize",
    image: "assets/03-customize.png",
    badge: "3D Avatar",
    title: "Custom Examinee",
    subtitle: "Floating Name & Look Tracking",
    zoomTarget: { scale: 1.22, x: 66, y: 48 },
    line: "Customize your 3D avatar and join shared classrooms with live room chat.",
  },
  {
    id: "classroom",
    image: "assets/05-classroom.png",
    badge: "Pomodoro Break",
    title: "5-Min Free Roam",
    subtitle: "Walk & Hydrate Every 15 Mins",
    zoomTarget: { scale: 1.24, x: 35, y: 52 },
    line: "Take a five-minute water break every 15 minutes. Try the beta today.",
  },
];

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

async function generateAudioWithTimings() {
  fs.mkdirSync(ASSETS_DIR, { recursive: true });
  const fullText = SCENES.map((s) => s.line).join(" ");

  const tts = new MsEdgeTTS();
  await tts.setMetadata(
    TTS_VOICE,
    OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3,
    { wordBoundaryEnabled: true }
  );

  const tmpAudioDir = path.join(ASSETS_DIR, "_tts_tmp");
  fs.rmSync(tmpAudioDir, { recursive: true, force: true });
  fs.mkdirSync(tmpAudioDir, { recursive: true });

  const result = await tts.toFile(tmpAudioDir, fullText);
  const destMp3 = path.join(ASSETS_DIR, "voiceover.mp3");
  fs.copyFileSync(result.audioFilePath, destMp3);

  let metadata = [];
  if (result.metadataFilePath && fs.existsSync(result.metadataFilePath)) {
    const raw = JSON.parse(fs.readFileSync(result.metadataFilePath, "utf8"));
    if (Array.isArray(raw?.Metadata)) {
      metadata = raw.Metadata.filter((m) => m.Type === "WordBoundary").map((m) => ({
        word: m.Data?.text?.Text || "",
        startSec: (m.Data?.Offset || 0) / 10_000_000,
        durationSec: (m.Data?.Duration || 0) / 10_000_000,
      }));
    }
  }

  fs.rmSync(tmpAudioDir, { recursive: true, force: true });

  // Estimate total duration from MP3 bitrate (48 kbps = 6000 bytes/sec) if metadata empty
  const stats = fs.statSync(destMp3);
  const approxDurationSec = Math.max(18, stats.size / 6000);
  const lastWordEnd =
    metadata.length > 0
      ? metadata[metadata.length - 1].startSec +
        metadata[metadata.length - 1].durationSec
      : approxDurationSec;

  const totalDurationSec = Math.max(approxDurationSec, lastWordEnd) + 1.2;

  fs.writeFileSync(
    path.join(PROMO_VIDEO_DIR, "src", "generated-manifest.json"),
    JSON.stringify(
      {
        totalDurationSec,
        scenes: SCENES,
        words: metadata,
      },
      null,
      2
    )
  );
  console.log(
    `Voiceover generated (${totalDurationSec.toFixed(2)}s, ${metadata.length} word timings).`
  );
}

async function captureScreenshots() {
  fs.mkdirSync(ASSETS_DIR, { recursive: true });
  const browser = await chromium.launch({
    channel: "chrome",
    headless: false,
    args: [
      "--use-gl=angle",
      "--use-angle=d3d11",
      "--ignore-gpu-blocklist",
      "--window-size=1920,1080",
    ],
  });

  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();

  try {
    // Capture Main Menu first
    await page.goto(PROMO_URL, { waitUntil: "networkidle" });
    await page.waitForTimeout(2500);
    await page.screenshot({ path: path.join(ASSETS_DIR, "01-menu.png") });

    // Customize Avatar (from Main Menu "CUSTOMIZATION" tab)
    const customizeBtn = page.locator("button:has-text('CUSTOMIZATION')").first();
    await customizeBtn.waitFor({ state: "visible", timeout: 8000 });
    await customizeBtn.click();
    await page.waitForTimeout(2200);
    await page.screenshot({ path: path.join(ASSETS_DIR, "03-customize.png") });

    // Settings (visible in AppShell sidebar)
    const settingsBtn = page.locator("button:has-text('Settings')").first();
    await settingsBtn.waitFor({ state: "visible", timeout: 8000 });
    await settingsBtn.click();
    await page.waitForTimeout(900);
    await page.evaluate(() => window.scrollBy(0, 120));
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(ASSETS_DIR, "02-settings.png") });

    // About & Study Guide (from Main Menu)
    await page.goto(PROMO_URL, { waitUntil: "networkidle" });
    await page.waitForTimeout(1200);
    const guideBtn = page.locator("button:has-text('About & Study Guide')").first();
    await guideBtn.waitFor({ state: "visible", timeout: 8000 });
    await guideBtn.click();
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(ASSETS_DIR, "04-guide.png") });

    // 3D Classroom (live signed-in room if credentials provided, else /login 3D preview)
    if (PROMO_EMAIL && PROMO_PASSWORD) {
      await page.goto(`${PROMO_URL}/login?next=start-exam`, {
        waitUntil: "networkidle",
      });
      await page.fill('input[type="email"]', PROMO_EMAIL);
      await page.fill('input[type="password"]', PROMO_PASSWORD);
      await page.click('button[type="submit"]');
      await page.waitForTimeout(4500);
      await page.screenshot({ path: path.join(ASSETS_DIR, "05-classroom.png") });
    } else {
      await page.goto(`${PROMO_URL}/login`, { waitUntil: "networkidle" });
      await page.waitForTimeout(3200);
      await page.screenshot({ path: path.join(ASSETS_DIR, "05-classroom.png") });
    }
  } finally {
    await context.close();
    await browser.close();
  }
  console.log("Captured 5 crisp 1920x1080 PNG screenshots.");
}

async function main() {
  let serverProc = null;
  if (!process.env.PROMO_URL) {
    console.log(`Starting local Next.js server on ${PROMO_URL}...`);
    const nextBin = path.join(CSE_ROOT, "node_modules", "next", "dist", "bin", "next");
    serverProc = spawn(process.execPath, [nextBin, "start", "-p", PROMO_PORT], {
      cwd: CSE_ROOT,
      stdio: "ignore",
    });
    await waitForServer(PROMO_URL);
  }

  try {
    await generateAudioWithTimings();
    await captureScreenshots();
  } finally {
    if (serverProc) serverProc.kill();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
