"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { addClassroomDecorToScene } from "@/lib/classroomDecor";
import { addSponsorPostersToScene } from "@/lib/classroomPosters";
import {
  createKenneyCharacter,
  type KenneyCharacterInstance,
} from "@/lib/kenneyCharacters";
import { createClassroomPBRMaterials } from "@/lib/pbrTextures";

function createChalkboardTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 384;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#1E292B";
  ctx.fillRect(0, 0, 1024, 384);
  ctx.fillStyle = "rgba(255, 255, 255, 0.03)";
  ctx.fillRect(80, 50, 860, 260);

  ctx.fillStyle = "#F4F4F0";
  ctx.font = "bold 40px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("PHILIPPINE CIVIL SERVICE EXAMINATION", 512, 115);

  ctx.strokeStyle = "rgba(244, 244, 240, 0.35)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(220, 145);
  ctx.lineTo(804, 145);
  ctx.stroke();

  ctx.fillStyle = "#D5DBD8";
  ctx.font = "26px monospace";
  ctx.fillText("ROOM 01  |  CAPACITY: 6 EXAMINEES", 512, 205);
  ctx.fillText("PASSING RATING: 80.00%  |  READY TO START", 512, 255);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function drawDigitalClock(
  ctx: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  now: Date
) {
  ctx.fillStyle = "#14171F";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = "#1D4ED8";
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, canvas.width - 16, canvas.height - 16);

  const timeStr = now.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  ctx.fillStyle = "#F8FAFC";
  ctx.font = "bold 62px monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(timeStr, canvas.width / 2, canvas.height / 2 + 4);
}

interface CharacterRig {
  group: THREE.Group;
  head: THREE.Mesh;
  leftArm: THREE.Mesh;
  rightArm: THREE.Mesh;
  leftLeg?: THREE.Mesh;
  rightLeg?: THREE.Mesh;
  phaseOffset: number;
}

function createCharacter(
  shirtColor: number,
  skinColor = 0xf2c9a5,
  hairColor = 0x1e222b,
  standing = false
): CharacterRig {
  const group = new THREE.Group();
  const torsoMat = new THREE.MeshStandardMaterial({
    color: shirtColor,
    roughness: 0.7,
  });
  const pantsMat = new THREE.MeshStandardMaterial({
    color: 0x1e2430,
    roughness: 0.8,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: skinColor,
    roughness: 0.65,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: hairColor,
    roughness: 0.8,
  });

  const bodyOffsetY = standing ? 0.68 : 0;
  let leftLeg: THREE.Mesh | undefined;
  let rightLeg: THREE.Mesh | undefined;

  if (standing) {
    const legGeo = new THREE.CylinderGeometry(0.085, 0.075, 0.68, 10);
    legGeo.translate(0, -0.34, 0);
    leftLeg = new THREE.Mesh(legGeo, pantsMat);
    leftLeg.position.set(-0.11, 0.68, 0);
    leftLeg.castShadow = true;
    group.add(leftLeg);

    rightLeg = new THREE.Mesh(legGeo, pantsMat);
    rightLeg.position.set(0.11, 0.68, 0);
    rightLeg.castShadow = true;
    group.add(rightLeg);
  }

  const torso = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.26, 0.55, 12),
    torsoMat
  );
  torso.position.y = bodyOffsetY + 0.28;
  torso.castShadow = true;
  group.add(torso);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 14), skinMat);
  head.position.y = bodyOffsetY + 0.72;
  head.castShadow = true;
  group.add(head);

  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.19, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
    hairMat
  );
  hair.position.y = 0.03;
  head.add(hair);

  // Eyes (sclera, pupils, and brows) on the +Z face of the head
  const scleraMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 });
  const pupilMat = new THREE.MeshStandardMaterial({ color: 0x14171f, roughness: 0.4 });
  const scleraGeo = new THREE.SphereGeometry(0.032, 10, 10);
  const pupilGeo = new THREE.SphereGeometry(0.018, 10, 10);
  const browGeo = new THREE.BoxGeometry(0.052, 0.014, 0.016);

  for (const side of [-1, 1]) {
    const eyeX = side * 0.062;
    const sclera = new THREE.Mesh(scleraGeo, scleraMat);
    sclera.scale.set(1, 1, 0.55);
    sclera.position.set(eyeX, 0.01, 0.164);
    head.add(sclera);

    const pupil = new THREE.Mesh(pupilGeo, pupilMat);
    pupil.scale.set(1, 1, 0.6);
    pupil.position.set(eyeX, 0.01, 0.178);
    head.add(pupil);

    const brow = new THREE.Mesh(browGeo, hairMat);
    brow.position.set(eyeX, 0.056, 0.168);
    head.add(brow);
  }

  // Smiley mouth below the eyes
  const smileMat = new THREE.MeshStandardMaterial({ color: 0x3b1f1a, roughness: 0.5 });
  const smile = new THREE.Mesh(
    new THREE.TorusGeometry(0.042, 0.0085, 8, 14, Math.PI * 0.78),
    smileMat
  );
  smile.position.set(0, -0.026, 0.168);
  smile.rotation.z = Math.PI * 1.11;
  head.add(smile);

  const armGeo = new THREE.CylinderGeometry(0.06, 0.055, 0.42, 8);
  armGeo.translate(0, -0.18, 0);

  const leftArm = new THREE.Mesh(armGeo, torsoMat);
  leftArm.position.set(-0.27, bodyOffsetY + 0.48, standing ? 0 : 0.05);
  leftArm.rotation.x = standing ? 0 : -0.7;
  leftArm.castShadow = true;
  group.add(leftArm);

  const rightArm = new THREE.Mesh(armGeo, torsoMat);
  rightArm.position.set(0.27, bodyOffsetY + 0.48, standing ? 0 : 0.05);
  rightArm.rotation.x = standing ? 0 : -0.85;
  rightArm.castShadow = true;
  group.add(rightArm);

  return {
    group,
    head,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    phaseOffset: Math.random() * Math.PI * 2,
  };
}

