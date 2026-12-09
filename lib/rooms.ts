import { getAuthenticatedUserId, getSupabaseClient } from "./supabase";
import type { ExamLevel } from "./types";

export const MAX_ROOM_SEATS = 6;

export interface ExamRoom {
  id: string;
  code: string;
  name: string;
  level: ExamLevel;
  host_player_id?: string | null;
  max_seats: number;
  status: "open" | "in_progress" | "closed";
  created_at: string;
}

export interface RoomSeat {
  id: string;
  room_id: string;
  seat_number: number; // 1 to 6
  player_id: string;
  display_name: string;
  shirt_color: string;
  answered_count: number;
  score: number;
  status?: "taking" | "submitting" | "finished";
  joined_at: string;
}

export interface RoomWithSeats extends ExamRoom {
  seats: RoomSeat[];
}

export async function listRoomsWithSeats(): Promise<{
  rooms: RoomWithSeats[];
  schemaMissing: boolean;
  error: string | null;
}> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return {
      rooms: [],
      schemaMissing: false,
      error: "Supabase is not configured.",
    };
  }

  const { data: roomsData, error: roomsError } = await supabase
    .from("exam_rooms")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(20);

  if (roomsError) {
    const missing =
      roomsError.code === "42P01" ||
      roomsError.message.toLowerCase().includes("does not exist") ||
      roomsError.message.toLowerCase().includes("schema cache");
    return {
      rooms: [],
      schemaMissing: missing,
      error: roomsError.message,
    };
  }

  const rooms = (roomsData ?? []) as ExamRoom[];
  if (rooms.length === 0) {
    return { rooms: [], schemaMissing: false, error: null };
  }

  const roomIds = rooms.map((r) => r.id);
  const { data: seatsData, error: seatsError } = await supabase
    .from("room_seats")
    .select("*")
    .in("room_id", roomIds)
    .order("seat_number", { ascending: true });

  if (seatsError) {
    return { rooms: [], schemaMissing: false, error: seatsError.message };
  }

  const seats = (seatsData ?? []) as RoomSeat[];
  const byRoom = new Map<string, RoomSeat[]>();
  for (const seat of seats) {
    const list = byRoom.get(seat.room_id) ?? [];
    list.push(seat);
    byRoom.set(seat.room_id, list);
  }

  return {
    rooms: rooms.map((r) => ({ ...r, seats: byRoom.get(r.id) ?? [] })),
    schemaMissing: false,
    error: null,
  };
}

const ROOM_COOLDOWN_MS = 60_000;
const LAST_CREATED_KEY = "cse_last_room_created_ms";

export function getCreateRoomCooldownRemainingSeconds(): number {
  if (typeof window === "undefined") return 0;
  try {
    const raw = window.localStorage.getItem(LAST_CREATED_KEY);
    if (!raw) return 0;
    const elapsed = Date.now() - Number(raw);
    if (elapsed >= ROOM_COOLDOWN_MS) return 0;
    return Math.ceil((ROOM_COOLDOWN_MS - elapsed) / 1000);
  } catch {
    return 0;
  }
}

export async function createAndJoinRoom(
  name: string,
  level: ExamLevel,
  displayName: string,
  shirtColor = "#1D4ED8"
): Promise<{
  room: ExamRoom | null;
  seat: RoomSeat | null;
  error: string | null;
}> {
  const supabase = getSupabaseClient();
  const userId = await getAuthenticatedUserId();
  if (!supabase || !userId) {
    return {
      room: null,
      seat: null,
      error: "Please sign in to create a room.",
    };
  }

  const cooldownLeft = getCreateRoomCooldownRemainingSeconds();
  if (cooldownLeft > 0) {
    return {
      room: null,
      seat: null,
      error: `Please wait ${cooldownLeft}s before creating another room.`,
    };
  }

  const cleanName = name.trim().slice(0, 40) || "Study Hall";
  const cleanPlayer = displayName.trim().slice(0, 24) || "Examinee";

  const { data: rpcData, error: rpcError } = await supabase.rpc(
    "create_and_join_room",
    {
      p_name: cleanName,
      p_level: level,
      p_display_name: cleanPlayer,
      p_shirt_color: shirtColor,
    }
  );

  if (!rpcError && rpcData) {
    try {
      window.localStorage.setItem(LAST_CREATED_KEY, String(Date.now()));
    } catch {
      // Ignore storage errors
    }
    const payload = rpcData as { room: ExamRoom; seat: RoomSeat };
    return { room: payload.room, seat: payload.seat, error: null };
  }

  if (rpcError) {
    if (rpcError.message.includes("UNAUTHENTICATED")) {
      return { room: null, seat: null, error: "Please sign in first." };
    }
    if (rpcError.message.includes("RATE_LIMITED")) {
      return {
        room: null,
        seat: null,
        error: "Rate limit: wait 60 seconds before creating another room.",
      };
    }
    if (rpcError.message.includes("ALREADY_HOSTING")) {
      return {
        room: null,
        seat: null,
        error: "You are already hosting an active room.",
      };
    }
    if (rpcError.message.includes("ROOM_CAP_REACHED")) {
      return {
        room: null,
        seat: null,
        error: "Room limit reached. Join an existing open room.",
      };
    }
    return { room: null, seat: null, error: rpcError.message };
  }

  return { room: null, seat: null, error: "Could not create room." };
}

