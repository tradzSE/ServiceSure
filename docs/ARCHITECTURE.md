# Architecture Overview

## Frontend Views & Routing

- **`/` ([`app/page.tsx`](../app/page.tsx))**: Renders [`GameMenuView`](../components/GameMenuView.tsx) with top slash navigation (`EXAM / CUSTOMIZATION / SETTINGS`) over the persistent [`LobbyRoom3D`](../components/LobbyRoom3D.tsx) backdrop. Protected actions (**Start Exam**, **Exam Rooms**) redirect unauthenticated visitors to `/login?next=...`.
- **`/login` ([`app/login/page.tsx`](../app/login/page.tsx))**: Full-viewport 2-column authentication page pairing [`ExamSimulationPreview`](../components/ExamSimulationPreview.tsx) (auto-playing 3D `ExamRoom3D` demo) with [`AuthGateView`](../components/AuthGateView.tsx).

## 3D Classroom & Avatar Pipeline

- **Lighting & Materials**: [`LobbyRoom3D`](../components/LobbyRoom3D.tsx), [`ExamRoom3D`](../components/ExamRoom3D.tsx), and [`CharacterPreview3D`](../components/CharacterPreview3D.tsx) use `THREE.ACESFilmicToneMapping` and `PMREMGenerator` with `RoomEnvironment` for indirect bounce lighting, paired with Poly Haven 1K PBR diffuse/normal/roughness maps via [`lib/pbrTextures.ts`](../lib/pbrTextures.ts).
- **Characters & Animation**: [`lib/kenneyCharacters.ts`](../lib/kenneyCharacters.ts) caches `GLTFLoader` promises for `character-a` through `character-r` and clones scenes with `THREE.AnimationMixer` (`idle`, `sit`, `walk`). Procedural fallback rigs and floating 3D nameplates live in [`lib/characterBuilder.ts`](../lib/characterBuilder.ts).
- **Interactive Desk Paper**: [`ExamRoom3D`](../components/ExamRoom3D.tsx) mounts the React test booklet into a `CSS3DObject` via `CSS3DRenderer` and `createPortal`, keeping DOM form/button accessibility inside the 3D scene.

## Multiplayer & Security (`Supabase`)

- **Authentication**: Email & password auth only (`anon` privileges revoked in [`supabase/schema.sql`](../supabase/schema.sql)).
- **Database & RLS**:
  - `exam_rooms`, `room_seats`, and `player_profiles` restrict writes to `authenticated` users bound to `auth.uid()::text`.
  - `create_and_join_room` enforces a 60-second host creation cooldown, 1 active hosted room per user, and a 20-room cap.
  - `claim_room_seat` performs an atomic seat upsert (`on conflict (room_id, player_id) do update`) to prevent race conditions and accidental empty-room cleanup on seat switch.
  - `trg_cleanup_empty_room` automatically deletes user-created rooms when the final seat leaves.
- **Realtime Sync**:
  - `room_seats` and `exam_rooms` sync via Supabase `postgres_changes` plus a 2.5-second polling fallback in [`ExamRunner`](../components/ExamRunner.tsx) and [`RoomsView`](../components/RoomsView.tsx).
  - Live 360° head-look coordinates (`look`) and in-room messages (`chat`) broadcast ephemerally over the `room_seats_<roomId>` Realtime channel.
