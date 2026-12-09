"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import type { NavSection } from "@/components/AppShell";
import { CustomizeView } from "@/components/CustomizeView";
import { ExamRunner } from "@/components/ExamRunner";
import { GameMenuView } from "@/components/GameMenuView";
import { HistoryView } from "@/components/HistoryView";
import { Preloader } from "@/components/Preloader";
import { ResultsView } from "@/components/ResultsView";
import { RoomsView } from "@/components/RoomsView";
import { SavedItemsView } from "@/components/SavedItemsView";
import { SettingsView } from "@/components/SettingsView";
import { StudyGuideView } from "@/components/StudyGuideView";
import { getCurrentUser, signOutUser } from "@/lib/auth";
import { buildExamQuestions, evaluateExam, shuffleQuestions } from "@/lib/exam";
import { getSupabaseClient } from "@/lib/supabase";
import {
  DEFAULT_AVATAR,
  fetchRemoteProfile,
  loadLocalProfile,
  type AvatarAppearance,
} from "@/lib/profile";
import {
  autoJoinAvailableRoom,
  leaveRoomSeat,
  type ExamRoom,
  type RoomSeat,
} from "@/lib/rooms";
import {
  clearAttemptHistory,
  computeTotalXp,
  loadAttemptHistory,
  loadBookmarks,
  saveAttemptRecord,
  toggleBookmarkId,
  type ExamAttemptRecord,
} from "@/lib/storage";
import type { ExamConfig, Question } from "@/lib/types";

type ExamStage = "idle" | "exam" | "results";

const DEFAULT_CONFIG: ExamConfig = {
  level: "professional",
  mode: "study",
  subject: "all",
  questionCount: 0,
};