export async function joinRoomSeat(
  roomId: string,
  seatNumber: number,
  displayName: string,
  shirtColor: string
): Promise<{ seat: RoomSeat | null; error: string | null }> {
  const supabase = getSupabaseClient();
  const userId = await getAuthenticatedUserId();
  if (!supabase || !userId) {
    return { seat: null, error: "Please sign in to join a room." };
  }

  if (seatNumber < 1 || seatNumber > MAX_ROOM_SEATS) {
    return { seat: null, error: "Seat number must be between 1 and 6." };
  }

  const cleanName = displayName.trim().slice(0, 24) || "Examinee";

  const { data: rpcData, error: rpcError } = await supabase.rpc(
    "claim_room_seat",
    {
      p_room_id: roomId,
      p_seat_number: seatNumber,
      p_display_name: cleanName,
      p_shirt_color: shirtColor,
    }
  );

  if (!rpcError && rpcData) {
    return { seat: rpcData as RoomSeat, error: null };
  }

  if (rpcError) {
    if (rpcError.message.includes("SEAT_TAKEN")) {
      return { seat: null, error: "That seat is already taken." };
    }
    if (rpcError.message.includes("UNAUTHENTICATED")) {
      return { seat: null, error: "Please sign in first." };
    }
    return { seat: null, error: rpcError.message };
  }

  return { seat: null, error: "Could not join seat." };
}

export async function updateSeatProgress(
  roomId: string,
  answeredCount: number,
  score: number,
  status: "taking" | "submitting" | "finished" = "taking"
): Promise<void> {
  const supabase = getSupabaseClient();
  const userId = await getAuthenticatedUserId();
  if (!supabase || !userId) return;

  await supabase
    .from("room_seats")
    .update({ answered_count: answeredCount, score, status })
    .eq("room_id", roomId)
    .eq("player_id", userId);
}

export async function leaveRoomSeat(roomId: string): Promise<void> {
  const supabase = getSupabaseClient();
  const userId = await getAuthenticatedUserId();
  if (!supabase || !userId) return;

  await supabase
    .from("room_seats")
    .delete()
    .eq("room_id", roomId)
    .eq("player_id", userId);
}

export async function autoJoinAvailableRoom(
  level: ExamLevel,
  displayName: string,
  shirtColor = "#1D4ED8"
): Promise<{ room: ExamRoom | null; seat: RoomSeat | null }> {
  const { rooms, schemaMissing, error } = await listRoomsWithSeats();
  if (schemaMissing || error) {
    return { room: null, seat: null };
  }

  for (const r of rooms) {
    if (
      r.level === level &&
      r.status === "open" &&
      r.seats.length < MAX_ROOM_SEATS
    ) {
      const taken = new Set(r.seats.map((s) => s.seat_number));
      for (let seatNum = 1; seatNum <= MAX_ROOM_SEATS; seatNum++) {
        if (!taken.has(seatNum)) {
          const joined = await joinRoomSeat(
            r.id,
            seatNum,
            displayName,
            shirtColor
          );
          if (joined.seat) {
            return { room: r, seat: joined.seat };
          }
        }
      }
    }
  }

  const created = await createAndJoinRoom(
    `${level === "professional" ? "Professional" : "Subprofessional"} Hall`,
    level,
    displayName,
    shirtColor
  );
  return { room: created.room, seat: created.seat };
}
