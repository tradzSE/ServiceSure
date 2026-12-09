<div align="center">
  <img src="public/img/logo.png" alt="ServiceSure Logo" width="84" />
  <h1>ServiceSure</h1>
  <p>
    <strong>Interactive 3D Multiplayer Philippine Civil Service Exam (CSE) Reviewer</strong>
  </p>
  <p>
    <img src="https://img.shields.io/badge/Next.js-16-14171F?style=flat-square&logo=nextdotjs" alt="Next.js 16" />
    <img src="https://img.shields.io/badge/React-19-1D4ED8?style=flat-square&logo=react" alt="React 19" />
    <img src="https://img.shields.io/badge/TypeScript-5-1D4ED8?style=flat-square&logo=typescript" alt="TypeScript 5" />
    <img src="https://img.shields.io/badge/Three.js-0.187-14171F?style=flat-square&logo=threedotjs" alt="Three.js" />
    <img src="https://img.shields.io/badge/Supabase-Auth%20%26%20Realtime-15803D?style=flat-square&logo=supabase" alt="Supabase" />
    <img src="https://img.shields.io/badge/Tailwind%20CSS-v4-1D4ED8?style=flat-square&logo=tailwindcss" alt="Tailwind CSS v4" />
  </p>
</div>

---

## Overview

**ServiceSure** is a web-based Philippine Civil Service Exam (CSE) practice platform set inside a live 3D 6-seat classroom. Examinees can practice solo or join live 6-seat rooms with other users, read source-cited test booklets directly on a 3D desk, chat in real time, and watch their character walk up to the proctor's table when submitting their exam.

---

## Features

- **3D Examination Classroom (`Three.js` + `CSS3DRenderer`)**
  - First-person seated perspective with 360° camera look, adjustable desk test booklet (`70%`–`140%`), Scantron item sheet popover, and a 2.6-second walk-to-proctor paper submission cutscene.
  - Philippine classroom environment featuring a waving Philippine flag stand, live digital wall clock, cork bulletin board, split AC unit, potted plants, and Poly Haven CC0 1K PBR floor, wood, and plaster textures with `RoomEnvironment` + `ACESFilmicToneMapping`.
- **6-Seat Live Multiplayer Rooms (`Supabase`)**
  - Create custom rooms (Professional or Subprofessional) with automatic host-seat assignment, 60-second creation rate limiting, and automatic cleanup when the last examinee leaves.
  - Real-time seat sync, 360° classmate head-tracking over Supabase Realtime Broadcast, and floating 3D nameplates above occupied seats.
  - Roblox-style **Room Chat** (`/` to focus on desktop, `Escape` to unfocus, compact mobile pill with unread indicator) plus green `SYSTEM:` join, submission, and leave notifications.
- **Character Customization**
  - Interactive 3D turntable preview (`Idle`, `Seated`, `Walk` animations) powered by `GLTFLoader` and `THREE.AnimationMixer` with 18 selectable Kenney Mini-Characters (CC0).
- **CSE Coverage & Study Tools**
  - **Professional & Subprofessional** tracks covering Verbal, Numerical, Analytical, Clerical, and General Information (Philippine Constitution, R.A. 6713, Peace & Human Rights, Environmental Management).
  - **Study Mode** (instant explanations + source links + streak XP) and **Timed Mock Mode** (`80.00%` passing rating target).
  - Personal **Progress & History**, **Saved Items** deck, and **About & Study Guide**.
- **Authenticated Accounts & Asset Caching**
  - Email and password authentication with password security meter, `authenticated`-only RLS policies, and `auth.uid()`-bound RPCs.
  - Long-term `immutable` browser caching for 3D models, PBR textures, audio, and images.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| Framework | Next.js 16 (App Router, Turbopack), React 19, TypeScript 5 |
| Styling & Icons | Tailwind CSS v4, `@tabler/icons-react` |
| Typography | `Orbitron`, `Rajdhani`, `Inter`, `Oxanium` (`next/font/google`) |
| 3D Engine | `three` (`WebGLRenderer`, `CSS3DRenderer`, `GLTFLoader`, `AnimationMixer`, `RoomEnvironment`) |
| Backend & Realtime | Supabase (`Auth`, `PostgreSQL` + RLS + RPCs, `Realtime` Postgres Changes & Broadcast) |
| Testing & Linting | Vitest 3, ESLint 9 (`eslint-config-next`) |

