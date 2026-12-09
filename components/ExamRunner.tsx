"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  IconArrowLeft,
  IconArrowRight,
  IconBookmark,
  IconBookmarkFilled,
  IconCheck,
  IconChevronDown,
  IconChevronUp,
  IconClock,
  IconDroplet,
  IconExternalLink,
  IconFlag,
  IconFlagFilled,
  IconMessageCircle,
  IconMinus,
  IconPlus,
  IconSend,
  IconVolume,
  IconVolumeOff,
  IconX,
} from "@tabler/icons-react";
import { formatDuration, getRecommendedDurationSeconds } from "@/lib/exam";
import {
  leaveRoomSeat,
  updateSeatProgress,
  type ExamRoom,
  type RoomSeat,
} from "@/lib/rooms";
import { EXAM_LEVEL_META, SUBJECT_META } from "@/lib/sources";
import { getSupabaseClient } from "@/lib/supabase";
import type { ExamConfig, Question } from "@/lib/types";
import { ExamProgressBar } from "./ExamProgressBar";
import type { RoomFeedbackState } from "./ExamRoom3D";

const ExamRoom3D = dynamic(
  () => import("./ExamRoom3D").then((m) => m.ExamRoom3D),
  { ssr: false }
);

const OPTION_LETTERS = ["A", "B", "C", "D"] as const;
const POMODORO_STUDY_SECONDS = 15 * 60;
const POMODORO_BREAK_SECONDS = 5 * 60;

interface ExamRunnerProps {
  config: ExamConfig;
  questions: Question[];
  bookmarkedIds: string[];
  activeRoom?: ExamRoom | null;
  activeSeat?: RoomSeat | null;
  onToggleBookmark: (questionId: string) => void;
  onFinish: (
    answers: Record<string, number>,
    flaggedIds: string[],
    elapsedSeconds: number
  ) => void;
  onExit: () => void;
}

