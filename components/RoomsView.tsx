"use client";

import { useCallback, useEffect, useState } from "react";
import {
  IconCheck,
  IconCopy,
  IconPlus,
  IconRefresh,
  IconUsers,
  IconX,
} from "@tabler/icons-react";
import {
  createAndJoinRoom,
  getCreateRoomCooldownRemainingSeconds,
  joinRoomSeat,
  listRoomsWithSeats,
  MAX_ROOM_SEATS,
  type ExamRoom,
  type RoomSeat,
  type RoomWithSeats,
} from "@/lib/rooms";
import { EXAM_LEVEL_META } from "@/lib/sources";
import { getSupabaseClient } from "@/lib/supabase";
import type { ExamLevel } from "@/lib/types";

const SCHEMA_SQL_SNIPPET = `-- Run supabase/schema.sql in Supabase SQL Editor`;

interface RoomsViewProps {
  defaultLevel: ExamLevel;
  displayName: string;
  shirtColor: string;
  onJoinRoom: (room: ExamRoom, seat: RoomSeat) => void;
}

export function RoomsView({
  defaultLevel,
  displayName,
  shirtColor,
  onJoinRoom,
}: RoomsViewProps) {
  const [rooms, setRooms] = useState<RoomWithSeats[]>([]);
  const [loading, setLoading] = useState(true);
  const [schemaMissing, setSchemaMissing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedSql, setCopiedSql] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newRoomName, setNewRoomName] = useState("");
  const [newRoomLevel, setNewRoomLevel] = useState<ExamLevel>(defaultLevel);
  const [creating, setCreating] = useState(false);
  const [joiningKey, setJoiningKey] = useState<string | null>(null);
  const [cooldownSec, setCooldownSec] = useState(0);

  useEffect(() => {
    queueMicrotask(() => {
      setCooldownSec(getCreateRoomCooldownRemainingSeconds());
    });
    const timer = setInterval(() => {
      setCooldownSec(getCreateRoomCooldownRemainingSeconds());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const refreshRooms = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    const res = await listRoomsWithSeats();
    setRooms(res.rooms);
    setSchemaMissing(res.schemaMissing);
    setErrorMsg(res.error);
    if (!silent) setLoading(false);
  }, []);

  useEffect(() => {
    queueMicrotask(() => {
      void refreshRooms();
    });
    const pollId = window.setInterval(() => refreshRooms(true), 2500);

    const supabase = getSupabaseClient();
    if (!supabase) {
      return () => window.clearInterval(pollId);
    }

    const channel = supabase
      .channel("lobby_rooms_sync")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "room_seats" },
        () => {
          refreshRooms(true);
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "exam_rooms" },
        () => {
          refreshRooms(true);
        }
      )
      .subscribe();

    return () => {
      window.clearInterval(pollId);
      supabase.removeChannel(channel);
    };
  }, [refreshRooms]);

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setErrorMsg(null);

    const fallbackName = `${EXAM_LEVEL_META[newRoomLevel].label} Hall`;
    const { room, seat, error } = await createAndJoinRoom(
      newRoomName.trim() || fallbackName,
      newRoomLevel,
      displayName,
      shirtColor
    );

    setCreating(false);

    if (error || !room || !seat) {
      setErrorMsg(error ?? "Could not create room.");
      setCooldownSec(getCreateRoomCooldownRemainingSeconds());
      return;
    }

    setNewRoomName("");
    setShowCreateModal(false);
    onJoinRoom(room, seat);
  };

  const handlePickSeat = async (room: RoomWithSeats, seatNum: number) => {
    setJoiningKey(`${room.id}-${seatNum}`);
    setErrorMsg(null);
    const { seat, error } = await joinRoomSeat(
      room.id,
      seatNum,
      displayName,
      shirtColor
    );
    setJoiningKey(null);

    if (error || !seat) {
      setErrorMsg(error ?? "Could not join seat.");
      await refreshRooms();
      return;
    }

    onJoinRoom(room, seat);
  };

  const handleCopySql = () => {
    navigator.clipboard?.writeText(SCHEMA_SQL_SNIPPET);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2000);
  };

  return (
    <main className="mx-auto max-w-6xl px-5 py-6 sm:px-8 sm:py-7">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-rule pb-4 pr-12">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-ink">
            Exam Rooms
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Pick an open seat in any 6-seat classroom or create a new room.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => refreshRooms(false)}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-rule bg-sheet px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-rule-strong"
          >
            <IconRefresh size={14} stroke={1.75} />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setNewRoomLevel(defaultLevel);
              setShowCreateModal(true);
            }}
            disabled={schemaMissing || cooldownSec > 0}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-cobalt px-3.5 py-1.5 font-display text-xs font-semibold text-white transition-colors hover:bg-cobalt-hover disabled:opacity-50"
          >
            <IconPlus size={15} stroke={1.75} />
            <span>
              {cooldownSec > 0 ? `Wait ${cooldownSec}s` : "Create Room"}
            </span>
          </button>
        </div>
      </header>

      {/* Create Room Modal */}
      {showCreateModal && (
        <div
          onClick={() => setShowCreateModal(false)}
          className="fixed inset-0 z-40 flex items-center justify-center bg-ink/20 p-4 backdrop-blur-[2px]"
        >
          <form
            role="dialog"
            aria-modal="true"
            aria-label="Create 6-Seat Room"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleCreateRoom}
            className="animate-view-enter w-full max-w-md rounded-2xl border border-rule bg-sheet/95 p-5 shadow-[0_20px_60px_rgba(20,23,31,0.22)] backdrop-blur-md sm:p-6"
          >
            <div className="flex items-center justify-between border-b border-rule pb-3">
              <h2 className="font-display text-base font-semibold text-ink">
                Create 6-Seat Room
              </h2>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                aria-label="Close modal"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rule bg-paper text-ink-muted hover:border-rule-strong hover:text-ink"
              >
                <IconX size={15} stroke={1.75} />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="new-room-name"
                  className="block text-xs font-medium text-ink-muted"
                >
                  Room Name
                </label>
                <input
                  id="new-room-name"
                  type="text"
                  maxLength={40}
                  value={newRoomName}
                  onChange={(e) => setNewRoomName(e.target.value)}
                  placeholder="Study Hall A"
                  autoFocus
                  className="mt-1.5 min-h-10 w-full rounded-lg border border-rule bg-paper px-3 py-2 text-sm text-ink focus:border-cobalt focus:outline-none"
                />
              </div>

              <div>
                <span className="block text-xs font-medium text-ink-muted">
                  Exam Type
                </span>
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  {(["professional", "subprofessional"] as const).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setNewRoomLevel(lvl)}
                      aria-pressed={newRoomLevel === lvl}
                      className={`min-h-10 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                        newRoomLevel === lvl
                          ? "border-cobalt bg-cobalt-tint text-cobalt"
                          : "border-rule bg-paper text-ink-muted hover:border-rule-strong"
                      }`}
                    >
                      {EXAM_LEVEL_META[lvl].label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2 border-t border-rule pt-4">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="min-h-9 rounded-lg border border-rule bg-paper px-3.5 py-1.5 text-xs font-medium text-ink hover:border-rule-strong"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={creating}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-cobalt px-4 py-1.5 font-display text-xs font-semibold text-white transition-colors hover:bg-cobalt-hover disabled:opacity-50"
              >
                <IconPlus size={14} stroke={1.75} />
                <span>{creating ? "Creating..." : "Create Room"}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {schemaMissing && (
        <div
          role="alert"
          className="mt-5 rounded-xl border border-flag-border bg-flag-bg p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-sm font-semibold text-ink">
              Supabase Tables Required
            </h2>
            <button
              type="button"
              onClick={handleCopySql}
              className="inline-flex items-center gap-1 rounded border border-rule bg-sheet px-2.5 py-1 text-xs font-medium text-ink hover:border-cobalt"
            >
              {copiedSql ? (
                <IconCheck size={13} className="text-pass" />
              ) : (
                <IconCopy size={13} />
              )}
              <span>{copiedSql ? "Copied" : "Copy Note"}</span>
            </button>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
            Run <code className="font-mono text-ink">supabase/schema.sql</code>{" "}
            in your Supabase SQL Editor, then click Refresh.
          </p>
        </div>
      )}

      {errorMsg && !schemaMissing && (
        <div
          role="alert"
          className="mt-4 rounded-lg border border-fail-border bg-fail-bg px-4 py-3 text-xs font-medium text-fail"
        >
          {errorMsg}
        </div>
      )}

      <section className="mt-6" aria-label="Available rooms">
        {loading ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-44 rounded-xl border border-rule bg-sheet/70 p-5"
              />
            ))}
          </div>
        ) : rooms.length === 0 ? (
          <div className="rounded-xl border border-rule bg-sheet p-6 text-sm text-ink-muted">
            No rooms found. Click Create Room to open a new 6-seat classroom.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {rooms.map((room) => {
              const occupied = room.seats.length;
              const isFull = occupied >= MAX_ROOM_SEATS;
              const seatMap = new Map(
                room.seats.map((s) => [s.seat_number, s])
              );

              return (
                <article
                  key={room.id}
                  className="min-w-0 overflow-hidden rounded-xl border border-rule bg-sheet p-4 sm:p-5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="min-w-0 truncate font-display text-base font-semibold text-ink">
                      {room.name}
                    </h3>

                    <span
                      className={`inline-flex shrink-0 items-center gap-1 rounded border px-2 py-0.5 font-mono text-xs font-semibold tabular-nums ${
                        isFull
                          ? "border-fail-border bg-fail-bg text-fail"
                          : "border-pass-border bg-pass-bg text-pass"
                      }`}
                    >
                      <IconUsers size={12} stroke={1.75} />
                      <span>
                        {occupied}/{MAX_ROOM_SEATS}
                      </span>
                    </span>
                  </div>

                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs">
                    <span className="rounded border border-rule bg-paper px-2 py-0.5 font-mono text-[11px] font-medium text-ink-muted">
                      {room.code}
                    </span>
                    <span className="rounded border border-rule bg-ledger px-2 py-0.5 text-[11px] font-medium text-ink">
                      {EXAM_LEVEL_META[room.level].label}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-2">
                    {[1, 2, 3, 4, 5, 6].map((seatNum) => {
                      const occupant = seatMap.get(seatNum);
                      const isJoining = joiningKey === `${room.id}-${seatNum}`;

                      if (occupant) {
                        return (
                          <div
                            key={seatNum}
                            className="flex min-h-11 flex-col justify-center rounded-lg border border-rule bg-ledger px-2.5 py-1.5 text-left"
                          >
                            <div className="flex items-center gap-1.5">
                              <span
                                className="h-2.5 w-2.5 shrink-0 rounded-full"
                                style={{
                                  backgroundColor: occupant.shirt_color,
                                }}
                              />
                              <span className="truncate text-xs font-semibold text-ink">
                                {occupant.display_name}
                              </span>
                            </div>
                            <span className="font-mono text-[10px] text-ink-subtle">
                              Seat {seatNum}
                              {room.host_player_id === occupant.player_id
                                ? " | Host"
                                : ""}
                            </span>
                          </div>
                        );
                      }

                      return (
                        <button
                          key={seatNum}
                          type="button"
                          disabled={Boolean(joiningKey)}
                          onClick={() => handlePickSeat(room, seatNum)}
                          className="flex min-h-11 flex-col items-start justify-center rounded-lg border border-dashed border-cobalt-border bg-cobalt-tint/50 px-2.5 py-1.5 text-left transition-colors hover:border-cobalt hover:bg-cobalt-tint active:translate-y-px"
                        >
                          <span className="font-mono text-xs font-semibold text-cobalt">
                            {isJoining ? "Joining..." : `Seat ${seatNum}`}
                          </span>
                          <span className="text-[10px] text-ink-muted">
                            Join seat
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