function createDeskUnit(woodMat: THREE.MeshStandardMaterial): THREE.Group {
  const unit = new THREE.Group();
  const metalMat = new THREE.MeshStandardMaterial({
    color: 0x3b4252,
    roughness: 0.5,
  });

  const top = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.06, 0.72), woodMat);
  top.position.y = 0.72;
  top.castShadow = true;
  top.receiveShadow = true;
  unit.add(top);

  const legGeo = new THREE.BoxGeometry(0.05, 0.7, 0.05);
  for (const [x, y, z] of [
    [-0.52, 0.35, -0.29],
    [0.52, 0.35, -0.29],
    [-0.52, 0.35, 0.29],
    [0.52, 0.35, 0.29],
  ] as [number, number, number][]) {
    const leg = new THREE.Mesh(legGeo, metalMat);
    leg.position.set(x, y, z);
    leg.castShadow = true;
    unit.add(leg);
  }

  const paper = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.012, 0.52),
    new THREE.MeshStandardMaterial({ color: 0xfffefa, roughness: 0.9 })
  );
  paper.position.set(0, 0.756, 0.02);
  unit.add(paper);

  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.06, 0.5), metalMat);
  seat.position.set(0, 0.42, -0.58);
  seat.castShadow = true;
  unit.add(seat);

  const backrest = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.45, 0.05),
    metalMat
  );
  backrest.position.set(0, 0.65, -0.81);
  backrest.castShadow = true;
  unit.add(backrest);

  const chairLegGeo = new THREE.BoxGeometry(0.045, 0.42, 0.045);
  for (const [x, y, z] of [
    [-0.23, 0.21, -0.37],
    [0.23, 0.21, -0.37],
    [-0.23, 0.21, -0.79],
    [0.23, 0.21, -0.79],
  ] as [number, number, number][]) {
    const cLeg = new THREE.Mesh(chairLegGeo, metalMat);
    cLeg.position.set(x, y, z);
    cLeg.castShadow = true;
    unit.add(cLeg);
  }

  return unit;
}