export function ExamRunner({
  config,
  questions,
  bookmarkedIds,
  activeRoom = null,
  activeSeat = null,
  onToggleBookmark,
  onFinish,
  onExit,
}: ExamRunnerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [showItemSheet, setShowItemSheet] = useState(false);
  const [confirmSubmit, setConfirmSubmit] = useState(false);

  const [streak, setStreak] = useState(0);
  const [sessionXp, setSessionXp] = useState(0);
  const [isViewingPaper, setIsViewingPaper] = useState(false);
  const [isSubmittingPaper, setIsSubmittingPaper] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [paperScale, setPaperScale] = useState(1);
  const [roomSeats, setRoomSeats] = useState<RoomSeat[] | null>(null);
  const [remoteLooks, setRemoteLooks] = useState<
    Record<number, { yaw: number; pitch: number }>
  >({});
  const [remoteWaterBreaks, setRemoteWaterBreaks] = useState<
    Record<number, boolean>
  >({});
  const [remoteRoams, setRemoteRoams] = useState<
    Record<number, { x: number; z: number; yaw: number; moving: boolean }>
  >({});
  const [isOnWaterBreak, setIsOnWaterBreak] = useState(false);
  const [nearDispenser, setNearDispenser] = useState(false);
  const [drankWater, setDrankWater] = useState(false);
  const [studySecondsSinceBreak, setStudySecondsSinceBreak] = useState(0);
  const [breakRemainingSeconds, setBreakRemainingSeconds] = useState(
    POMODORO_BREAK_SECONDS
  );
  const [chatMessages, setChatMessages] = useState<
    { id: string; kind: "system" | "chat"; sender?: string; text: string }[]
  >([]);
  const [chatInput, setChatInput] = useState("");
  const [chatOpen, setChatOpen] = useState(true);
  const [unreadChat, setUnreadChat] = useState(false);
  const [chatCooldownUntil, setChatCooldownUntil] = useState(0);
  const [chatRateLimitNotice, setChatRateLimitNotice] = useState<string | null>(
    null
  );
  const chatScrollRef = useRef<HTMLDivElement>(null);
  const chatInputRef = useRef<HTMLInputElement>(null);
  const chatSendTimesRef = useRef<number[]>([]);
  const chatOpenRef = useRef(chatOpen);
  useEffect(() => {
    chatOpenRef.current = chatOpen;
  }, [chatOpen]);
  useEffect(() => {
    if (typeof window !== "undefined" && window.innerWidth < 640) {
      queueMicrotask(() => setChatOpen(false));
    }
  }, []);
  const prevSeatsRef = useRef<Map<number, RoomSeat> | null>(null);
  const roomChannelRef = useRef<ReturnType<
    NonNullable<ReturnType<typeof getSupabaseClient>>["channel"]
  > | null>(null);

  // Sync live seats, join/leave system messages, and room chat
  useEffect(() => {
    if (!activeRoom) {
      queueMicrotask(() => {
        setRoomSeats(null);
        setRemoteLooks({});
        setChatMessages([]);
      });
      prevSeatsRef.current = null;
      roomChannelRef.current = null;
      return;
    }
    const supabase = getSupabaseClient();
    if (!supabase) return;

    const pushSystemMessage = (text: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setChatMessages((prev) =>
        [...prev, { id, kind: "system" as const, text }].slice(-40)
      );
      if (!chatOpenRef.current) setUnreadChat(true);
    };

    const pushChatMessage = (sender: string, text: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setChatMessages((prev) =>
        [...prev, { id, kind: "chat" as const, sender, text }].slice(-40)
      );
      if (!chatOpenRef.current) setUnreadChat(true);
    };

    queueMicrotask(() => {
      setChatMessages([
        {
          id: `sys-welcome-${Date.now()}`,
          kind: "system",
          text: `SYSTEM: ${activeSeat?.display_name ?? "You"} joined the room`,
        },
      ]);
    });

    const loadSeats = async () => {
      const { data } = await supabase
        .from("room_seats")
        .select("*")
        .eq("room_id", activeRoom.id)
        .order("seat_number", { ascending: true });
      if (!data) return;

      const nextSeats = data as RoomSeat[];
      setRoomSeats(nextSeats);

      const nextMap = new Map(nextSeats.map((s) => [s.seat_number, s]));
      const prevMap = prevSeatsRef.current;

      if (prevMap) {
        for (const s of nextSeats) {
          if (s.player_id === activeSeat?.player_id) continue;
          const prev = prevMap.get(s.seat_number);
          if (!prev || prev.player_id !== s.player_id) {
            pushSystemMessage(`SYSTEM: ${s.display_name} joined the room`);
          } else if (prev.status !== "submitting" && s.status === "submitting") {
            pushSystemMessage(
              `SYSTEM: ${s.display_name} is passing their paper`
            );
          }
        }
        for (const [seatNum, prev] of prevMap.entries()) {
          if (prev.player_id === activeSeat?.player_id) continue;
          if (!nextMap.has(seatNum)) {
            pushSystemMessage(`SYSTEM: ${prev.display_name} left the room`);
          }
        }
      }

      prevSeatsRef.current = nextMap;
    };

    loadSeats();
    const pollId = window.setInterval(loadSeats, 2500);

    const channel = supabase
      .channel(`room_seats_${activeRoom.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "room_seats",
          filter: `room_id=eq.${activeRoom.id}`,
        },
        () => {
          loadSeats();
        }
      )
      .on("broadcast", { event: "look" }, ({ payload }) => {
        if (
          !payload ||
          typeof payload.seatNumber !== "number" ||
          payload.seatNumber === activeSeat?.seat_number
        ) {
          return;
        }
        setRemoteLooks((prev) => ({
          ...prev,
          [payload.seatNumber]: {
            yaw: Number(payload.yaw) || 0,
            pitch: Number(payload.pitch) || -0.18,
          },
        }));
      })
      .on("broadcast", { event: "break" }, ({ payload }) => {
        if (
          !payload ||
          typeof payload.seatNumber !== "number" ||
          payload.seatNumber === activeSeat?.seat_number
        ) {
          return;
        }
        const onBreak = Boolean(payload.onBreak);
        setRemoteWaterBreaks((prev) => ({
          ...prev,
          [payload.seatNumber]: onBreak,
        }));
        const who =
          typeof payload.displayName === "string"
            ? payload.displayName
            : `Seat ${payload.seatNumber}`;
        pushSystemMessage(
          onBreak
            ? `SYSTEM: ${who} went for a 5-min water break`
            : `SYSTEM: ${who} returned to their desk`
        );
      })
      .on("broadcast", { event: "roam" }, ({ payload }) => {
        if (
          !payload ||
          typeof payload.seatNumber !== "number" ||
          payload.seatNumber === activeSeat?.seat_number
        ) {
          return;
        }
        setRemoteRoams((prev) => ({
          ...prev,
          [payload.seatNumber]: {
            x: Number(payload.x) || 0,
            z: Number(payload.z) || 0,
            yaw: Number(payload.yaw) || 0,
            moving: Boolean(payload.moving),
          },
        }));
      })
      .on("broadcast", { event: "chat" }, ({ payload }) => {
        if (!payload || typeof payload.text !== "string") return;
        if (payload.playerId === activeSeat?.player_id) return;
        pushChatMessage(
          typeof payload.sender === "string" ? payload.sender : "Examinee",
          payload.text
        );
      })
      .subscribe();
    roomChannelRef.current = channel;

    const handlePageHide = () => {
      leaveRoomSeat(activeRoom.id);
    };
    window.addEventListener("pagehide", handlePageHide);

    return () => {
      window.clearInterval(pollId);
      window.removeEventListener("pagehide", handlePageHide);
      roomChannelRef.current = null;
      supabase.removeChannel(channel);
    };
  }, [activeRoom, activeSeat?.player_id, activeSeat?.seat_number, activeSeat?.display_name]);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [chatMessages, chatOpen]);

  useEffect(() => {
    if (chatCooldownUntil <= 0) return;
    const tick = () => {
      const remainingMs = chatCooldownUntil - Date.now();
      if (remainingMs <= 0) {
        setChatCooldownUntil(0);
        setChatRateLimitNotice(null);
      } else {
        const secs = Math.ceil(remainingMs / 1000);
        setChatRateLimitNotice(
          `Slow down - wait ${secs}s before sending another message.`
        );
      }
    };
    tick();
    const id = window.setInterval(tick, 250);
    return () => window.clearInterval(id);
  }, [chatCooldownUntil]);

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    const text = chatInput.trim().slice(0, 160);
    if (!text || !activeRoom) return;

    const now = Date.now();
    if (now < chatCooldownUntil) {
      const secs = Math.max(1, Math.ceil((chatCooldownUntil - now) / 1000));
      setChatRateLimitNotice(
        `Slow down - wait ${secs}s before sending another message.`
      );
      return;
    }

    const recent = chatSendTimesRef.current.filter((ts) => now - ts < 10_000);
    const lastSent = recent[recent.length - 1] ?? 0;

    if (now - lastSent < 1200) {
      const until = lastSent + 1200;
      setChatCooldownUntil(until);
      return;
    }

    if (recent.length >= 4) {
      const until = now + 5000;
      setChatCooldownUntil(until);
      return;
    }

    chatSendTimesRef.current = [...recent, now];
    setChatRateLimitNotice(null);

    const sender = activeSeat?.display_name ?? "Examinee";
    const id = `${now}-${Math.random().toString(36).slice(2, 6)}`;
    setChatMessages((prev) =>
      [...prev, { id, kind: "chat" as const, sender, text }].slice(-40)
    );
    setChatInput("");
    roomChannelRef.current?.send({
      type: "broadcast",
      event: "chat",
      payload: {
        playerId: activeSeat?.player_id ?? "",
        sender,
        text,
      },
    });
  };

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("cse_paper_scale_v1");
      if (saved) {
        const parsed = Number(saved);
        if (parsed >= 0.7 && parsed <= 1.4) {
          queueMicrotask(() => setPaperScale(parsed));
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const updatePaperScale = (next: number) => {
    const clamped = Math.round(Math.min(1.4, Math.max(0.7, next)) * 100) / 100;
    setPaperScale(clamped);
    try {
      window.localStorage.setItem("cse_paper_scale_v1", String(clamped));
    } catch {
      // Ignore storage errors
    }
  };

  const popoverRef = useRef<HTMLDivElement>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const buffersRef = useRef<{
    correct: AudioBuffer | null;
  }>({ correct: null });
  const activeSourceRef = useRef<AudioBufferSourceNode | null>(null);

  // Preload and decode correct-answer audio into memory
  useEffect(() => {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    audioCtxRef.current = ctx;

    const loadCorrectClip = async () => {
      try {
        const res = await fetch("/audio/correct.mp3");
        const arr = await res.arrayBuffer();
        buffersRef.current.correct = await ctx.decodeAudioData(arr);
      } catch {
        // Ignore fetch/decode errors
      }
    };

    loadCorrectClip();

    return () => {
      activeSourceRef.current?.stop();
      ctx.close().catch(() => {});
    };
  }, []);

  const totalTimeBudget = getRecommendedDurationSeconds(
    questions.length,
    config.level
  );
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const currentQuestion = questions[currentIndex];
  const answeredCount = Object.keys(answers).length;
  const remainingSeconds = Math.max(0, totalTimeBudget - elapsedSeconds);
  const isTimeLow = config.mode === "timed" && remainingSeconds <= 120;

  const submitExam = useCallback(() => {
    if (isSubmittingPaper) return;
    setIsSubmittingPaper(true);
    setIsViewingPaper(false);
    setShowItemSheet(false);
    setConfirmSubmit(false);

    const flaggedIds = Object.keys(flagged).filter((id) => flagged[id]);
    const finalScore = questions.reduce(
      (sum, q) => (answers[q.id] === q.correctIndex ? sum + 1 : sum),
      0
    );

    if (activeRoom) {
      updateSeatProgress(
        activeRoom.id,
        Object.keys(answers).length,
        finalScore,
        "submitting"
      );
    }

    setTimeout(() => {
      if (activeRoom) {
        updateSeatProgress(
          activeRoom.id,
          Object.keys(answers).length,
          finalScore,
          "finished"
        );
      }
      onFinish(answers, flaggedIds, elapsedSeconds);
    }, 2600);
  }, [activeRoom, answers, elapsedSeconds, flagged, isSubmittingPaper, onFinish, questions]);

  const startWaterBreak = useCallback(() => {
    if (isSubmittingPaper || isOnWaterBreak) return;
    setIsViewingPaper(false);
    setShowItemSheet(false);
    setDrankWater(false);
    setNearDispenser(false);
    setIsOnWaterBreak(true);
    setBreakRemainingSeconds(POMODORO_BREAK_SECONDS);
    if (activeRoom && activeSeat) {
      roomChannelRef.current?.send({
        type: "broadcast",
        event: "break",
        payload: {
          seatNumber: activeSeat.seat_number,
          displayName: activeSeat.display_name,
          onBreak: true,
        },
      });
      setChatMessages((prev) =>
        [
          ...prev,
          {
            id: `sys-brk-${Date.now()}`,
            kind: "system" as const,
            text: `SYSTEM: ${activeSeat.display_name} went for a 5-min water break`,
          },
        ].slice(-40)
      );
    }
  }, [activeRoom, activeSeat, isOnWaterBreak, isSubmittingPaper]);

  const endWaterBreak = useCallback(() => {
    if (!isOnWaterBreak) return;
    setIsOnWaterBreak(false);
    setStudySecondsSinceBreak(0);
    setBreakRemainingSeconds(POMODORO_BREAK_SECONDS);
    if (activeRoom && activeSeat) {
      roomChannelRef.current?.send({
        type: "broadcast",
        event: "break",
        payload: {
          seatNumber: activeSeat.seat_number,
          displayName: activeSeat.display_name,
          onBreak: false,
        },
      });
      setChatMessages((prev) =>
        [
          ...prev,
          {
            id: `sys-ret-${Date.now()}`,
            kind: "system" as const,
            text: `SYSTEM: ${activeSeat.display_name} returned to their desk`,
          },
        ].slice(-40)
      );
    }
  }, [activeRoom, activeSeat, isOnWaterBreak]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (isSubmittingPaper) return;
      if (isOnWaterBreak) {
        setBreakRemainingSeconds((prev) => {
          if (prev <= 1) {
            queueMicrotask(endWaterBreak);
            return 0;
          }
          return prev - 1;
        });
        return;
      }

      setElapsedSeconds((prev) => prev + 1);
      setStudySecondsSinceBreak((prev) => {
        const next = prev + 1;
        if (next >= POMODORO_STUDY_SECONDS) {
          queueMicrotask(startWaterBreak);
          return 0;
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [endWaterBreak, isOnWaterBreak, isSubmittingPaper, startWaterBreak]);

  useEffect(() => {
    if (config.mode === "timed" && elapsedSeconds >= totalTimeBudget) {
      queueMicrotask(submitExam);
    }
  }, [config.mode, elapsedSeconds, submitExam, totalTimeBudget]);

  useEffect(() => {
    if (!showItemSheet) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(e.target as Node)
      ) {
        setShowItemSheet(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showItemSheet]);

  const playCorrectSound = useCallback(() => {
    if (!soundEnabled) return;

    const ctx = audioCtxRef.current;
    const buffer = buffersRef.current.correct;

    if (ctx && buffer) {
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }
      try {
        activeSourceRef.current?.stop();
      } catch {
        // Ignore if already stopped
      }

      const source = ctx.createBufferSource();
      const gain = ctx.createGain();
      gain.gain.value = 0.7;
      source.buffer = buffer;
      source.connect(gain);
      gain.connect(ctx.destination);

      const offset = Math.min(2, Math.max(0, buffer.duration - 0.5));
      source.start(0, offset, 2);
      activeSourceRef.current = source;
      return;
    }

    const audio = new Audio("/audio/correct.mp3");
    audio.volume = 0.7;
    audio.currentTime = 2;
    audio.play().catch(() => {});
    setTimeout(() => audio.pause(), 2000);
  }, [soundEnabled]);

  const selectOption = useCallback(
    (optionIndex: number) => {
      if (!currentQuestion) return;
      if (config.mode === "study" && answers[currentQuestion.id] !== undefined) {
        return;
      }
      setConfirmSubmit(false);
      const nextAnswers = { ...answers, [currentQuestion.id]: optionIndex };
      setAnswers(nextAnswers);

      if (activeRoom) {
        const nextCount = Object.keys(nextAnswers).length;
        const nextScore = questions.reduce(
          (sum, q) =>
            nextAnswers[q.id] === q.correctIndex ? sum + 1 : sum,
          0
        );
        updateSeatProgress(activeRoom.id, nextCount, nextScore);
      }

      if (config.mode === "study") {
        if (optionIndex === currentQuestion.correctIndex) {
          playCorrectSound();
          const nextStreak = streak + 1;
          setStreak(nextStreak);
          setSessionXp((prev) => prev + (nextStreak >= 3 ? 15 : 10));
        } else {
          setStreak(0);
        }
      }
    },
    [activeRoom, answers, config.mode, currentQuestion, playCorrectSound, questions, streak]
  );

  const toggleFlag = useCallback(() => {
    if (!currentQuestion) return;
    setFlagged((prev) => ({
      ...prev,
      [currentQuestion.id]: !prev[currentQuestion.id],
    }));
  }, [currentQuestion]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        (e.target instanceof HTMLElement && e.target.isContentEditable)
      ) {
        return;
      }
      const key = e.key.toLowerCase();

      if (e.key === "/" && activeRoom) {
        e.preventDefault();
        setChatOpen(true);
        setUnreadChat(false);
        requestAnimationFrame(() => chatInputRef.current?.focus());
        return;
      }

      if (key === "e") {
        if (!isOnWaterBreak && !isSubmittingPaper) {
          setIsViewingPaper((prev) => !prev);
        }
        return;
      }

      if (!isViewingPaper) return;

      if (key === "1" || key === "a") selectOption(0);
      else if (key === "2" || key === "b") selectOption(1);
      else if (key === "3" || key === "c") selectOption(2);
      else if (key === "4" || key === "d") selectOption(3);
      else if (key === "arrowleft") {
        setConfirmSubmit(false);
        setCurrentIndex((i) => Math.max(0, i - 1));
      } else if (key === "arrowright") {
        setConfirmSubmit(false);
        setCurrentIndex((i) => Math.min(questions.length - 1, i + 1));
      } else if (key === "f") {
        toggleFlag();
      } else if (key === "escape" && showItemSheet) {
        setShowItemSheet(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeRoom, isViewingPaper, questions.length, selectOption, showItemSheet, toggleFlag]);

  if (!currentQuestion) return null;

  const selectedOption = answers[currentQuestion.id];
  const isAnswered = selectedOption !== undefined;
  const isFlagged = Boolean(flagged[currentQuestion.id]);
  const isBookmarked = bookmarkedIds.includes(currentQuestion.id);
  const showStudyFeedback = config.mode === "study" && isAnswered;
  const isCorrect = selectedOption === currentQuestion.correctIndex;
  const isLast = currentIndex === questions.length - 1;
  const roomFeedback: RoomFeedbackState = !showStudyFeedback
    ? "idle"
    : isCorrect
    ? "correct"
    : "incorrect";

  const handleFinishClick = () => {
    const unanswered = questions.length - answeredCount;
    if (unanswered > 0 && !confirmSubmit) {
      setConfirmSubmit(true);
      setIsViewingPaper(true);
      setShowItemSheet(false);
      return;
    }
    submitExam();
  };

  // Printed Test Booklet rendered directly onto the 3D desk surface
  const printedPaperSheet = (
    <article className="rounded-sm border border-rule-strong bg-[#FFFEFA] p-5 shadow-[0_4px_16px_rgba(20,23,31,0.12)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cobalt pb-2.5">
        <div>
          <div className="font-mono text-[10px] font-semibold tracking-wider text-ink-subtle">
            CIVIL SERVICE EXAMINATION | TEST BOOKLET
          </div>
          <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-ink">
              {SUBJECT_META[currentQuestion.subject].label}
            </span>
            <span className="text-ink-subtle">|</span>
            <span className="text-ink-muted">{currentQuestion.topic}</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleBookmark(currentQuestion.id);
            }}
            aria-pressed={isBookmarked}
            className={`inline-flex min-h-7 items-center gap-1 rounded border px-2 py-0.5 text-xs font-medium transition-colors ${
              isBookmarked
                ? "border-cobalt-border bg-cobalt-tint text-cobalt"
                : "border-rule bg-paper text-ink-muted hover:border-rule-strong hover:text-ink"
            }`}
          >
            {isBookmarked ? (
              <IconBookmarkFilled size={13} />
            ) : (
              <IconBookmark size={13} stroke={1.75} />
            )}
            <span>{isBookmarked ? "Saved" : "Save"}</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleFlag();
            }}
            aria-pressed={isFlagged}
            className={`inline-flex min-h-7 items-center gap-1 rounded border px-2 py-0.5 text-xs font-medium transition-colors ${
              isFlagged
                ? "border-flag-border bg-flag-bg text-flag"
                : "border-rule bg-paper text-ink-muted hover:border-rule-strong hover:text-ink"
            }`}
          >
            {isFlagged ? (
              <IconFlagFilled size={13} />
            ) : (
              <IconFlag size={13} stroke={1.75} />
            )}
            <span>{isFlagged ? "Flagged" : "Flag"}</span>
            <kbd className="rounded border border-rule bg-sheet px-1 font-mono text-[10px] text-ink-subtle">
              F
            </kbd>
          </button>
        </div>
      </div>

      {/* Question Stem */}
      <div className="mt-3.5 flex items-baseline gap-2.5">
        <span className="shrink-0 font-mono text-sm font-bold text-cobalt tabular-nums">
          {currentIndex + 1}.
        </span>
        <h2 className="whitespace-pre-line font-sans text-[0.9375rem] font-medium leading-[1.55] text-ink">
          {currentQuestion.prompt}
        </h2>
      </div>

      {/* Scantron-Style Choices */}
      <div
        role="radiogroup"
        aria-label={`Choices for question ${currentIndex + 1}`}
        className="mt-3.5 divide-y divide-rule border-t border-b border-rule"
      >
        {currentQuestion.options.map((optionText, idx) => {
          const isSelected = selectedOption === idx;
          const isCorrectOption = currentQuestion.correctIndex === idx;

          let rowClass = "bg-transparent text-ink hover:bg-paper/70";
          let bubbleClass = "border-ink-muted bg-transparent text-ink-muted";

          if (showStudyFeedback) {
            if (isCorrectOption) {
              rowClass = "bg-pass-bg text-ink";
              bubbleClass = "border-pass bg-pass text-white";
            } else if (isSelected && !isCorrectOption) {
              rowClass = "bg-fail-bg text-ink";
              bubbleClass = "border-fail bg-fail text-white";
            } else {
              rowClass = "text-ink-muted opacity-65";
            }
          } else if (isSelected) {
            rowClass = "bg-cobalt-tint/60 text-ink";
            bubbleClass = "border-cobalt bg-cobalt text-white";
          }

          return (
            <button
              key={idx}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={showStudyFeedback || !isViewingPaper}
              onClick={() => selectOption(idx)}
              className={`flex min-h-11 w-full items-center gap-3.5 px-3 py-2.5 text-left transition-colors ${rowClass}`}
            >
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 font-mono text-xs font-semibold leading-none transition-colors ${bubbleClass}`}
              >
                {OPTION_LETTERS[idx]}
              </span>
              <span className="flex-1 text-sm leading-snug">{optionText}</span>
              {showStudyFeedback && isCorrectOption && (
                <IconCheck
                  size={16}
                  stroke={2}
                  className="mt-0.5 shrink-0 text-pass"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Study Mode Feedback */}
      {showStudyFeedback && (
        <div
          role="status"
          className={`mt-3 rounded border p-3 ${
            isCorrect
              ? "border-pass-border bg-pass-bg"
              : "border-fail-border bg-fail-bg"
          }`}
        >
          <span
            className={`font-display text-xs font-semibold ${
              isCorrect ? "text-pass" : "text-fail"
            }`}
          >
            {isCorrect
              ? "Correct. You earned XP."
              : `Incorrect. The correct answer is ${
                  OPTION_LETTERS[currentQuestion.correctIndex]
                }.`}
          </span>
          <p className="mt-1 text-xs leading-relaxed text-ink">
            {currentQuestion.explanation}
          </p>
          <div className="mt-1.5 flex flex-wrap items-center gap-2 border-t border-rule/70 pt-1.5 text-[11px] text-ink-muted">
            <span className="font-medium text-ink">Source:</span>
            <span>{currentQuestion.source}</span>
            {currentQuestion.sourceUrl && (
              <a
                href={currentQuestion.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-medium text-cobalt hover:underline"
              >
                <span>Reference</span>
                <IconExternalLink size={11} stroke={1.75} />
              </a>
            )}
          </div>
        </div>
      )}

      {/* Inline Unanswered Confirmation */}
      {confirmSubmit && (
        <div
          role="alert"
          className="mt-4 flex flex-col justify-between gap-3 rounded border border-flag-border bg-flag-bg p-3 sm:flex-row sm:items-center"
        >
          <p className="text-xs text-ink">
            You have{" "}
            <strong className="font-mono font-semibold tabular-nums">
              {questions.length - answeredCount}
            </strong>{" "}
            unanswered item(s). Submit the exam now?
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setConfirmSubmit(false)}
              className="min-h-8 rounded-md border border-rule bg-sheet px-2.5 py-1 text-xs font-medium text-ink hover:border-rule-strong"
            >
              Continue Review
            </button>
            <button
              type="button"
              onClick={submitExam}
              className="min-h-8 rounded-md bg-cobalt px-2.5 py-1 text-xs font-semibold text-white hover:bg-cobalt-hover"
            >
              Submit Now
            </button>
          </div>
        </div>
      )}

      {/* Previous & Next Controls on the 3D Paper */}
      <div className="mt-5 flex items-center justify-between gap-3 pt-1">
        <button
          type="button"
          disabled={currentIndex === 0 || !isViewingPaper}
          onClick={() => {
            setConfirmSubmit(false);
            setCurrentIndex((i) => Math.max(0, i - 1));
          }}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-rule bg-paper px-3.5 py-1.5 font-display text-xs font-medium text-ink transition-colors hover:border-rule-strong active:translate-y-px disabled:cursor-not-allowed disabled:opacity-45"
        >
          <IconArrowLeft size={15} stroke={1.75} />
          <span>Previous</span>
        </button>

        {isLast ? (
          <button
            type="button"
            disabled={!isViewingPaper}
            onClick={handleFinishClick}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-cobalt px-4 py-1.5 font-display text-xs font-semibold text-white transition-colors hover:bg-cobalt-hover active:translate-y-px"
          >
            <span>Submit</span>
            <IconCheck size={15} stroke={1.75} />
          </button>
        ) : (
          <button
            type="button"
            disabled={!isViewingPaper}
            onClick={() => {
              setConfirmSubmit(false);
              setCurrentIndex((i) => Math.min(questions.length - 1, i + 1));
            }}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-cobalt px-4 py-1.5 font-display text-xs font-semibold text-white transition-colors hover:bg-cobalt-hover active:translate-y-px"
          >
            <span>Next</span>
            <IconArrowRight size={15} stroke={1.75} />
          </button>
        )}
      </div>
    </article>
  );

  return (
    <div className="relative flex h-dvh flex-col overflow-hidden bg-transparent">
      <ExamRoom3D
        questionIndex={currentIndex}
        feedback={roomFeedback}
        streak={streak}
        isViewingPaper={isViewingPaper}
        isSubmitting={isSubmittingPaper}
        isOnWaterBreak={isOnWaterBreak}
        paperScale={paperScale}
        playerSeatNumber={activeSeat?.seat_number ?? 5}
        roomSeats={roomSeats}
        remoteLooks={remoteLooks}
        remoteWaterBreaks={remoteWaterBreaks}
        remoteRoams={remoteRoams}
        onRoamChange={(x, z, yaw, moving) => {
          const ch = roomChannelRef.current;
          if (!ch || !activeSeat) return;
          ch.send({
            type: "broadcast",
            event: "roam",
            payload: { seatNumber: activeSeat.seat_number, x, z, yaw, moving },
          });
        }}
        onNearDispenserChange={setNearDispenser}
        onLookChange={(yaw, pitch) => {
          const ch = roomChannelRef.current;
          if (!ch || !activeSeat) return;
          ch.send({
            type: "broadcast",
            event: "look",
            payload: { seatNumber: activeSeat.seat_number, yaw, pitch },
          });
        }}
        onPaperClick={() => {
          if (!isSubmittingPaper) setIsViewingPaper(true);
        }}
        paperContent={printedPaperSheet}
      />

      {/* Single Compact Top App Bar */}
      <header className="relative z-10 shrink-0 border-b border-rule bg-sheet">
        <div className="flex w-full items-center justify-between gap-3 px-4 py-2 sm:px-6">
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onExit}
              className="inline-flex min-h-7 items-center gap-1 rounded-md border border-rule bg-paper px-2 py-1 text-xs font-medium text-ink-muted transition-colors hover:border-rule-strong hover:text-ink"
            >
              <IconX size={13} stroke={1.75} />
              <span>Exit</span>
            </button>

            <button
              type="button"
              onClick={() => setIsViewingPaper((prev) => !prev)}
              className={`inline-flex min-h-7 items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                isViewingPaper
                  ? "border-flag-border bg-flag-bg text-flag"
                  : "border-cobalt bg-cobalt text-white"
              }`}
            >
              <span>{isViewingPaper ? "Look Up" : "View Paper"}</span>
              <kbd className="hidden rounded border border-current/25 px-1 font-mono text-[10px] sm:inline">
                E
              </kbd>
            </button>
          </div>

          <div className="hidden min-w-0 flex-1 max-w-md sm:block">
            <ExamProgressBar
              currentIndex={currentIndex}
              answeredCount={answeredCount}
              totalCount={questions.length}
              streak={config.mode === "study" ? streak : 0}
              xp={config.mode === "study" ? sessionXp : 0}
            />
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <div
              role="group"
              aria-label="Paper size"
              className="hidden items-center rounded-md border border-rule bg-paper sm:inline-flex"
            >
              <button
                type="button"
                onClick={() => updatePaperScale(paperScale - 0.1)}
                disabled={paperScale <= 0.7}
                aria-label="Decrease paper size"
                className="inline-flex min-h-7 items-center px-1.5 text-ink-muted hover:text-ink disabled:opacity-40"
              >
                <IconMinus size={13} stroke={1.75} />
              </button>
              <button
                type="button"
                onClick={() => updatePaperScale(1)}
                title="Reset paper size to 100%"
                className="min-h-7 border-x border-rule px-2 font-mono text-[11px] font-medium text-ink tabular-nums hover:text-cobalt"
              >
                {Math.round(paperScale * 100)}%
              </button>
              <button
                type="button"
                onClick={() => updatePaperScale(paperScale + 0.1)}
                disabled={paperScale >= 1.4}
                aria-label="Increase paper size"
                className="inline-flex min-h-7 items-center px-1.5 text-ink-muted hover:text-ink disabled:opacity-40"
              >
                <IconPlus size={13} stroke={1.75} />
              </button>
            </div>

            <button
              type="button"
              onClick={() => (isOnWaterBreak ? endWaterBreak() : startWaterBreak())}
              disabled={isSubmittingPaper}
              title="Pomodoro water break (triggers every 15 mins for 5 mins)"
              className={`hidden items-center gap-1 rounded-md border px-2 py-1 font-mono text-[11px] font-semibold tabular-nums transition-colors sm:inline-flex ${
                isOnWaterBreak
                  ? "border-cobalt bg-cobalt-tint text-cobalt"
                  : "border-rule bg-paper text-ink-muted hover:border-rule-strong hover:text-ink"
              }`}
            >
              <IconDroplet size={13} stroke={1.85} className="text-cobalt" />
              <span>
                {isOnWaterBreak
                  ? `Break ${formatDuration(breakRemainingSeconds)}`
                  : `Break in ${formatDuration(
                      Math.max(0, POMODORO_STUDY_SECONDS - studySecondsSinceBreak)
                    )}`}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSoundEnabled((prev) => !prev)}
              aria-pressed={soundEnabled}
              aria-label={soundEnabled ? "Mute sound" : "Enable sound"}
              className="inline-flex min-h-7 items-center justify-center rounded-md border border-rule bg-paper px-2 py-1 text-ink-muted transition-colors hover:border-rule-strong hover:text-ink"
            >
              {soundEnabled ? (
                <IconVolume size={14} stroke={1.75} />
              ) : (
                <IconVolumeOff size={14} stroke={1.75} />
              )}
            </button>
            <span className="hidden font-display text-xs font-medium text-ink-muted md:inline">
              {activeRoom
                ? `${activeRoom.code} | Seat ${activeSeat?.seat_number ?? 1}`
                : EXAM_LEVEL_META[config.level].label}
            </span>
            {config.mode === "timed" ? (
              <div
                className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 font-mono text-xs font-semibold tabular-nums ${
                  isTimeLow
                    ? "border-fail-border bg-fail-bg text-fail"
                    : "border-rule bg-ledger text-ink"
                }`}
                aria-label="Time remaining"
              >
                <IconClock size={13} stroke={1.75} />
                <span>{formatDuration(remainingSeconds)}</span>
              </div>
            ) : (
              <span className="font-mono text-xs text-ink-subtle tabular-nums">
                {formatDuration(elapsedSeconds)}
              </span>
            )}
          </div>
        </div>

        <div className="px-4 pb-2 sm:hidden">
          <ExamProgressBar
            currentIndex={currentIndex}
            answeredCount={answeredCount}
            totalCount={questions.length}
            streak={config.mode === "study" ? streak : 0}
            xp={config.mode === "study" ? sessionXp : 0}
          />
        </div>
      </header>

      {/* Top-Right Room Roster & Live Chat System */}
      {activeRoom && (
        <aside
          aria-live="polite"
          aria-label="Room chat and join feed"
          className={`fixed right-3 top-24 z-20 flex flex-col overflow-hidden rounded-xl border border-rule bg-sheet/90 shadow-md backdrop-blur-md sm:right-5 sm:top-14 ${
            chatOpen ? "w-[270px] sm:w-[295px]" : "w-auto"
          }`}
        >
          <button
            type="button"
            onClick={() =>
              setChatOpen((prev) => {
                const next = !prev;
                if (next) setUnreadChat(false);
                return next;
              })
            }
            className={`flex items-center justify-between gap-2 px-3 py-2 text-left text-xs transition-colors hover:bg-paper/70 ${
              chatOpen ? "border-b border-rule" : ""
            }`}
          >
            <div className="flex items-center gap-2">
              <span
                className={`h-2 w-2 rounded-full ${
                  unreadChat && !chatOpen ? "bg-cobalt animate-ping" : "bg-pass animate-pulse"
                }`}
              />
              <IconMessageCircle size={14} stroke={1.75} className="text-cobalt" />
              <span className="font-display font-semibold text-ink">Chat</span>
              <span className="font-mono text-[11px] font-semibold text-ink-muted tabular-nums">
                {roomSeats ? roomSeats.filter((s) => s.status !== "finished").length : 1}/6
              </span>
            </div>
            {chatOpen ? (
              <IconChevronUp size={14} stroke={1.75} className="text-ink-subtle" />
            ) : (
              <IconChevronDown size={14} stroke={1.75} className="text-ink-subtle" />
            )}
          </button>

          {chatOpen && (
            <>
              <div
                ref={chatScrollRef}
                className="max-h-44 space-y-1.5 overflow-y-auto px-3 py-2 text-[11px]"
              >
                {chatMessages.map((msg) =>
                  msg.kind === "system" ? (
                    <div
                      key={msg.id}
                      className="rounded-md border border-pass-border bg-pass-bg/90 px-2 py-1 font-mono text-[10px] font-semibold text-pass"
                    >
                      {msg.text}
                    </div>
                  ) : (
                    <div
                      key={msg.id}
                      className="rounded-md bg-paper/85 px-2 py-1 leading-snug text-ink"
                    >
                      <span className="font-semibold text-cobalt">
                        {msg.sender}:{" "}
                      </span>
                      <span>{msg.text}</span>
                    </div>
                  )
                )}
              </div>

              {chatRateLimitNotice && (
                <div className="border-t border-warn-border bg-warn-bg/90 px-2.5 py-1 text-[10px] font-medium text-warn">
                  {chatRateLimitNotice}
                </div>
              )}

              <form
                onSubmit={handleSendChat}
                className="flex items-center gap-1.5 border-t border-rule bg-paper/75 px-2 py-1.5"
              >
                <input
                  ref={chatInputRef}
                  type="text"
                  maxLength={160}
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") {
                      e.currentTarget.blur();
                    }
                  }}
                  placeholder="Press / to chat..."
                  className="min-w-0 flex-1 rounded-md border border-rule bg-sheet px-2.5 py-1 text-xs text-ink focus:border-cobalt focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={chatCooldownUntil > 0}
                  aria-label="Send message"
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-cobalt text-white transition-colors hover:bg-cobalt-hover disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <IconSend size={13} stroke={1.85} />
                </button>
              </form>
            </>
          )}
        </aside>
      )}

      {/* Seated 3D Desk Prompt / Water Break / Submission */}
      {isSubmittingPaper ? (
        <main className="pointer-events-none relative z-10 flex flex-1 flex-col items-center justify-end px-4 pb-16">
          <div className="animate-pop-badge rounded-xl border border-rule bg-sheet px-5 py-3 text-sm font-semibold text-ink shadow-[0_8px_24px_rgba(20,23,31,0.14)]">
            Passing your exam paper to the proctor...
          </div>
        </main>
      ) : isOnWaterBreak ? (
        <main className="pointer-events-none relative z-10 flex flex-1 flex-col items-center justify-end px-4 pb-20 sm:pb-12">
          <div className="pointer-events-auto animate-pop-badge flex max-w-md flex-col items-center gap-2.5 rounded-xl border border-cobalt-border bg-sheet/95 px-5 py-4 text-center shadow-[0_12px_32px_rgba(20,23,31,0.18)] backdrop-blur-md">
            <div className="inline-flex items-center gap-2 font-display text-sm font-bold text-cobalt">
              <IconDroplet size={18} stroke={2} />
              <span>
                Free-Roam Water Break | {formatDuration(breakRemainingSeconds)}
              </span>
            </div>
            <p className="text-xs text-ink-muted">
              Walk around the room with WASD or Arrow keys and drag to look. Visit the water dispenser on the left wall!
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {nearDispenser && !drankWater && (
                <button
                  type="button"
                  onClick={() => {
                    setDrankWater(true);
                    if (activeRoom && activeSeat) {
                      setChatMessages((prev) =>
                        [
                          ...prev,
                          {
                            id: `sys-sip-${Date.now()}`,
                            kind: "system" as const,
                            text: `SYSTEM: ${activeSeat.display_name} drank water at the dispenser`,
                          },
                        ].slice(-40)
                      );
                    }
                  }}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-pass-border bg-pass-bg px-3.5 py-1.5 font-display text-xs font-semibold text-pass transition-colors hover:bg-pass hover:text-white"
                >
                  <IconDroplet size={14} stroke={2} />
                  <span>Drink Water</span>
                </button>
              )}
              {drankWater && (
                <span className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-pass-border bg-pass-bg px-3 py-1.5 text-xs font-semibold text-pass">
                  <IconCheck size={14} stroke={2} />
                  <span>Hydrated!</span>
                </span>
              )}
              <button
                type="button"
                onClick={endWaterBreak}
                className="inline-flex min-h-9 items-center gap-2 rounded-lg bg-cobalt px-4 py-1.5 font-display text-xs font-semibold text-white transition-colors hover:bg-cobalt-hover active:translate-y-px"
              >
                Return to Desk
              </button>
            </div>
          </div>
        </main>
      ) : (
        !isViewingPaper && (
          <main className="pointer-events-none relative z-10 flex flex-1 flex-col items-center justify-end px-4 pb-20 sm:pb-12">
            <div className="pointer-events-auto animate-pop-badge flex max-w-xs flex-col items-center gap-2 rounded-xl border border-rule bg-sheet px-4 py-3 text-center shadow-[0_8px_24px_rgba(20,23,31,0.14)] sm:max-w-none sm:px-5 sm:py-3.5">
              <p className="text-xs text-ink-muted">
                Drag to look around. Click the paper or press E to start.
              </p>
              <button
                type="button"
                onClick={() => setIsViewingPaper(true)}
                className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-cobalt px-5 py-2 font-display text-sm font-semibold text-white shadow-[0_1px_2px_rgba(20,23,31,0.12)] transition-colors hover:bg-cobalt-hover active:translate-y-px"
              >
                <kbd className="rounded border border-white/30 bg-white/15 px-1.5 py-0.5 font-mono text-xs">
                  E
                </kbd>
                <span>View Exam Paper</span>
              </button>
            </div>
          </main>
        )
      )}

      {/* Fixed Bottom-Right Scantron Answer Sheet */}
      <div
        ref={popoverRef}
        className="fixed bottom-4 right-4 z-30 sm:bottom-6 sm:right-6"
      >
        <div
          id="exam-item-sheet"
          role="dialog"
          aria-label="Scantron answer sheet"
          aria-hidden={!showItemSheet}
          className={`absolute bottom-12 right-0 w-72 origin-bottom-right rounded-xl border border-rule bg-sheet p-4 shadow-[0_8px_24px_rgba(20,23,31,0.14)] transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] sm:w-80 ${
            showItemSheet
              ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
              : "pointer-events-none translate-y-2 scale-95 opacity-0"
          }`}
        >
          <div className="mb-2.5 flex items-center justify-between border-b border-rule pb-2">
            <span className="font-display text-xs font-semibold text-ink">
              Scantron Sheet
            </span>
            <span className="font-mono text-xs text-ink-subtle tabular-nums">
              {answeredCount}/{questions.length}
            </span>
          </div>

          <div className="max-h-60 space-y-1 overflow-y-auto pr-1">
            {questions.map((q, idx) => {
              const chosen = answers[q.id];
              const itemFlagged = Boolean(flagged[q.id]);
              const active = idx === currentIndex;

              return (
                <button
                  key={q.id}
                  type="button"
                  tabIndex={showItemSheet ? 0 : -1}
                  onClick={() => {
                    setCurrentIndex(idx);
                    setConfirmSubmit(false);
                    setIsViewingPaper(true);
                    setShowItemSheet(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-md border px-2.5 py-1.5 text-left transition-colors ${
                    active
                      ? "border-cobalt bg-cobalt-tint"
                      : "border-transparent hover:bg-paper"
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <span className="w-6 font-mono text-xs font-semibold text-ink tabular-nums">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    {itemFlagged && (
                      <span
                        title="Flagged"
                        className="inline-block h-2 w-2 rounded-full bg-flag"
                      />
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    {OPTION_LETTERS.map((letter, optIdx) => {
                      const shaded = chosen === optIdx;
                      return (
                        <span
                          key={letter}
                          className={`flex h-5 w-6 items-center justify-center rounded-full border font-mono text-[10px] font-semibold transition-colors ${
                            shaded
                              ? "border-cobalt bg-cobalt text-white"
                              : "border-rule-strong bg-paper text-ink-subtle"
                          }`}
                        >
                          {letter}
                        </span>
                      );
                    })}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-2.5 flex items-center justify-between border-t border-rule pt-2 text-[11px] text-ink-subtle sm:hidden">
            <span>Paper Size</span>
            <div className="inline-flex items-center rounded border border-rule bg-paper">
              <button
                type="button"
                tabIndex={showItemSheet ? 0 : -1}
                onClick={() => updatePaperScale(paperScale - 0.1)}
                disabled={paperScale <= 0.7}
                aria-label="Decrease paper size"
                className="px-2 py-1 text-ink-muted disabled:opacity-40"
              >
                <IconMinus size={12} stroke={1.75} />
              </button>
              <button
                type="button"
                tabIndex={showItemSheet ? 0 : -1}
                onClick={() => updatePaperScale(1)}
                className="border-x border-rule px-2 py-1 font-mono text-[11px] font-medium text-ink tabular-nums"
              >
                {Math.round(paperScale * 100)}%
              </button>
              <button
                type="button"
                tabIndex={showItemSheet ? 0 : -1}
                onClick={() => updatePaperScale(paperScale + 0.1)}
                disabled={paperScale >= 1.4}
                aria-label="Increase paper size"
                className="px-2 py-1 text-ink-muted disabled:opacity-40"
              >
                <IconPlus size={12} stroke={1.75} />
              </button>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-rule pt-2.5 text-[11px] text-ink-subtle">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1">
                <span className="inline-block h-2.5 w-2.5 rounded-full bg-cobalt" />{" "}
                Shaded
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="inline-block h-2.5 w-2.5 rounded-full bg-flag" />{" "}
                Flag
              </span>
            </div>
            <button
              type="button"
              tabIndex={showItemSheet ? 0 : -1}
              onClick={handleFinishClick}
              className="font-display font-semibold text-cobalt hover:underline"
            >
              Submit Exam
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowItemSheet((prev) => !prev)}
          aria-expanded={showItemSheet}
          aria-controls="exam-item-sheet"
          className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-rule bg-sheet px-3.5 py-2 font-mono text-xs font-medium text-ink shadow-[0_2px_8px_rgba(20,23,31,0.08)] transition-colors hover:border-rule-strong active:translate-y-px tabular-nums"
        >
          <span>
            Items {answeredCount}/{questions.length}
          </span>
          {showItemSheet ? (
            <IconChevronDown size={15} stroke={1.75} />
          ) : (
            <IconChevronUp size={15} stroke={1.75} />
          )}
        </button>
      </div>
    </div>
  );
}
