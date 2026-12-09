import { getAuthenticatedUserId, getSupabaseClient } from "./supabase";
import type { ExamConfig } from "./types";

export type HairStyle = "short" | "part" | "bob" | "fade";

export interface AvatarAppearance {
  modelId: string;
  skinColor: string;
  hairStyle: HairStyle;
  hairColor: string;
  glasses: boolean;
}

export const DEFAULT_AVATAR: AvatarAppearance = {
  modelId: "character-a",
  skinColor: "#F2C9A5",
  hairStyle: "short",
  hairColor: "#1E222B",
  glasses: false,
};

export interface PlayerProfile {
  playerId: string;
  displayName: string;
  shirtColor: string;
  avatar: AvatarAppearance;
  config: ExamConfig;
}

const DEFAULT_PROFILE_CONFIG: ExamConfig = {
  level: "professional",
  mode: "study",
  subject: "all",
  questionCount: 0,
};

function getLocalStorageKey(userId: string): string {
  return `cse_profile_${userId}_v1`;
}

export function loadLocalProfile(userId = "guest"): PlayerProfile {
  if (typeof window === "undefined") {
    return {
      playerId: userId,
      displayName: "Examinee",
      shirtColor: "#1D4ED8",
      avatar: DEFAULT_AVATAR,
      config: DEFAULT_PROFILE_CONFIG,
    };
  }

  try {
    const raw = window.localStorage.getItem(getLocalStorageKey(userId));
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PlayerProfile>;
      return {
        playerId: userId,
        displayName: parsed.displayName || "Examinee",
        shirtColor: parsed.shirtColor || "#1D4ED8",
        avatar: {
          ...DEFAULT_AVATAR,
          ...(parsed.avatar ?? {}),
        },
        config: parsed.config ?? DEFAULT_PROFILE_CONFIG,
      };
    }
  } catch {
    // Ignore storage errors
  }

  return {
    playerId: userId,
    displayName: "Examinee",
    shirtColor: "#1D4ED8",
    avatar: DEFAULT_AVATAR,
    config: DEFAULT_PROFILE_CONFIG,
  };
}

export async function fetchRemoteProfile(): Promise<PlayerProfile | null> {
  const supabase = getSupabaseClient();
  const userId = await getAuthenticatedUserId();
  if (!supabase || !userId) return null;

  const { data, error } = await supabase
    .from("player_profiles")
    .select("*")
    .eq("player_id", userId)
    .maybeSingle();

  if (error || !data) return null;

  const local = loadLocalProfile(userId);
  const profile: PlayerProfile = {
    playerId: userId,
    displayName: data.display_name || "Examinee",
    shirtColor: data.shirt_color || "#1D4ED8",
    avatar: local.avatar,
    config: {
      level:
        data.exam_level === "subprofessional"
          ? "subprofessional"
          : "professional",
      mode: data.exam_mode === "timed" ? "timed" : "study",
      subject: data.exam_subject || "all",
      questionCount:
        data.question_count === null || data.question_count === undefined
          ? 0
          : Number(data.question_count),
    },
  };

  try {
    window.localStorage.setItem(
      getLocalStorageKey(userId),
      JSON.stringify(profile)
    );
  } catch {
    // Ignore storage errors
  }

  return profile;
}

export async function savePlayerProfile(
  displayName: string,
  shirtColor: string,
  config: ExamConfig,
  avatar?: AvatarAppearance
): Promise<PlayerProfile> {
  const userId = (await getAuthenticatedUserId()) ?? "guest";
  const cleanName = displayName.trim().slice(0, 24) || "Examinee";
  const existing = loadLocalProfile(userId);
  const profile: PlayerProfile = {
    playerId: userId,
    displayName: cleanName,
    shirtColor,
    avatar: avatar ?? existing.avatar,
    config,
  };

  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(
        getLocalStorageKey(userId),
        JSON.stringify(profile)
      );
      window.localStorage.setItem("cse_display_name_v1", cleanName);
      window.localStorage.setItem("cse_shirt_color_v1", shirtColor);
    } catch {
      // Ignore storage errors
    }
  }

  const supabase = getSupabaseClient();
  if (supabase && userId !== "guest") {
    await supabase.from("player_profiles").upsert(
      {
        player_id: userId,
        display_name: cleanName,
        shirt_color: shirtColor,
        exam_level: config.level,
        exam_mode: config.mode,
        exam_subject: config.subject,
        question_count: config.questionCount,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "player_id" }
    );
  }

  return profile;
}
