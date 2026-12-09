import * as THREE from "three";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";

export const KENNEY_CHARACTER_IDS = [
  "character-a",
  "character-b",
  "character-c",
  "character-d",
  "character-e",
  "character-f",
  "character-g",
  "character-h",
  "character-i",
  "character-j",
  "character-k",
  "character-l",
  "character-m",
  "character-n",
  "character-o",
  "character-p",
  "character-q",
  "character-r",
] as const;

export type KenneyCharacterId = (typeof KENNEY_CHARACTER_IDS)[number];

const gltfCache = new Map<string, Promise<GLTF>>();
const loader = new GLTFLoader();

function loadCachedGltf(modelId: string): Promise<GLTF> {
  const safeId = KENNEY_CHARACTER_IDS.includes(modelId as KenneyCharacterId)
    ? modelId
    : "character-a";
  const existing = gltfCache.get(safeId);
  if (existing) return existing;

  const url = encodeURI(`/models/Models/GLB format/${safeId}.glb`);
  const promise = new Promise<GLTF>((resolve, reject) => {
    loader.load(url, resolve, undefined, reject);
  });
  gltfCache.set(safeId, promise);
  return promise;
}

export interface KenneyCharacterOptions {
  shirtTint?: string | null;
  glasses?: boolean;
}

export interface KenneyCharacterInstance {
  group: THREE.Group;
  head: THREE.Object3D | null;
  mixer: THREE.AnimationMixer;
  setAnimation: (name: "idle" | "sit" | "walk") => void;
  update: (dt: number) => void;
}

/**
 * Loads and clones a Kenney Mini-Character GLB with AnimationMixer,
 * optional outfit tint, and optional eyeglasses accessory.
 */
export async function createKenneyCharacter(
  modelId = "character-a",
  initialAnim: "idle" | "sit" | "walk" = "idle",
  scale = 0.56,
  options: KenneyCharacterOptions = {}
): Promise<KenneyCharacterInstance> {
  const gltf = await loadCachedGltf(modelId);
  const root = gltf.scene.clone(true);
  root.scale.setScalar(scale);

  const tintHex =
    options.shirtTint && options.shirtTint !== "original"
      ? options.shirtTint
      : null;

  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
      if (obj.material instanceof THREE.MeshStandardMaterial) {
        obj.material = obj.material.clone();
        if (
          tintHex &&
          (obj.name === "torso" ||
            obj.name === "arm-left" ||
            obj.name === "arm-right")
        ) {
          obj.material.color.set(tintHex);
        }
      }
    }
  });

  const head = root.getObjectByName("head") ?? null;

  const mixer = new THREE.AnimationMixer(root);
  const actions: Partial<Record<"idle" | "sit" | "walk", THREE.AnimationAction>> = {};
  for (const clipName of ["idle", "sit", "walk"] as const) {
    const clip = THREE.AnimationClip.findByName(gltf.animations, clipName);
    if (clip) {
      actions[clipName] = mixer.clipAction(clip);
    }
  }

  let currentAnim: "idle" | "sit" | "walk" | null = null;
  const setAnimation = (name: "idle" | "sit" | "walk") => {
    if (currentAnim === name) return;
    const nextAction = actions[name] ?? actions.idle;
    if (!nextAction) return;
    if (currentAnim && actions[currentAnim]) {
      actions[currentAnim]?.fadeOut(0.18);
    }
    nextAction.reset().fadeIn(0.18).play();
    currentAnim = name;
  };

  setAnimation(initialAnim);
  mixer.update(0.016);

  return {
    group: root,
    head,
    mixer,
    setAnimation,
    update: (dt: number) => {
      mixer.update(dt);
    },
  };
}
