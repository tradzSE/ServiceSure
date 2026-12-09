"use client";

import dynamic from "next/dynamic";
import type { ReactNode } from "react";
import {
  IconArrowLeft,
  IconBook2,
  IconBookmark,
  IconChartBar,
  IconChevronRight,
  IconLogin,
  IconLogout,
  IconPlayerPlay,
  IconTrophy,
  IconUsers,
} from "@tabler/icons-react";
import { getReadinessRank } from "@/lib/exam";
import { EXAM_LEVEL_META, PASSING_GRADE_PERCENT } from "@/lib/sources";
import type { ExamConfig } from "@/lib/types";
import type { NavSection } from "./AppShell";

const LobbyRoom3D = dynamic(
  () => import("./LobbyRoom3D").then((m) => m.LobbyRoom3D),
  { ssr: false }
);

interface GameMenuViewProps {
  config: ExamConfig;
  isAuthenticated: boolean;
  displayName: string;
  totalXp: number;
  historyCount: number;
  savedCount: number;
  activePanel: NavSection | null;
  onSelectPanel: (section: NavSection | null) => void;
  onQuickStart: () => void;
  onOpenAuth: () => void;
  onSignOut: () => void;
  panelContent: ReactNode;
}

const TOP_TABS: {
  id: string;
  label: string;
  section: NavSection | null;
}[] = [
  { id: "exam", label: "EXAM", section: null },
  { id: "customize", label: "CUSTOMIZATION", section: "customize" },
  { id: "settings", label: "SETTINGS", section: "settings" },
];