export default function HomePage() {
  const router = useRouter();
  const [authUser, setAuthUser] = useState<User | null>(null);

  const [activePanel, setActivePanel] = useState<NavSection | null>(null);
  const [stage, setStage] = useState<ExamStage>("idle");
  const [config, setConfig] = useState<ExamConfig>(DEFAULT_CONFIG);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [flaggedIds, setFlaggedIds] = useState<string[]>([]);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const [history, setHistory] = useState<ExamAttemptRecord[]>([]);
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>([]);
  const [displayName, setDisplayName] = useState("Examinee");
  const [shirtColor, setShirtColor] = useState("#1D4ED8");
  const [avatar, setAvatar] = useState<AvatarAppearance>(DEFAULT_AVATAR);
  const [activeRoom, setActiveRoom] = useState<ExamRoom | null>(null);
  const [activeSeat, setActiveSeat] = useState<RoomSeat | null>(null);

  const [preloaderVisible, setPreloaderVisible] = useState(true);
  const [preloaderLabel, setPreloaderLabel] = useState("Loading ServiceSure");

  const hydrateUserProfile = useCallback(async (user: User | null) => {
    if (!user) return;
    const local = loadLocalProfile(user.id);
    const metaName =
      typeof user.user_metadata?.display_name === "string"
        ? user.user_metadata.display_name
        : "";
    setDisplayName(
      local.displayName !== "Examinee" ? local.displayName : metaName || "Examinee"
    );
    setShirtColor(local.shirtColor);
    setAvatar(local.avatar);
    setConfig(local.config);

    const remote = await fetchRemoteProfile();
    if (remote) {
      setDisplayName(remote.displayName);
      setShirtColor(remote.shirtColor);
      setAvatar(remote.avatar);
      setConfig(remote.config);
    }
  }, []);

  const launchExam = useCallback(
    (
      nextConfig: ExamConfig,
      customQuestions?: Question[],
      room: ExamRoom | null = null,
      seat: RoomSeat | null = null
    ) => {
      setPreloaderLabel(
        room
          ? `Entering ${room.code} (Seat ${seat?.seat_number ?? 1})`
          : "Preparing exam set"
      );
      setPreloaderVisible(true);

      setTimeout(() => {
        const picked = customQuestions
          ? shuffleQuestions(customQuestions)
          : buildExamQuestions(nextConfig);
        setConfig(nextConfig);
        setQuestions(picked);
        setAnswers({});
        setFlaggedIds([]);
        setElapsedSeconds(0);
        setActiveRoom(room);
        setActiveSeat(seat);
        setActivePanel(null);
        setStage("exam");
        setPreloaderVisible(false);
      }, 300);
    },
    []
  );

  useEffect(() => {
    queueMicrotask(() => {
      setHistory(loadAttemptHistory());
      setBookmarkedIds(loadBookmarks());
    });

    const supabase = getSupabaseClient();
    let active = true;

    getCurrentUser().then(async (user) => {
      if (!active) return;
      setAuthUser(user);
      if (user) {
        await hydrateUserProfile(user);
        const params = new URLSearchParams(window.location.search);
        const action = params.get("action");
        if (action === "rooms" || action === "start-exam") {
          window.history.replaceState({}, "", "/");
          if (action === "rooms") {
            setActivePanel("rooms");
          } else if (action === "start-exam") {
            const local = loadLocalProfile(user.id);
            const metaName =
              typeof user.user_metadata?.display_name === "string"
                ? user.user_metadata.display_name
                : "";
            const name =
              local.displayName !== "Examinee"
                ? local.displayName
                : metaName || "Examinee";
            setPreloaderLabel("Finding open 6-seat room");
            setPreloaderVisible(true);
            const { room, seat } = await autoJoinAvailableRoom(
              local.config.level,
              name,
              local.shirtColor
            );
            launchExam(local.config, undefined, room, seat);
            return;
          }
        }
      }
      setTimeout(() => setPreloaderVisible(false), 260);
    });

    const subscription = supabase?.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user ?? null;
      setAuthUser(nextUser);
      if (nextUser) {
        hydrateUserProfile(nextUser);
      } else {
        setStage("idle");
        setActivePanel(null);
      }
    });

    return () => {
      active = false;
      subscription?.data.subscription.unsubscribe();
    };
  }, [hydrateUserProfile, launchExam]);

  const totalXp = computeTotalXp(history);

  const startExamInRoom = async (nextConfig: ExamConfig = config) => {
    setPreloaderLabel("Finding open 6-seat room");
    setPreloaderVisible(true);

    const { room, seat } = await autoJoinAvailableRoom(
      nextConfig.level,
      displayName,
      shirtColor
    );
    launchExam(nextConfig, undefined, room, seat);
  };

  const handleAutoStartExam = (nextConfig: ExamConfig = config) => {
    if (!authUser) {
      router.push("/login?next=start-exam");
      return;
    }
    void startExamInRoom(nextConfig);
  };

  const handleSelectPanel = (section: NavSection | null) => {
    if (section === "rooms" && !authUser) {
      router.push("/login?next=rooms");
      return;
    }
    setActivePanel(section);
  };

  const handleFinish = (
    finalAnswers: Record<string, number>,
    finalFlagged: string[],
    elapsed: number
  ) => {
    const result = evaluateExam(questions, finalAnswers);
    const missedQuestionIds = questions
      .filter((q) => finalAnswers[q.id] !== q.correctIndex)
      .map((q) => q.id);

    const record: ExamAttemptRecord = {
      id: `${Date.now()}`,
      completedAt: new Date().toISOString(),
      level: config.level,
      mode: config.mode,
      subject: config.subject,
      correctCount: result.correctCount,
      totalCount: result.totalCount,
      percent: result.percent,
      passed: result.passed,
      bestStreak: result.bestStreak,
      xpEarned: result.xpEarned,
      elapsedSeconds: elapsed,
      breakdown: result.breakdown,
      missedQuestionIds,
    };

    const updatedHistory = saveAttemptRecord(record);
    setHistory(updatedHistory);
    setAnswers(finalAnswers);
    setFlaggedIds(finalFlagged);
    setElapsedSeconds(elapsed);
    setStage("results");
  };

  const handleToggleBookmark = (questionId: string) => {
    setBookmarkedIds(toggleBookmarkId(questionId));
  };

  if (stage === "exam") {
    return (
      <>
        <Preloader visible={preloaderVisible} label={preloaderLabel} />
        <ExamRunner
          config={config}
          questions={questions}
          bookmarkedIds={bookmarkedIds}
          activeRoom={activeRoom}
          activeSeat={activeSeat}
          onToggleBookmark={handleToggleBookmark}
          onFinish={handleFinish}
          onExit={() => {
            if (activeRoom) {
              leaveRoomSeat(activeRoom.id);
              setActiveRoom(null);
              setActiveSeat(null);
            }
            setStage("idle");
            setActivePanel(null);
          }}
        />
      </>
    );
  }

  if (stage === "results") {
    return (
      <div className="min-h-dvh bg-paper">
        <Preloader visible={preloaderVisible} label={preloaderLabel} />
        <div className="mx-auto max-w-4xl px-4 pt-6 sm:px-6">
          <button
            type="button"
            onClick={() => {
              if (activeRoom) {
                leaveRoomSeat(activeRoom.id);
                setActiveRoom(null);
                setActiveSeat(null);
              }
              setStage("idle");
            }}
            className="rounded-lg border border-rule bg-sheet px-3.5 py-1.5 text-xs font-semibold text-ink hover:border-rule-strong"
          >
            Back to Main Menu
          </button>
        </div>
        <ResultsView
          config={config}
          questions={questions}
          answers={answers}
          flaggedIds={flaggedIds}
          bookmarkedIds={bookmarkedIds}
          elapsedSeconds={elapsedSeconds}
          onToggleBookmark={handleToggleBookmark}
          onRetryMissed={(missed) => {
            if (activeRoom) {
              leaveRoomSeat(activeRoom.id);
              setActiveRoom(null);
              setActiveSeat(null);
            }
            launchExam(
              { ...config, mode: "study", questionCount: missed.length },
              missed
            );
          }}
          onRetake={() => {
            if (activeRoom) {
              leaveRoomSeat(activeRoom.id);
              setActiveRoom(null);
              setActiveSeat(null);
            }
            handleAutoStartExam(config);
          }}
          onChangeSettings={() => {
            if (activeRoom) {
              leaveRoomSeat(activeRoom.id);
              setActiveRoom(null);
              setActiveSeat(null);
            }
            setStage("idle");
            setActivePanel("settings");
          }}
        />
      </div>
    );
  }

  const panelContent = (
    <>
      {activePanel === "rooms" && (
        <RoomsView
          defaultLevel={config.level}
          displayName={displayName}
          shirtColor={shirtColor}
          onJoinRoom={(room, seat) =>
            launchExam(
              {
                level: room.level,
                mode: "study",
                subject: "all",
                questionCount: config.questionCount,
              },
              undefined,
              room,
              seat
            )
          }
        />
      )}

      {activePanel === "customize" && (
        <CustomizeView
          config={config}
          initialDisplayName={displayName}
          initialShirtColor={shirtColor}
          initialAvatar={avatar}
          onSaveAvatar={(nextName, nextShirt, nextAvatar) => {
            setDisplayName(nextName);
            setShirtColor(nextShirt);
            setAvatar(nextAvatar);
          }}
        />
      )}

      {activePanel === "settings" && (
        <SettingsView
          config={config}
          initialDisplayName={displayName}
          initialShirtColor={shirtColor}
          onSaveSettings={(nextConfig, nextName, nextShirt) => {
            setConfig(nextConfig);
            setDisplayName(nextName);
            setShirtColor(nextShirt);
          }}
          onStartExam={(nextConfig) => handleAutoStartExam(nextConfig)}
          onBackToMenu={() => setActivePanel(null)}
        />
      )}

      {activePanel === "history" && (
        <HistoryView
          history={history}
          onClearHistory={() => {
            clearAttemptHistory();
            setHistory([]);
          }}
          onStartPractice={() => handleAutoStartExam(config)}
        />
      )}

      {activePanel === "saved" && (
        <SavedItemsView
          bookmarkedIds={bookmarkedIds}
          onToggleBookmark={handleToggleBookmark}
          onPracticeSaved={(saved) =>
            launchExam(
              { ...config, mode: "study", questionCount: saved.length },
              saved
            )
          }
        />
      )}

      {activePanel === "guide" && <StudyGuideView />}
    </>
  );

  return (
    <>
      <Preloader visible={preloaderVisible} label={preloaderLabel} />
      <GameMenuView
        config={config}
        isAuthenticated={Boolean(authUser)}
        displayName={displayName}
        totalXp={totalXp}
        historyCount={history.length}
        savedCount={bookmarkedIds.length}
        activePanel={activePanel}
        onSelectPanel={handleSelectPanel}
        onQuickStart={() => handleAutoStartExam(config)}
        onOpenAuth={() => router.push("/login")}
        onSignOut={async () => {
          await signOutUser();
          setAuthUser(null);
          setDisplayName("Examinee");
        }}
        panelContent={panelContent}
      />
    </>
  );
}