export function LobbyRoom3D() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglError, setWebglError] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    } catch {
      queueMicrotask(() => setWebglError(true));
      return;
    }

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xebe7de);
    scene.fog = new THREE.Fog(0xebe7de, 12, 26);

    const camera = new THREE.PerspectiveCamera(
      50,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.05,
      45
    );
    // Seated at center desk looking toward chalkboard & classmates
    camera.position.set(0, 1.26, 1.12);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(
      container.clientWidth,
      Math.max(1, container.clientHeight)
    );
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.42;

    const hemi = new THREE.HemisphereLight(0xfffdf8, 0xd8d1c5, 0.85);
    scene.add(hemi);

    const sunLight = new THREE.DirectionalLight(0xfff5e0, 1.1);
    sunLight.position.set(5, 8, 3);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 1024;
    sunLight.shadow.mapSize.height = 1024;
    scene.add(sunLight);

    const pbr = createClassroomPBRMaterials();
    const boardTex = createChalkboardTexture();

    const clockCanvas = document.createElement("canvas");
    clockCanvas.width = 512;
    clockCanvas.height = 176;
    const clockCtx = clockCanvas.getContext("2d")!;
    drawDigitalClock(clockCtx, clockCanvas, new Date());
    const clockTex = new THREE.CanvasTexture(clockCanvas);
    clockTex.colorSpace = THREE.SRGBColorSpace;

    const woodMat = pbr.woodMat;

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 14),
      pbr.floorMat
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const wallMat = pbr.wallMat;
    const frontWall = new THREE.Mesh(new THREE.PlaneGeometry(12, 4.6), wallMat);
    frontWall.position.set(0, 2.3, -5.2);
    frontWall.receiveShadow = true;
    scene.add(frontWall);

    const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(10.4, 4.6), wallMat);
    leftWall.position.set(-5.8, 2.3, 0);
    leftWall.rotation.y = Math.PI / 2;
    scene.add(leftWall);

    const rightWall = new THREE.Mesh(
      new THREE.PlaneGeometry(10.4, 4.6),
      wallMat
    );
    rightWall.position.set(5.8, 2.3, 0);
    rightWall.rotation.y = -Math.PI / 2;
    scene.add(rightWall);

    // Chalkboard
    const boardFrame = new THREE.Mesh(
      new THREE.BoxGeometry(5.4, 2.15, 0.1),
      new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.5 })
    );
    boardFrame.position.set(0, 2.25, -5.13);
    scene.add(boardFrame);

    const boardSurface = new THREE.Mesh(
      new THREE.BoxGeometry(5.15, 1.92, 0.12),
      new THREE.MeshStandardMaterial({ map: boardTex, roughness: 0.85 })
    );
    boardSurface.position.set(0, 2.25, -5.11);
    scene.add(boardSurface);

    // Digital Wall Clock
    const clockBody = new THREE.Mesh(
      new THREE.BoxGeometry(1.28, 0.44, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x14171f, roughness: 0.45 })
    );
    clockBody.position.set(0, 3.82, -5.14);
    scene.add(clockBody);

    const clockFace = new THREE.Mesh(
      new THREE.PlaneGeometry(1.2, 0.38),
      new THREE.MeshBasicMaterial({ map: clockTex })
    );
    clockFace.position.set(0, 3.82, -5.095);
    scene.add(clockFace);

    const disposeSponsorPosters = addSponsorPostersToScene(scene);
    const classroomDecor = addClassroomDecorToScene(scene, woodMat);

    // 6-seat desks
    const deskCoords: [number, number, boolean][] = [
      [-2.3, -2.0, false],
      [0, -2.0, false],
      [2.3, -2.0, false],
      [-2.3, 0.6, false],
      [0, 0.6, true],
      [2.3, 0.6, false],
    ];

    const npcs: CharacterRig[] = [];
    const kenneyNpcs: KenneyCharacterInstance[] = [];
    const npcColors = [0x475569, 0x64748b, 0x334155, 0x52525b, 0x4b5563];
    const lobbyModels = [
      "character-a",
      "character-c",
      "character-e",
      "character-g",
      "character-i",
    ];
    let disposed = false;

    deskCoords.forEach(([x, z, isPlayer], idx) => {
      const unit = createDeskUnit(woodMat);
      unit.position.set(x, 0, z);
      unit.rotation.y = Math.PI;
      scene.add(unit);

      if (!isPlayer) {
        const rig = createCharacter(npcColors[idx % npcColors.length]);
        rig.group.position.set(x, 0.42, z + 0.52);
        rig.group.rotation.y = Math.PI;
        scene.add(rig.group);
        npcs.push(rig);

        createKenneyCharacter(lobbyModels[idx % lobbyModels.length], "sit", 0.54)
          .then((inst) => {
            if (disposed) return;
            rig.group.visible = false;
            inst.group.position.set(x, -0.02, z + 0.52);
            inst.group.rotation.y = Math.PI;
            scene.add(inst.group);
            kenneyNpcs.push(inst);
          })
          .catch(() => {
            // Keep procedural fallback
          });
      }
    });

    // Standing Proctor
    const proctor = createCharacter(0x14171f, 0xe8b992, 0x2b2f3a, true);
    proctor.group.position.set(-1.5, 0, -3.7);
    scene.add(proctor.group);
    let kenneyProctor: KenneyCharacterInstance | null = null;
    createKenneyCharacter("character-m", "walk", 0.58)
      .then((inst) => {
        if (disposed) return;
        proctor.group.visible = false;
        inst.group.position.set(-1.5, 0, -3.7);
        scene.add(inst.group);
        kenneyProctor = inst;
      })
      .catch(() => {});

    let pointerX = 0;
    let pointerY = 0;
    const handleMouseMove = (e: MouseEvent) => {
      pointerX = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      pointerY = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
    };
    window.addEventListener("mousemove", handleMouseMove);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    let animId = 0;
    const startMs = performance.now();
    let prevMs = startMs;
    const lookTarget = new THREE.Vector3(0.4, 1.0, -2.0);
    let proctorX = -1.5;
    let proctorDir = 1;
    let walkPhase = 0;
    let lastSec = -1;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const nowMs = performance.now();
      const dt = Math.min(0.05, (nowMs - prevMs) / 1000);
      prevMs = nowMs;
      const elapsed = (nowMs - startMs) / 1000;
      classroomDecor.update(elapsed);

      const now = new Date();
      if (now.getSeconds() !== lastSec) {
        lastSec = now.getSeconds();
        drawDigitalClock(clockCtx, clockCanvas, now);
        clockTex.needsUpdate = true;
      }

      for (const npc of npcs) {
        if (!npc.group.visible) continue;
        const t = elapsed + npc.phaseOffset;
        npc.head.rotation.x = 0.22 + Math.sin(t * 1.4) * 0.05;
        npc.rightArm.rotation.x = -0.85 + Math.sin(t * 3.2) * 0.08;
      }

      for (const kNpc of kenneyNpcs) {
        kNpc.update(dt);
      }

      proctorX += proctorDir * 0.72 * dt;
      if (proctorX > 1.8) {
        proctorX = 1.8;
        proctorDir = -1;
      } else if (proctorX < -1.8) {
        proctorX = -1.8;
        proctorDir = 1;
      }
      walkPhase += dt * 5.2;
      const stride = Math.sin(walkPhase);
      const targetFacing = proctorDir > 0 ? Math.PI / 2 : -Math.PI / 2;

      if (kenneyProctor) {
        kenneyProctor.update(dt);
        kenneyProctor.group.position.x = proctorX;
        kenneyProctor.group.rotation.y +=
          (targetFacing - kenneyProctor.group.rotation.y) * 0.12;
      } else {
        proctor.group.position.x = proctorX;
        proctor.group.position.y = Math.abs(stride) * 0.028;
        proctor.group.rotation.y += (targetFacing - proctor.group.rotation.y) * 0.12;
        if (proctor.leftLeg && proctor.rightLeg) {
          proctor.leftLeg.rotation.x = stride * 0.45;
          proctor.rightLeg.rotation.x = -stride * 0.45;
        }
        proctor.leftArm.rotation.x = -stride * 0.35;
        proctor.rightArm.rotation.x = stride * 0.35;
      }

      // Mouse-movable seated POV, shifted slightly right so left menu stays clear
      const desiredLook = new THREE.Vector3(
        -0.4 + pointerX * 1.15,
        1.15 - pointerY * 0.45,
        -2.5
      );
      camera.position.x += (pointerX * 0.12 - camera.position.x) * 0.06;
      camera.position.y +=
        (1.28 + Math.sin(elapsed * 1.5) * 0.008 - pointerY * 0.06 - camera.position.y) *
        0.06;
      lookTarget.lerp(desiredLook, 0.08);
      camera.lookAt(lookTarget);

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(animId);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("resize", handleResize);
      pbr.dispose();
      boardTex.dispose();
      clockTex.dispose();
      disposeSponsorPosters();
      classroomDecor.dispose();
      envTarget.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglError) return null;

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
    />
  );
}