export function GameMenuView({
  config,
  isAuthenticated,
  displayName,
  totalXp,
  historyCount,
  savedCount,
  activePanel,
  onSelectPanel,
  onQuickStart,
  onOpenAuth,
  onSignOut,
  panelContent,
}: GameMenuViewProps) {
  const rank = getReadinessRank(totalXp);

  const menuItems: {
    id: string;
    section?: NavSection;
    label: string;
    sublabel?: string;
    icon: typeof IconPlayerPlay;
    primary?: boolean;
    onClick: () => void;
  }[] = [
    {
      id: "start",
      label: "Start Exam",
      sublabel: `Auto-join ${EXAM_LEVEL_META[config.level].label} room`,
      icon: IconPlayerPlay,
      primary: true,
      onClick: onQuickStart,
    },
    {
      id: "rooms",
      section: "rooms",
      label: "Exam Rooms",
      sublabel: "6-seat live classrooms",
      icon: IconUsers,
      onClick: () => onSelectPanel("rooms"),
    },
    {
      id: "history",
      section: "history",
      label: "Progress",
      sublabel: historyCount > 0 ? `${historyCount} completed sets` : "Track scores",
      icon: IconChartBar,
      onClick: () => onSelectPanel("history"),
    },
    {
      id: "saved",
      section: "saved",
      label: "Saved Items",
      sublabel: savedCount > 0 ? `${savedCount} saved` : "Personal deck",
      icon: IconBookmark,
      onClick: () => onSelectPanel("saved"),
    },
    {
      id: "guide",
      section: "guide",
      label: "About & Study Guide",
      sublabel: "CSC coverage and sources",
      icon: IconBook2,
      onClick: () => onSelectPanel("guide"),
    },
  ];

  const isExamSubPage =
    activePanel !== null &&
    activePanel !== "customize" &&
    activePanel !== "settings";

  return (
    <div className="relative flex h-dvh flex-col overflow-hidden bg-paper">
      {/* Persistent 3D Classroom Backdrop on Home */}
      <LobbyRoom3D />

      {!activePanel && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[2] bg-gradient-to-r from-paper/85 via-paper/30 to-transparent"
        />
      )}

      {/* Top Game Header: Player Badge | EXAM / CUSTOMIZATION / SETTINGS | Auth */}
      <header
        className={`relative z-20 shrink-0 px-5 py-4 sm:px-10 sm:py-5 ${
          activePanel
            ? "border-b border-rule bg-sheet/95 backdrop-blur-md"
            : ""
        }`}
      >
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          {/* Left: Player Status */}
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-rule bg-sheet/90 px-3 py-1.5 text-xs font-semibold text-ink backdrop-blur-sm">
              <IconTrophy size={14} stroke={1.75} className="text-flag" />
              <span>
                {isAuthenticated ? displayName : "Guest"} | {rank.title}
              </span>
            </span>
            <span className="rounded-lg border border-cobalt-border bg-cobalt-tint/90 px-2.5 py-1.5 font-mono text-xs font-semibold text-cobalt tabular-nums backdrop-blur-sm">
              {totalXp} XP
            </span>
          </div>

          {/* Center: Minimalist Slash-Separated Game Tabs */}
          <nav
            aria-label="Primary sections"
            className="order-3 flex w-full items-center justify-center gap-4 pt-1 sm:gap-6 md:order-2 md:w-auto md:pt-0"
          >
            {TOP_TABS.map((tab, idx) => {
              const isActive =
                tab.section === null
                  ? activePanel !== "customize" && activePanel !== "settings"
                  : activePanel === tab.section;

              return (
                <div key={tab.id} className="flex items-center gap-4 sm:gap-6">
                  {idx > 0 && (
                    <span
                      aria-hidden="true"
                      className="select-none font-display text-sm font-light text-rule-strong sm:text-base"
                    >
                      /
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => onSelectPanel(tab.section)}
                    aria-current={isActive ? "page" : undefined}
                    className={`font-display text-sm font-bold tracking-[0.12em] transition-colors sm:text-base ${
                      isActive
                        ? "text-cobalt"
                        : "text-ink hover:text-cobalt"
                    }`}
                  >
                    {tab.label}
                  </button>
                </div>
              );
            })}
          </nav>

          {/* Right: Sign In / Sign Out */}
          <div className="order-2 md:order-3">
            {isAuthenticated ? (
              <button
                type="button"
                onClick={onSignOut}
                title="Sign Out"
                aria-label="Sign Out"
                className="inline-flex items-center gap-1.5 rounded-lg border border-rule bg-sheet/90 px-3.5 py-1.5 font-display text-xs font-semibold text-ink-muted shadow-sm backdrop-blur-sm transition-colors hover:border-fail-border hover:text-fail"
              >
                <IconLogout size={15} stroke={1.75} />
                <span>Sign Out</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenAuth}
                className="inline-flex items-center gap-1.5 rounded-lg border border-cobalt bg-cobalt px-3.5 py-1.5 font-display text-xs font-semibold text-white shadow-[0_2px_10px_rgba(29,78,216,0.22)] transition-colors hover:bg-cobalt-hover active:translate-y-px"
              >
                <IconLogin size={15} stroke={1.75} />
                <span>Sign In</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Area: Switches Directly Between Lobby Menu and Active Section */}
      {!activePanel ? (
        <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-between px-5 pb-6 sm:px-10 sm:pb-8">
          <div className="my-auto max-w-[360px] py-4">
            <div className="flex items-center gap-3.5">
              <img
                src="/img/logo.png"
                alt="ServiceSure logo"
                className="h-12 w-12 shrink-0 object-contain mix-blend-multiply"
              />
              <div>
                <h1 className="text-4xl font-bold tracking-tight text-ink sm:text-[2.65rem] sm:leading-none">
                  ServiceSure
                </h1>
                <p className="mt-1 text-sm text-ink-muted">
                  Target rating:{" "}
                  <span className="font-mono font-semibold text-ink tabular-nums">
                    {PASSING_GRADE_PERCENT.toFixed(2)}%
                  </span>
                  .
                </p>
              </div>
            </div>

            <nav aria-label="Main menu" className="mt-6 space-y-1.5">
              {menuItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={item.onClick}
                    className={`group flex w-full items-center justify-between rounded-xl border px-4 py-2.5 text-left transition-all duration-150 hover:translate-x-1.5 active:translate-y-px ${
                      item.primary
                        ? "border-cobalt bg-cobalt text-white shadow-[0_4px_14px_rgba(29,78,216,0.25)] hover:bg-cobalt-hover"
                        : "border-rule/60 bg-sheet/75 text-ink backdrop-blur-md hover:border-rule hover:bg-sheet/95 hover:text-cobalt"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon
                        size={20}
                        stroke={1.85}
                        className={
                          item.primary
                            ? "text-white"
                            : "text-ink-muted group-hover:text-cobalt"
                        }
                      />
                      <div>
                        <div className="font-display text-lg font-semibold tracking-tight sm:text-xl">
                          {item.label}
                        </div>
                        {item.sublabel && (
                          <div
                            className={`text-[11px] ${
                              item.primary ? "text-white/85" : "text-ink-subtle"
                            }`}
                          >
                            {item.sublabel}
                          </div>
                        )}
                      </div>
                    </div>
                    <IconChevronRight
                      size={18}
                      stroke={1.75}
                      className={`transition-transform duration-150 group-hover:translate-x-1 ${
                        item.primary
                          ? "text-white"
                          : "text-ink-subtle group-hover:text-cobalt"
                      }`}
                    />
                  </button>
                );
              })}
            </nav>
          </div>

          <footer className="text-xs text-ink-muted">
            Move your cursor to look around the classroom.
          </footer>
        </div>
      ) : (
        <div className="relative z-10 flex-1 overflow-y-auto bg-paper/95 backdrop-blur-sm">
          {isExamSubPage && (
            <div className="mx-auto max-w-5xl px-5 pt-5 sm:px-8">
              <button
                type="button"
                onClick={() => onSelectPanel(null)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rule bg-sheet px-3 py-1.5 font-display text-xs font-semibold text-ink-muted transition-colors hover:border-rule-strong hover:text-ink"
              >
                <IconArrowLeft size={14} stroke={1.75} />
                <span>Back to Exam Menu</span>
              </button>
            </div>
          )}
          {panelContent}
        </div>
      )}
    </div>
  );
}
