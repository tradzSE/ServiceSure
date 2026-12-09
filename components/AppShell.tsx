"use client";

import { useEffect, useState, type ReactNode } from "react";
import {
  IconBook2,
  IconBookmark,
  IconChartBar,
  IconHome,
  IconMenu2,
  IconSettings,
  IconTrophy,
  IconUsers,
  IconX,
} from "@tabler/icons-react";
import { getReadinessRank } from "@/lib/exam";
import { PASSING_GRADE_PERCENT } from "@/lib/sources";

export type NavSection = "customize" | "settings" | "rooms" | "history" | "saved" | "guide";

interface AppShellProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  onBackToMenu: () => void;
  historyCount: number;
  savedCount: number;
  totalXp: number;
  children: ReactNode;
}

export function AppShell({
  activeSection,
  onNavigate,
  onBackToMenu,
  historyCount,
  savedCount,
  totalXp,
  children,
}: AppShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const rank = getReadinessRank(totalXp);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [mobileMenuOpen]);

  const navItems: {
    id: NavSection;
    label: string;
    icon: typeof IconSettings;
    count?: number;
  }[] = [
    { id: "rooms", label: "Exam Rooms", icon: IconUsers },
    { id: "settings", label: "Settings", icon: IconSettings },
    {
      id: "history",
      label: "Progress",
      icon: IconChartBar,
      count: historyCount > 0 ? historyCount : undefined,
    },
    {
      id: "saved",
      label: "Saved Items",
      icon: IconBookmark,
      count: savedCount > 0 ? savedCount : undefined,
    },
    { id: "guide", label: "About & Guide", icon: IconBook2 },
  ];

  const handleSelect = (id: NavSection) => {
    onNavigate(id);
    setMobileMenuOpen(false);
  };

  const rankCard = (
    <div className="rounded-lg border border-rule bg-sheet px-3.5 py-3">
      <div className="flex items-center justify-between text-xs">
        <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
          <IconTrophy size={14} stroke={1.75} className="text-flag" />
          <span>{rank.title}</span>
        </span>
        <span className="font-mono text-xs font-semibold text-cobalt tabular-nums">
          {totalXp} XP
        </span>
      </div>
      {rank.nextThreshold !== null && (
        <div className="mt-2">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-ledger">
            <div
              className="h-full bg-flag transition-[width] duration-200"
              style={{
                width: `${Math.min(
                  100,
                  Math.round((totalXp / rank.nextThreshold) * 100)
                )}%`,
              }}
            />
          </div>
          <div className="mt-1 text-[11px] text-ink-subtle tabular-nums">
            Next rank at {rank.nextThreshold} XP
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-dvh bg-paper text-ink md:flex">
      {/* Desktop Sidebar */}
      <aside
        aria-label="Primary navigation"
        className="hidden md:sticky md:top-0 md:flex md:h-dvh md:w-64 md:shrink-0 md:flex-col md:justify-between md:overflow-y-auto md:border-r md:border-rule md:bg-ledger"
      >
        <div>
          <div className="flex items-center gap-3 border-b border-rule px-5 py-4">
            <img
              src="/img/logo.png"
              alt="ServiceSure logo"
              className="h-9 w-9 shrink-0 object-contain mix-blend-multiply"
            />
            <div>
              <div className="font-display text-sm font-semibold tracking-tight text-ink">
                ServiceSure
              </div>
              <div className="text-[11px] text-ink-subtle">
                Philippine Civil Service
              </div>
            </div>
          </div>

          <div className="mx-3 mt-3">{rankCard}</div>

          <nav className="mt-2 space-y-1 p-3">
            <button
              type="button"
              onClick={onBackToMenu}
              className="mb-2 flex min-h-9 w-full items-center gap-2.5 rounded-lg border border-rule bg-paper px-3 py-1.5 text-xs font-semibold text-ink-muted transition-colors hover:border-rule-strong hover:text-ink"
            >
              <IconHome size={15} stroke={1.75} />
              <span>Main Menu</span>
            </button>
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-10 w-full items-center justify-between rounded-lg border px-3 py-2 text-sm font-medium transition-colors active:translate-y-px ${
                    active
                      ? "border-rule bg-sheet text-cobalt shadow-[0_1px_2px_rgba(20,23,31,0.06)]"
                      : "border-transparent text-ink-muted hover:bg-sheet/70 hover:text-ink"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon size={17} stroke={1.75} />
                    <span>{item.label}</span>
                  </span>
                  {item.count !== undefined && (
                    <span className="rounded border border-rule bg-paper px-1.5 py-0.5 font-mono text-[11px] font-medium text-ink-muted tabular-nums">
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-rule px-5 py-4 text-xs text-ink-subtle">
          <div className="font-medium text-ink">Passing Target</div>
          <div className="mt-0.5 font-mono tabular-nums">
            {PASSING_GRADE_PERCENT.toFixed(2)}% minimum rating
          </div>
        </div>
      </aside>

      {/* Mobile Header with Burger Menu */}
      <header className="sticky top-0 z-30 border-b border-rule bg-sheet md:hidden">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2.5">
            <img
              src="/img/logo.png"
              alt="ServiceSure logo"
              className="h-8 w-8 shrink-0 object-contain mix-blend-multiply"
            />
            <span className="font-display text-sm font-semibold text-ink">
              ServiceSure
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="rounded-md border border-flag-border bg-flag-bg px-2 py-1 font-mono text-xs font-semibold text-flag tabular-nums">
              {totalXp} XP
            </span>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-drawer"
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-rule bg-paper text-ink transition-colors hover:border-rule-strong active:translate-y-px"
            >
              {mobileMenuOpen ? (
                <IconX size={20} stroke={1.75} />
              ) : (
                <IconMenu2 size={20} stroke={1.75} />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Burger Drawer */}
        {mobileMenuOpen && (
          <div
            id="mobile-drawer"
            className="border-t border-rule bg-ledger px-4 py-4 space-y-3"
          >
            {rankCard}

            <nav aria-label="Mobile navigation" className="space-y-1.5">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onBackToMenu();
                }}
                className="flex min-h-11 w-full items-center gap-2.5 rounded-lg border border-rule bg-paper px-3.5 py-2.5 text-sm font-semibold text-ink-muted hover:text-ink"
              >
                <IconHome size={18} stroke={1.75} />
                <span>Main Menu</span>
              </button>
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    aria-current={active ? "page" : undefined}
                    className={`flex min-h-11 w-full items-center justify-between rounded-lg border px-3.5 py-2.5 text-sm font-medium transition-colors ${
                      active
                        ? "border-rule bg-sheet text-cobalt shadow-[0_1px_2px_rgba(20,23,31,0.06)]"
                        : "border-transparent bg-paper/60 text-ink-muted hover:bg-sheet hover:text-ink"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon size={18} stroke={1.75} />
                      <span>{item.label}</span>
                    </span>
                    {item.count !== undefined && (
                      <span className="rounded border border-rule bg-paper px-2 py-0.5 font-mono text-xs font-medium text-ink-muted tabular-nums">
                        {item.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="border-t border-rule pt-3 text-xs text-ink-subtle tabular-nums">
              Passing Target: {PASSING_GRADE_PERCENT.toFixed(2)}% minimum rating
            </div>
          </div>
        )}
      </header>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0">{children}</div>
    </div>
  );
}
