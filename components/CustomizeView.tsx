"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { IconCheck, IconSparkles } from "@tabler/icons-react";
import { KENNEY_CHARACTER_IDS } from "@/lib/kenneyCharacters";
import { savePlayerProfile, type AvatarAppearance } from "@/lib/profile";
import type { ExamConfig } from "@/lib/types";

const CharacterPreview3D = dynamic(
  () => import("./CharacterPreview3D").then((m) => m.CharacterPreview3D),
  { ssr: false }
);

const PREVIEW_POSES: { id: "idle" | "sit" | "walk"; label: string }[] = [
  { id: "idle", label: "Idle" },
  { id: "sit", label: "Seated" },
  { id: "walk", label: "Walk" },
];

interface CustomizeViewProps {
  config: ExamConfig;
  initialDisplayName: string;
  initialShirtColor: string;
  initialAvatar: AvatarAppearance;
  onSaveAvatar: (
    displayName: string,
    shirtColor: string,
    avatar: AvatarAppearance
  ) => void;
}

export function CustomizeView({
  config,
  initialDisplayName,
  initialShirtColor,
  initialAvatar,
  onSaveAvatar,
}: CustomizeViewProps) {
  const [displayName, setDisplayName] = useState(initialDisplayName);
  const [avatar, setAvatar] = useState<AvatarAppearance>(initialAvatar);
  const [previewAnim, setPreviewAnim] = useState<"idle" | "sit" | "walk">("idle");
  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    const saved = await savePlayerProfile(
      displayName,
      initialShirtColor,
      config,
      avatar
    );
    onSaveAvatar(saved.displayName, saved.shirtColor, saved.avatar);
    setSaving(false);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2000);
  };

  return (
    <main className="mx-auto max-w-5xl px-5 py-6 sm:px-8 sm:py-7">
      <header className="border-b border-rule pb-4">
        <h1 className="text-2xl font-bold tracking-tight text-ink">
          Character Customization
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Choose your mini-character and display name for live exam rooms.
        </p>
      </header>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[340px_1fr]">
        {/* Left: Live 3D Turntable Preview */}
        <section className="flex flex-col justify-between overflow-hidden rounded-xl border border-rule bg-paper">
          <div className="flex items-center justify-between border-b border-rule bg-sheet px-4 py-2.5">
            <span className="inline-flex items-center gap-1.5 font-display text-xs font-semibold text-ink">
              <IconSparkles size={14} stroke={1.75} className="text-cobalt" />
              <span>3D Preview</span>
            </span>
            <div className="flex items-center gap-1">
              {PREVIEW_POSES.map((pose) => (
                <button
                  key={pose.id}
                  type="button"
                  onClick={() => setPreviewAnim(pose.id)}
                  className={`rounded px-2 py-0.5 font-display text-[11px] font-semibold transition-colors ${
                    previewAnim === pose.id
                      ? "bg-cobalt text-white"
                      : "text-ink-muted hover:text-ink"
                  }`}
                >
                  {pose.label}
                </button>
              ))}
            </div>
          </div>
          <div className="h-[320px] w-full">
            <CharacterPreview3D
              shirtColor="original"
              avatar={avatar}
              previewAnim={previewAnim}
            />
          </div>
          <div className="border-t border-rule bg-sheet px-4 py-2.5 text-center font-display text-sm font-semibold text-ink">
            {displayName.trim() || "Examinee"}
          </div>
        </section>

        {/* Right: Visual Character Picker + Working Controls */}
        <section className="space-y-5 rounded-xl border border-rule bg-sheet p-5">
          <div>
            <span className="block text-xs font-medium text-ink-muted">
              Select Character
            </span>
            <div className="mt-2 grid grid-cols-4 gap-2 sm:grid-cols-6">
              {KENNEY_CHARACTER_IDS.map((id) => {
                const selected = avatar.modelId === id;
                const label = `Character ${id.replace("character-", "").toUpperCase()}`;
                return (
                  <button
                    key={id}
                    type="button"
                    title={label}
                    aria-label={label}
                    aria-pressed={selected}
                    onClick={() => {
                      setAvatar((prev) => ({ ...prev, modelId: id }));
                      setSavedToast(false);
                    }}
                    className={`flex items-center justify-center rounded-xl border p-1.5 transition-all ${
                      selected
                        ? "border-cobalt bg-cobalt-tint ring-2 ring-cobalt/25"
                        : "border-rule bg-paper hover:border-rule-strong hover:bg-sheet"
                    }`}
                  >
                    <img
                      src={`/models/Previews/${id}.png`}
                      alt={label}
                      className="h-14 w-14 object-contain"
                    />
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="custom-display-name"
              className="block text-xs font-medium text-ink-muted"
            >
              Display Name
            </label>
            <input
              id="custom-display-name"
              type="text"
              maxLength={24}
              value={displayName}
              onChange={(e) => {
                setDisplayName(e.target.value);
                setSavedToast(false);
              }}
              placeholder="Examinee"
              className="mt-1.5 min-h-10 w-full rounded-lg border border-rule bg-paper px-3 py-2 text-sm text-ink focus:border-cobalt focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-cobalt px-5 py-2 font-display text-sm font-semibold text-white transition-colors hover:bg-cobalt-hover active:translate-y-px disabled:opacity-60"
            >
              <IconCheck size={16} stroke={2} />
              <span>{saving ? "Saving..." : "Save Avatar"}</span>
            </button>
            {savedToast && (
              <span className="text-xs font-medium text-pass">
                Saved for your account.
              </span>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
