import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("../node_modules/playwright-core");
const { MsEdgeTTS, OUTPUT_FORMAT } = require("../node_modules/msedge-tts");
const ffmpegPath = require("../node_modules/ffmpeg-static");

const PROMO_VIDEO_DIR = process.cwd();
const CSE_ROOT = path.resolve(PROMO_VIDEO_DIR, "..");
const ASSETS_DIR = path.join(PROMO_VIDEO_DIR, "public", "assets");

const PROMO_PORT = process.env.PROMO_PORT || "3100";
const PROMO_URL = process.env.PROMO_URL || `http://127.0.0.1:${PROMO_PORT}`;
const PROMO_EMAIL = process.env.PROMO_EMAIL || "";
const PROMO_PASSWORD = process.env.PROMO_PASSWORD || "";
const TTS_VOICE = process.env.PROMO_VOICE || "en-US-AndrewNeural";

export const SCENES = [
  {
    id: "menu",
    badge: "Free 3D CSE Reviewer",
    title: "ServiceSure",
    subtitle: "Philippine Civil Service Exam",
    zoomTarget: { scale: 1.12, x: 58, y: 46 },
    line: "Meet ServiceSure, a free 3D reviewer for the Philippine Civil Service Exam.",
  },
  {
    id: "customize",
    badge: "3D Avatar",
    title: "Custom Examinee",
    subtitle: "Floating Name & Look Tracking",
    zoomTarget: { scale: 1.18, x: 64, y: 48 },
    line: "Customize your 3D avatar and join shared classrooms with live room chat.",
  },
  {
    id: "settings",
    badge: "150 Balanced Items",
    title: "Prof & Subprof",
    subtitle: "Shuffled Questions & Choices",
    zoomTarget: { scale: 1.22, x: 46, y: 72 },
    line: "Select Professional or Subprofessional level and practice 150 balanced items.",
  },
  {
    id: "guide",
    badge: "Verified Sources",
    title: "Legal & CSC Basis",
    subtitle: "1987 Constitution & R.A. 6713",
    zoomTarget: { scale: 1.15, x: 50, y: 54 },
    line: "Read clear explanations backed by the 1987 Constitution and CSC guidelines.",
  },
  {
    id: "classroom",
    badge: "Pomodoro Break",
    title: "5-Min Free Roam",
    subtitle: "Walk & Hydrate Every 15 Mins",
    zoomTarget: { scale: 1.2, x: 34, y: 52 },
    line: "Take a five-minute water break every 15 minutes. Try the beta today.",
  },
];

function runCommand(cmd, args, cwd = PROMO_VIDEO_DIR) {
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

async function generateBgMusic(durationSec = 30) {
  const destMusic = path.join(ASSETS_DIR, "bg-music.mp3");
  // Warm lo-fi synth chord pulse (C4-E4-G4-B4 + bass C3) with soft lowpass & fade
  const filter = [
    `aevalsrc='0.18*sin(2*PI*130.81*t)+0.14*sin(2*PI*261.63*t)+0.11*sin(2*PI*329.63*t)+0.10*sin(2*PI*392.00*t)+0.08*sin(2*PI*493.88*t)*(0.5+0.5*sin(2*PI*2.0*t))':d=${durationSec}:s=44100`,
    `lowpass=f=950`,
    `afade=t=in:st=0:d=1.2`,
    `afade=t=out:st=${Math.max(1, durationSec - 2)}:d=2`,
  ].join(",");

  await runCommand(ffmpegPath, [
    "-y",
    "-f",
    "lavfi",
    "-i",
    `anullsrc=r=44100:cl=stereo:d=${durationSec}`,
    "-filter_complex",
    filter,
    "-c:a",
    "libmp3lame",
    "-b:a",
    "128k",
    destMusic,
  ]);
  console.log("Synthesized upbeat background music (bg-music.mp3).");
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
  return totalDurationSec;
}

async function smoothClick(page, locator) {
  await locator.waitFor({ state: "visible", timeout: 8000 });
  const box = await locator.boundingBox();
  if (box) {
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, {
      steps: 18,
    });
    await page.waitForTimeout(220);
  }
  await locator.click();
}

