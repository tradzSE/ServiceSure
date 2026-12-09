"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { buildCharacterRig } from "@/lib/characterBuilder";
import {
  createKenneyCharacter,
  type KenneyCharacterInstance,
} from "@/lib/kenneyCharacters";
import type { AvatarAppearance } from "@/lib/profile";

interface CharacterPreview3DProps {
  shirtColor: string;
  avatar: AvatarAppearance;
  previewAnim?: "idle" | "sit" | "walk";
}

function groundObjectOnPedestal(obj: THREE.Object3D) {
  obj.position.set(0, 0, 0);
  obj.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(obj);
  if (Number.isFinite(box.min.y)) {
    obj.position.y = -box.min.y;
  }
}

export function CharacterPreview3D({
  shirtColor,
  avatar,
  previewAnim = "idle",
}: CharacterPreview3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const rigGroupRef = useRef<THREE.Group | null>(null);
  const kenneyRef = useRef<KenneyCharacterInstance | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const yawRef = useRef(0.32);
  const isDraggingRef = useRef(false);
  const lastXRef = useRef(0);

  // Rebuild / update Kenney GLB character when model, shirt tint, or glasses change
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;

    let cancelled = false;
    createKenneyCharacter(avatar.modelId, previewAnim, 0.56, {
      shirtTint: shirtColor,
    })
      .then((instance) => {
        if (cancelled || !sceneRef.current) return;
        if (rigGroupRef.current) {
          sceneRef.current.remove(rigGroupRef.current);
        }
        groundObjectOnPedestal(instance.group);
        instance.group.rotation.y = yawRef.current;
        sceneRef.current.add(instance.group);
        rigGroupRef.current = instance.group;
        kenneyRef.current = instance;
      })
      .catch(() => {
        if (cancelled || !sceneRef.current) return;
        if (rigGroupRef.current) {
          sceneRef.current.remove(rigGroupRef.current);
        }
        const built = buildCharacterRig({
          shirtColor: shirtColor === "original" ? "#1D4ED8" : shirtColor,
          skinColor: avatar.skinColor,
          hairColor: avatar.hairColor,
          hairStyle: avatar.hairStyle,
          glasses: avatar.glasses,
          standing: true,
        });
        groundObjectOnPedestal(built.group);
        built.group.rotation.y = yawRef.current;
        sceneRef.current.add(built.group);
        rigGroupRef.current = built.group;
        kenneyRef.current = null;
      });

    return () => {
      cancelled = true;
    };
  }, [avatar.modelId, avatar.glasses, shirtColor, previewAnim, avatar.skinColor, avatar.hairColor, avatar.hairStyle]);

  // Switch animation live without reloading the GLB
  useEffect(() => {
    if (kenneyRef.current) {
      kenneyRef.current.setAnimation(previewAnim);
    }
  }, [previewAnim]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }

    const w = container.clientWidth || 320;
    const h = container.clientHeight || 360;

    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.5;

    const camera = new THREE.PerspectiveCamera(40, w / Math.max(1, h), 0.1, 20);
    camera.position.set(0, 0.96, 2.75);
    camera.lookAt(0, 0.68, 0);

    scene.add(new THREE.HemisphereLight(0xfffdf8, 0xd8d1c5, 0.9));
    const keyLight = new THREE.DirectionalLight(0xfff5e0, 1.15);
    keyLight.position.set(2.5, 4.5, 3.5);
    keyLight.castShadow = true;
    scene.add(keyLight);

    // Circular pedestal
    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.62, 0.68, 0.1, 32),
      new THREE.MeshStandardMaterial({ color: 0xeceae3, roughness: 0.7 })
    );
    pedestal.position.y = -0.05;
    pedestal.receiveShadow = true;
    scene.add(pedestal);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.62, 0.015, 8, 40),
      new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.4 })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.005;
    scene.add(ring);

    let activeCancel = false;
    createKenneyCharacter(avatar.modelId, previewAnim, 0.56, {
      shirtTint: shirtColor,
    })
      .then((instance) => {
        if (activeCancel || !sceneRef.current) return;
        groundObjectOnPedestal(instance.group);
        instance.group.rotation.y = yawRef.current;
        sceneRef.current.add(instance.group);
        rigGroupRef.current = instance.group;
        kenneyRef.current = instance;
      })
      .catch(() => {});

    let animId = 0;
    let prevMs = performance.now();
    const animate = () => {
      animId = requestAnimationFrame(animate);
      const nowMs = performance.now();
      const dt = Math.min(0.05, (nowMs - prevMs) / 1000);
      prevMs = nowMs;

      if (kenneyRef.current) {
        kenneyRef.current.update(dt);
      }

      if (rigGroupRef.current) {
        if (!isDraggingRef.current) {
          yawRef.current += 0.004;
        }
        rigGroupRef.current.rotation.y = yawRef.current;
      }
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      const nw = container.clientWidth;
      const nh = Math.max(1, container.clientHeight);
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    const ro = new ResizeObserver(handleResize);
    ro.observe(container);

    return () => {
      activeCancel = true;
      cancelAnimationFrame(animId);
      ro.disconnect();
      sceneRef.current = null;
      rigGroupRef.current = null;
      kenneyRef.current = null;
      envTarget.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
    // Initial scene setup only; model updates run via the effect above
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={mountRef}
      onPointerDown={(e) => {
        isDraggingRef.current = true;
        lastXRef.current = e.clientX;
      }}
      onPointerMove={(e) => {
        if (!isDraggingRef.current) return;
        const dx = e.clientX - lastXRef.current;
        lastXRef.current = e.clientX;
        yawRef.current += dx * 0.012;
      }}
      onPointerUp={() => {
        isDraggingRef.current = false;
      }}
      onPointerLeave={() => {
        isDraggingRef.current = false;
      }}
      title="Drag to rotate character"
      className="h-full min-h-[300px] w-full cursor-grab select-none active:cursor-grabbing"
    />
  );
}
