"use client";

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthGateView } from "@/components/AuthGateView";
import { getCurrentUser } from "@/lib/auth";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next");

  const promptMessage =
    next === "rooms"
      ? "Sign in to browse and join live Exam Rooms."
      : next === "start-exam"
      ? "Sign in to start an exam and join a 6-seat room."
      : undefined;

  const targetHref =
    next === "rooms"
      ? "/?action=rooms"
      : next === "start-exam"
      ? "/?action=start-exam"
      : "/";

  useEffect(() => {
    getCurrentUser().then((user) => {
      if (user) {
        router.replace(targetHref);
      }
    });
  }, [router, targetHref]);

  return (
    <AuthGateView
      promptMessage={promptMessage}
      onAuthenticated={() => router.replace(targetHref)}
    />
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-paper" />}>
      <LoginContent />
    </Suspense>
  );
}
