import type { User } from "@supabase/supabase-js";
import { savePlayerProfile } from "./profile";
import { getSupabaseClient } from "./supabase";

export async function getCurrentUser(): Promise<User | null> {
  const supabase = getSupabaseClient();
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data.session?.user ?? null;
}

export async function signInWithEmail(
  email: string,
  password: string
): Promise<{ user: User | null; error: string | null }> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return { user: null, error: "Supabase is not configured." };
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  if (error) return { user: null, error: error.message };
  return { user: data.user, error: null };
}

export async function signUpWithEmail(
  email: string,
  password: string,
  displayName: string
): Promise<{
  user: User | null;
  needsEmailConfirmation: boolean;
  error: string | null;
}> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return {
      user: null,
      needsEmailConfirmation: false,
      error: "Supabase is not configured.",
    };
  }

  const cleanName = displayName.trim().slice(0, 24) || "Examinee";
  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
    options: {
      data: { display_name: cleanName },
    },
  });

  if (error) {
    return {
      user: null,
      needsEmailConfirmation: false,
      error: error.message,
    };
  }

  // If email confirmation is disabled, session is active immediately
  if (data.session && data.user) {
    await savePlayerProfile(cleanName, "#1D4ED8", {
      level: "professional",
      mode: "study",
      subject: "all",
      questionCount: 20,
    });
    return { user: data.user, needsEmailConfirmation: false, error: null };
  }

  return {
    user: data.user,
    needsEmailConfirmation: true,
    error: null,
  };
}

export async function signOutUser(): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) return;
  await supabase.auth.signOut();
}