---

## Getting Started

### 1. Clone & Install

```bash
git clone https://github.com/tradzSE/ServiceSure.git
cd ServiceSure
npm install
```

### 2. Configure Environment Variables

Copy the example environment file and add your Supabase project credentials:

```bash
cp .env.example .env.local
```

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

### 3. Set Up the Supabase Database

1. Open your **Supabase Dashboard -> SQL Editor**.
2. Paste and run the contents of [`supabase/schema.sql`](supabase/schema.sql).
3. In **Authentication -> Providers -> Email**, ensure Email/Password sign-in is enabled.

### 4. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the Next.js development server (Turbopack) |
| `npm run build` | Type-check and create an optimized production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint across the codebase |
| `npm test` | Run unit tests with Vitest |

---

## Project Structure

```text
├── app/
│   ├── globals.css          # Theme tokens and typography rules
│   ├── icon.png             # App favicon
│   ├── layout.tsx           # Root layout, Google fonts, and Open Graph metadata
│   ├── login/page.tsx       # Full-screen 2-column Sign In / Create Account page
│   └── page.tsx             # Main lobby, exam runner, and results orchestration
├── components/
│   ├── AuthGateView.tsx     # Email/password form + password security meter
│   ├── CharacterPreview3D.tsx # Interactive 3D turntable preview
│   ├── CustomizeView.tsx    # Character model picker & display name studio
│   ├── ExamRoom3D.tsx       # Live 6-seat 3D classroom, CSS3D paper, & head tracking
│   ├── ExamRunner.tsx       # Test booklet UI, Scantron popover, audio, & room chat
│   ├── ExamSimulationPreview.tsx # Auto-playing 3D exam preview on /login
│   ├── GameMenuView.tsx     # Top slash navigation (EXAM / CUSTOMIZATION / SETTINGS)
│   ├── LobbyRoom3D.tsx      # Persistent 3D classroom background
│   ├── RoomsView.tsx        # Live 6-seat room browser & Create Room modal
│   └── ...                  # HistoryView, SavedItemsView, SettingsView, StudyGuideView
├── lib/
│   ├── auth.ts              # Supabase email/password auth helpers
│   ├── characterBuilder.ts  # Procedural fallback rig & 3D floating nameplates
│   ├── classroomDecor.ts    # Philippine flag, corkboard, plants, AC, water dispenser
│   ├── classroomPosters.ts  # Back-wall sponsor banner placeholder
│   ├── exam.ts              # Question selection, scoring, streaks, and XP logic
│   ├── kenneyCharacters.ts  # Cached GLTFLoader + AnimationMixer for Kenney models
│   ├── pbrTextures.ts       # Poly Haven 1K PBR material loader
│   ├── profile.ts           # Per-user local & Supabase profile persistence
│   ├── questions.ts         # Source-cited CSE Professional & Subprofessional items
│   ├── rooms.ts             # Supabase room creation, seat claiming, and cleanup
│   └── storage.ts           # Attempt history & bookmark storage
├── public/
│   ├── audio/               # Exam audio feedback
│   ├── img/                 # ServiceSure brand logo
│   ├── models/              # Kenney Mini-Characters (CC0) GLB models & previews
│   └── textures/            # Poly Haven (CC0) 1K PBR textures
├── supabase/
│   └── schema.sql           # Tables, RLS policies, RPCs, triggers, & Realtime setup
└── docs/
    ├── ARCHITECTURE.md      # Technical architecture & realtime data flow
    └── DEPLOYMENT.md        # Production & beta deployment checklist
```

---

## Documentation

- [Architecture Guide](docs/ARCHITECTURE.md)
- [Deployment Checklist](docs/DEPLOYMENT.md)
- [Product Specification](PRODUCT.md)

---

## Credits & Licenses

- **3D Characters**: [Kenney Mini-Characters 1](https://kenney.nl/assets/mini-characters-1) (CC0 1.0 Public Domain)
- **3D PBR Textures**: [Poly Haven](https://polyhaven.com/) (`brown_floor_tiles`, `ash_veneer`, `beige_wall_001` — CC0)
- **Exam References**: Civil Service Commission (CSC) examination coverage and the 1987 Philippine Constitution / R.A. 6713 public domain statutes.