async function captureLiveDemoVideo(targetDurationSec) {
  const tmpVideoDir = path.join(ASSETS_DIR, "_vid_tmp");
  fs.rmSync(tmpVideoDir, { recursive: true, force: true });
  fs.mkdirSync(tmpVideoDir, { recursive: true });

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
      dir: tmpVideoDir,
      size: { width: 1280, height: 720 },
    },
  });
  const page = await context.newPage();
  const video = page.video();

  try {
    // 1. Main Menu + live 3D background hover
    await page.goto(PROMO_URL, { waitUntil: "networkidle" });
    await page.waitForTimeout(2600);
    const startBtn = page.locator("button:has-text('Start Exam')").first();
    if (await startBtn.count()) {
      const b = await startBtn.boundingBox();
      if (b) await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 20 });
    }
    await page.waitForTimeout(1600);

    // 2. Customize Avatar (interactive shirt/hair changes + 3D turntable)
    const customizeBtn = page.locator("button:has-text('CUSTOMIZATION')").first();
    await smoothClick(page, customizeBtn);
    await page.waitForTimeout(1600);
    await page.mouse.move(840, 380);
    await page.mouse.down();
    await page.mouse.move(990, 370, { steps: 24 });
    await page.mouse.up();
    await page.waitForTimeout(1500);

    // 3. Settings (scroll smoothly & highlight 150 balanced items)
    const settingsBtn = page.locator("button:has-text('Settings')").first();
    await smoothClick(page, settingsBtn);
    await page.waitForTimeout(1000);
    await page.evaluate(() => window.scrollBy({ top: 180, behavior: "smooth" }));
    await page.waitForTimeout(1800);
    const allBtn = page.locator("button:has-text('All (')").first();
    if (await allBtn.count()) {
      await smoothClick(page, allBtn);
      await page.waitForTimeout(1400);
    }

    // 4. About & Study Guide (smooth scroll)
    await page.goto(PROMO_URL, { waitUntil: "networkidle" });
    await page.waitForTimeout(1000);
    const guideBtn = page.locator("button:has-text('About & Study Guide')").first();
    await smoothClick(page, guideBtn);
    await page.waitForTimeout(1200);
    await page.evaluate(() => window.scrollBy({ top: 280, behavior: "smooth" }));
    await page.waitForTimeout(2200);

    // 5. 3D Classroom Live Preview (or signed-in room if credentials provided)
    if (PROMO_EMAIL && PROMO_PASSWORD) {
      await page.goto(`${PROMO_URL}/login?next=start-exam`, {
        waitUntil: "networkidle",
      });
      await page.fill('input[type="email"]', PROMO_EMAIL);
      await page.fill('input[type="password"]', PROMO_PASSWORD);
      await page.click('button[type="submit"]');
      await page.waitForTimeout(4500);
      await page.mouse.move(640, 360);
      await page.mouse.down();
      await page.mouse.move(820, 350, { steps: 26 });
      await page.mouse.up();
      await page.waitForTimeout(1400);
      await page.keyboard.press("e");
      await page.waitForTimeout(2400);
    } else {
      await page.goto(`${PROMO_URL}/login`, { waitUntil: "networkidle" });
      await page.waitForTimeout(5500);
    }
  } finally {
    await context.close();
    await browser.close();
  }

  const rawWebm = await video.path();
  const destMp4 = path.join(ASSETS_DIR, "demo-live.mp4");

  // Transcode to smooth CFR 30fps MP4 with gentle padding so Remotion <OffthreadVideo> never runs short
  await runCommand(ffmpegPath, [
    "-y",
    "-i",
    rawWebm,
    "-vf",
    `tpad=stop_mode=clone:stop_duration=8,scale=1920:1080:flags=lanczos`,
    "-r",
    "30",
    "-t",
    String(Math.ceil(targetDurationSec + 1)),
    "-c:v",
    "libx264",
    "-preset",
    "fast",
    "-crf",
    "17",
    "-pix_fmt",
    "yuv420p",
    "-an",
    destMp4,
  ]);

  fs.rmSync(tmpVideoDir, { recursive: true, force: true });
  console.log("Saved live-movement video clip (demo-live.mp4).");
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
    const durationSec = await generateAudioWithTimings();
    await generateBgMusic(Math.ceil(durationSec + 2));
    await captureLiveDemoVideo(durationSec);
  } finally {
    if (serverProc) serverProc.kill();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
