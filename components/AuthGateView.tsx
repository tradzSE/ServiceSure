"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useState } from "react";
import { IconArrowLeft, IconLock, IconMail, IconUser } from "@tabler/icons-react";
import { signInWithEmail, signUpWithEmail } from "@/lib/auth";

const ExamSimulationPreview = dynamic(
  () => import("./ExamSimulationPreview").then((m) => m.ExamSimulationPreview),
  { ssr: false }
);

interface AuthGateViewProps {
  promptMessage?: string;
  onAuthenticated: () => void;
}

function getPasswordStrength(password: string): {
  label: string;
  percent: number;
  barClass: string;
  textClass: string;
} {
  if (!password) {
    return {
      label: "Enter at least 6 characters",
      percent: 0,
      barClass: "bg-rule",
      textClass: "text-ink-subtle",
    };
  }

  let score = 0;
  if (password.length >= 6) score += 1;
  if (password.length >= 10) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (password.length < 6 || score <= 2) {
    return {
      label: "Weak",
      percent: 33,
      barClass: "bg-red-500",
      textClass: "text-red-600",
    };
  }

  if (score === 3) {
    return {
      label: "Good",
      percent: 66,
      barClass: "bg-amber-400",
      textClass: "text-amber-600",
    };
  }

  return {
    label: "Strong",
    percent: 100,
    barClass: "bg-emerald-500",
    textClass: "text-emerald-600",
  };
}

export function AuthGateView({
  promptMessage,
  onAuthenticated,
}: AuthGateViewProps) {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const strength = getPasswordStrength(password);
  const passwordsMismatch =
    mode === "signup" &&
    confirmPassword.length > 0 &&
    confirmPassword !== password;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    if (!email.trim() || password.length < 6) {
      setErrorMsg("Enter a valid email and a password with at least 6 characters.");
      return;
    }

    if (mode === "signup" && password !== confirmPassword) {
      setErrorMsg("Passwords do not match.");
      return;
    }

    setLoading(true);

    if (mode === "signin") {
      const { user, error } = await signInWithEmail(email, password);
      setLoading(false);
      if (error || !user) {
        setErrorMsg(error ?? "Sign in failed.");
        return;
      }
      onAuthenticated();
      return;
    }

    const { user, needsEmailConfirmation, error } = await signUpWithEmail(
      email,
      password,
      displayName
    );
    setLoading(false);

    if (error) {
      setErrorMsg(error);
      return;
    }

    if (needsEmailConfirmation) {
      setInfoMsg(
        "Account created. Check your email inbox to confirm your address, then sign in."
      );
      setMode("signin");
      return;
    }

    if (user) {
      onAuthenticated();
    }
  };

  return (
    <div className="grid min-h-dvh w-full bg-sheet lg:grid-cols-[1.35fr_1fr]">
      {/* Left Full-Height Column: Actual 3D Exam Simulation */}
      <div className="relative hidden border-r border-rule lg:block">
        <ExamSimulationPreview />
      </div>

      {/* Right Column: Full-Height Sign In / Create Account Panel */}
      <div className="flex flex-col justify-between bg-sheet px-6 py-6 sm:px-12 sm:py-8 lg:px-14">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-rule bg-paper px-3 py-1.5 text-xs font-semibold text-ink-muted transition-colors hover:border-rule-strong hover:text-ink"
          >
            <IconArrowLeft size={14} stroke={1.75} />
            <span>Back to Home</span>
          </Link>
        </div>

        <main className="mx-auto my-auto w-full max-w-md py-8">
          <div className="flex items-center gap-3">
            <img
              src="/img/logo.png"
              alt="ServiceSure logo"
              className="h-11 w-11 shrink-0 object-contain mix-blend-multiply"
            />
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
                ServiceSure
              </h1>
              <p className="text-xs text-ink-muted">
                {promptMessage ?? "Sign in to access exam rooms and save progress."}
              </p>
            </div>
          </div>

          {/* Mode Switcher */}
          <div
            role="tablist"
            aria-label="Authentication mode"
            className="mt-6 grid grid-cols-2 gap-1 rounded-lg border border-rule bg-ledger p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === "signin"}
              onClick={() => {
                setMode("signin");
                setErrorMsg(null);
                setInfoMsg(null);
              }}
              className={`min-h-9 rounded-md font-display text-xs font-semibold transition-colors ${
                mode === "signin"
                  ? "bg-sheet text-cobalt shadow-[0_1px_2px_rgba(20,23,31,0.06)]"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "signup"}
              onClick={() => {
                setMode("signup");
                setErrorMsg(null);
                setInfoMsg(null);
              }}
              className={`min-h-9 rounded-md font-display text-xs font-semibold transition-colors ${
                mode === "signup"
                  ? "bg-sheet text-cobalt shadow-[0_1px_2px_rgba(20,23,31,0.06)]"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              Create Account
            </button>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="mt-4 rounded-lg border border-fail-border bg-fail-bg px-3.5 py-2.5 text-xs font-medium text-fail"
            >
              {errorMsg}
            </div>
          )}

          {infoMsg && (
            <div
              role="status"
              className="mt-4 rounded-lg border border-pass-border bg-pass-bg px-3.5 py-2.5 text-xs font-medium text-pass"
            >
              {infoMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {mode === "signup" && (
              <div>
                <label
                  htmlFor="auth-name"
                  className="block text-xs font-medium text-ink-muted"
                >
                  Display Name
                </label>
                <div className="relative mt-1">
                  <IconUser
                    size={16}
                    stroke={1.75}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-subtle"
                  />
                  <input
                    id="auth-name"
                    type="text"
                    maxLength={24}
                    required
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Juan Dela Cruz"
                    className="min-h-10 w-full rounded-lg border border-rule bg-paper py-2 pl-9 pr-3 text-sm text-ink focus:border-cobalt focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="block text-xs font-medium text-ink-muted"
              >
                Email Address
              </label>
              <div className="relative mt-1">
                <IconMail
                  size={16}
                  stroke={1.75}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-subtle"
                />
                <input
                  id="auth-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="min-h-10 w-full rounded-lg border border-rule bg-paper py-2 pl-9 pr-3 text-sm text-ink focus:border-cobalt focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-xs font-medium text-ink-muted"
              >
                Password
              </label>
              <div className="relative mt-1">
                <IconLock
                  size={16}
                  stroke={1.75}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-subtle"
                />
                <input
                  id="auth-password"
                  type="password"
                  required
                  minLength={6}
                  autoComplete={
                    mode === "signin" ? "current-password" : "new-password"
                  }
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="min-h-10 w-full rounded-lg border border-rule bg-paper py-2 pl-9 pr-3 text-sm text-ink focus:border-cobalt focus:outline-none"
                />
              </div>

              {mode === "signup" && (
                <div className="mt-2 space-y-1">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-ledger">
                    <div
                      className={`h-full rounded-full transition-all duration-200 ${strength.barClass}`}
                      style={{ width: `${strength.percent}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-ink-subtle">Password security</span>
                    <span className={`font-semibold ${strength.textClass}`}>
                      {strength.label}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {mode === "signup" && (
              <div>
                <label
                  htmlFor="auth-confirm-password"
                  className="block text-xs font-medium text-ink-muted"
                >
                  Confirm Password
                </label>
                <div className="relative mt-1">
                  <IconLock
                    size={16}
                    stroke={1.75}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-subtle"
                  />
                  <input
                    id="auth-confirm-password"
                    type="password"
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className={`min-h-10 w-full rounded-lg border bg-paper py-2 pl-9 pr-3 text-sm text-ink focus:outline-none ${
                      passwordsMismatch
                        ? "border-fail focus:border-fail"
                        : "border-rule focus:border-cobalt"
                    }`}
                  />
                </div>
                {passwordsMismatch && (
                  <p className="mt-1 text-[11px] font-medium text-fail">
                    Passwords do not match.
                  </p>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="min-h-11 w-full rounded-lg bg-cobalt px-4 py-2.5 font-display text-sm font-semibold text-white transition-colors hover:bg-cobalt-hover active:translate-y-px disabled:opacity-60"
            >
              {loading
                ? "Please wait..."
                : mode === "signin"
                ? "Sign In"
                : "Create Account"}
            </button>
          </form>
        </main>

        <footer className="text-xs text-ink-subtle">
          Philippine Civil Service Exam Practice
        </footer>
      </div>
    </div>
  );
}
