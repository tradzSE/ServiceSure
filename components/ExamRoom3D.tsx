"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import * as THREE from "three";
import {
  CSS3DObject,
  CSS3DRenderer,
} from "three/examples/jsm/renderers/CSS3DRenderer.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

import { createNameplateSprite } from "@/lib/characterBuilder";
import { addClassroomDecorToScene } from "@/lib/classroomDecor";
import { addSponsorPostersToScene } from "@/lib/classroomPosters";
import {
  createKenneyCharacter,
  type KenneyCharacterInstance,
} from "@/lib/kenneyCharacters";
import { createClassroomPBRMaterials } from "@/lib/pbrTextures";
import type { RoomSeat } from "@/lib/rooms";

export type RoomFeedbackState = "idle" | "correct" | "incorrect";

interface ExamRoom3DProps {
  questionIndex: number;
  feedback: RoomFeedbackState;
  streak: number;
  isViewingPaper: boolean;
  isSubmitting?: boolean;
  isOnWaterBreak?: boolean;
  contained?: boolean;
  paperScale?: number;
  playerSeatNumber?: number;
  roomSeats?: RoomSeat[] | null;
  remoteLooks?: Record<number, { yaw: number; pitch: number }>;
  remoteWaterBreaks?: Record<number, boolean>;
  remoteRoams?: Record<
    number,
    { x: number; z: number; yaw: number; moving: boolean }
  >;
  onLookChange?: (yaw: number, pitch: number) => void;
  onRoamChange?: (x: number, z: number, yaw: number, moving: boolean) => void;
  onNearDispenserChange?: (near: boolean) => void;
  onPaperClick?: () => void;
  paperContent: ReactNode;
}

interface CharacterRig {
  group: THREE.Group;
  head: THREE.Mesh;
  leftArm: THREE.Mesh;
  rightArm: THREE.Mesh;
  leftLeg: THREE.Mesh;
  rightLeg: THREE.Mesh;
  baseY: number;
  deskX: number;
  deskZ: number;
  seatNumber: number;
  nameplate?: THREE.Sprite;
  nameplateLabel?: string;
  kenney?: KenneyCharacterInstance;
  submittingProgress: number;
  waterBreakProgress: number;
  isSubmittingRemote: boolean;
  phaseOffset: number;
}

function createChalkboardTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 384;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#1E292B";
  ctx.fillRect(0, 0, 1024, 384);

  // Subtle chalk smudge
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
  ctx.fillText("PASSING RATING: 80.00%  |  SILENCE PLEASE", 512, 255);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function drawDigitalClock(
  ctx: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  now: Date
) {
  // Dark digital clock bezel & screen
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

  const bodyOffsetY = 0.68;

  const legGeo = new THREE.CylinderGeometry(0.085, 0.075, 0.68, 10);
  legGeo.translate(0, -0.34, 0);

  const leftLeg = new THREE.Mesh(legGeo, pantsMat);
  leftLeg.position.set(-0.11, 0.68, 0);
  leftLeg.castShadow = true;
  leftLeg.visible = standing;
  group.add(leftLeg);

  const rightLeg = new THREE.Mesh(legGeo, pantsMat);
  rightLeg.position.set(0.11, 0.68, 0);
  rightLeg.castShadow = true;
  rightLeg.visible = standing;
  group.add(rightLeg);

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
    baseY: standing ? 0 : -0.26,
    deskX: 0,
    deskZ: 0,
    seatNumber: 0,
    submittingProgress: 0,
    waterBreakProgress: 0,
    isSubmittingRemote: false,
    phaseOffset: Math.random() * Math.PI * 2,
  };
}

function createDeskUnit(
  woodMat: THREE.MeshStandardMaterial,
  isPlayer = false
): THREE.Group {
  const unit = new THREE.Group();

  const metalMat = new THREE.MeshStandardMaterial({
    color: 0x3b4252,
    roughness: 0.5,
  });

  // Desk top
  const top = new THREE.Mesh(
    new THREE.BoxGeometry(isPlayer ? 1.45 : 1.18, 0.06, isPlayer ? 0.92 : 0.72),
    woodMat
  );
  top.position.y = 0.72;
  top.castShadow = true;
  top.receiveShadow = true;
  unit.add(top);

  const legGeo = new THREE.BoxGeometry(0.05, 0.7, 0.05);
  const lx = isPlayer ? 0.64 : 0.52;
  const lz = isPlayer ? 0.38 : 0.29;
  const legPositions: [number, number, number][] = [
    [-lx, 0.35, -lz],
    [lx, 0.35, -lz],
    [-lx, 0.35, lz],
    [lx, 0.35, lz],
  ];
  for (const [x, y, z] of legPositions) {
    const leg = new THREE.Mesh(legGeo, metalMat);
    leg.position.set(x, y, z);
    leg.castShadow = true;
    unit.add(leg);
  }

  if (!isPlayer) {
    const npcPaper = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.012, 0.52),
      new THREE.MeshStandardMaterial({ color: 0xfffefa, roughness: 0.9 })
    );
    npcPaper.position.set(0, 0.756, 0.02);
    unit.add(npcPaper);
  } else {
    const pencil = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.014, 0.28, 10),
      new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.45 })
    );
    pencil.rotation.z = Math.PI / 2;
    pencil.rotation.y = 0.22;
    pencil.position.set(-0.46, 0.764, -0.05);
    pencil.castShadow = true;
    unit.add(pencil);
  }

  // Chair seat & backrest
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

  // Chair 4 legs grounded to floor
  const chairLegGeo = new THREE.BoxGeometry(0.045, 0.42, 0.045);
  const chairLegs: [number, number, number][] = [
    [-0.23, 0.21, -0.37],
    [0.23, 0.21, -0.37],
    [-0.23, 0.21, -0.79],
    [0.23, 0.21, -0.79],
  ];
  for (const [x, y, z] of chairLegs) {
    const cLeg = new THREE.Mesh(chairLegGeo, metalMat);
    cLeg.position.set(x, y, z);
    cLeg.castShadow = true;
    unit.add(cLeg);
  }

  return unit;
}

export function ExamRoom3D({
  questionIndex,
  feedback,
  streak,
  isViewingPaper,
  isSubmitting = false,
  isOnWaterBreak = false,
  contained = false,
  paperScale = 1,
  playerSeatNumber = 5,
  roomSeats = null,
  remoteLooks,
  remoteWaterBreaks,
  remoteRoams,
  onLookChange,
  onRoamChange,
  onNearDispenserChange,
  onPaperClick,
  paperContent,
}: ExamRoom3DProps) {
  const webglContainerRef = useRef<HTMLDivElement>(null);
  const cssContainerRef = useRef<HTMLDivElement>(null);
  const [paperMountEl, setPaperMountEl] = useState<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState(false);

  const onPaperClickRef = useRef(onPaperClick);
  const onLookChangeRef = useRef(onLookChange);
  const onRoamChangeRef = useRef(onRoamChange);
  const onNearDispenserRef = useRef(onNearDispenserChange);
  const remoteLooksRef = useRef(remoteLooks);
  const remoteWaterBreaksRef = useRef(remoteWaterBreaks);
  const remoteRoamsRef = useRef(remoteRoams);

  const stateRef = useRef({
    questionIndex,
    feedback,
    streak,
    isViewingPaper,
    isSubmitting,
    isOnWaterBreak,
    submitProgress: 0,
    waterBreakProgress: 0,
    paperScale,
    playerSeatNumber,
    reactionTimer: 0,
    yaw: 0,
    pitch: -0.18,
    isDragging: false,
    lastClientX: 0,
    lastClientY: 0,
    introProgress: 0,
  });

  const npcSeatsRef = useRef<Map<number, CharacterRig>>(new Map());
  const roomSeatsRef = useRef(roomSeats);

  useEffect(() => {
    onPaperClickRef.current = onPaperClick;
    onLookChangeRef.current = onLookChange;
    onRoamChangeRef.current = onRoamChange;
    onNearDispenserRef.current = onNearDispenserChange;
    remoteLooksRef.current = remoteLooks;
    remoteWaterBreaksRef.current = remoteWaterBreaks;
    remoteRoamsRef.current = remoteRoams;
    roomSeatsRef.current = roomSeats;
  });

  useEffect(() => {
    stateRef.current.questionIndex = questionIndex;
  }, [questionIndex]);

  useEffect(() => {
    stateRef.current.isSubmitting = isSubmitting;
    if (!isSubmitting) {
      stateRef.current.submitProgress = 0;
    }
  }, [isSubmitting]);

  useEffect(() => {
    const wasOnBreak = stateRef.current.isOnWaterBreak;
    stateRef.current.isOnWaterBreak = isOnWaterBreak;
    if (!wasOnBreak && isOnWaterBreak) {
      stateRef.current.waterBreakProgress = 0;
    }
  }, [isOnWaterBreak]);

  useEffect(() => {
    stateRef.current.playerSeatNumber = playerSeatNumber;
  }, [playerSeatNumber]);

  // Sync 3D seat visibility and shirt colors with live Supabase roomSeats
  useEffect(() => {
    const map = npcSeatsRef.current;
    if (map.size === 0) return;

    if (!roomSeats) {
      map.forEach((rig, seatNum) => {
        rig.group.visible = seatNum !== playerSeatNumber;
      });
      return;
    }

    const occupied = new Map(roomSeats.map((s) => [s.seat_number, s]));
    map.forEach((rig, seatNum) => {
      if (seatNum === playerSeatNumber) {
        rig.group.visible = false;
        return;
      }
      const occupant = occupied.get(seatNum);
      if (!occupant || occupant.status === "finished") {
        rig.group.visible = false;
        rig.isSubmittingRemote = false;
        return;
      }

      rig.group.visible = true;
      const torsoMesh = rig.group.children[2] as THREE.Mesh | undefined;
      if (torsoMesh && torsoMesh.material instanceof THREE.MeshStandardMaterial) {
        torsoMesh.material.color.set(occupant.shirt_color);
      }

      const label = occupant.display_name;
      if (rig.nameplateLabel !== label) {
        if (rig.nameplate) {
          rig.group.remove(rig.nameplate);
          rig.nameplate.material.map?.dispose();
          rig.nameplate.material.dispose();
        }
        const sprite = createNameplateSprite(label);
        rig.group.add(sprite);
        rig.nameplate = sprite;
        rig.nameplateLabel = label;
      }

      if (occupant.status === "submitting") {
        rig.isSubmittingRemote = true;
        rig.leftLeg.visible = true;
        rig.rightLeg.visible = true;
      } else {
        rig.isSubmittingRemote = false;
        rig.submittingProgress = 0;
        rig.leftLeg.visible = false;
        rig.rightLeg.visible = false;
        rig.group.position.set(rig.deskX, rig.baseY, rig.deskZ + 0.52);
        rig.group.rotation.y = Math.PI;
      }
    });
  }, [roomSeats, playerSeatNumber]);

  useEffect(() => {
    stateRef.current.isViewingPaper = isViewingPaper;
  }, [isViewingPaper]);

  useEffect(() => {
    stateRef.current.paperScale = paperScale;
  }, [paperScale]);

  useEffect(() => {
    stateRef.current.feedback = feedback;
    if (feedback !== "idle") {
      stateRef.current.reactionTimer = 1.2;
    }
  }, [feedback]);

  useEffect(() => {
    stateRef.current.streak = streak;
  }, [streak]);

  useEffect(() => {
    const webglContainer = webglContainerRef.current;
    const cssContainer = cssContainerRef.current;
    if (!webglContainer || !cssContainer) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    } catch {
      queueMicrotask(() => setWebglError(true));
      return;
    }

    const cssRenderer = new CSS3DRenderer();
    cssRenderer.setSize(
      cssContainer.clientWidth,
      Math.max(1, cssContainer.clientHeight)
    );
    cssRenderer.domElement.style.position = "absolute";
    cssRenderer.domElement.style.inset = "0";
    cssRenderer.domElement.style.pointerEvents = "none";
    cssContainer.appendChild(cssRenderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xebe7de);
    scene.fog = new THREE.Fog(0xebe7de, 12, 26);

    const camera = new THREE.PerspectiveCamera(
      60,
      webglContainer.clientWidth / Math.max(1, webglContainer.clientHeight),
      0.05,
      45
    );
    camera.position.set(0, 1.68, 2.05);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(
      webglContainer.clientWidth,
      Math.max(1, webglContainer.clientHeight)
    );
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    webglContainer.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.42;

    // Warm Hemisphere + Directional Sunlight
    const hemi = new THREE.HemisphereLight(0xfffdf8, 0xd8d1c5, 0.85);
    scene.add(hemi);

    const sunLight = new THREE.DirectionalLight(0xfff5e0, 1.1);
    sunLight.position.set(5, 8, 3);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 1024;
    sunLight.shadow.mapSize.height = 1024;
    sunLight.shadow.camera.near = 1;
    sunLight.shadow.camera.far = 22;
    sunLight.shadow.camera.left = -8;
    sunLight.shadow.camera.right = 8;
    sunLight.shadow.camera.top = 8;
    sunLight.shadow.camera.bottom = -8;
    scene.add(sunLight);

    const streakLight = new THREE.PointLight(0xd97706, 0, 4.5);
    streakLight.position.set(0, 2.0, 0.6);
    scene.add(streakLight);

    // Poly Haven CC0 1K PBR Materials + Chalkboard/Clock Textures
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

    // Tiled Classroom Floor (PBR normal + roughness)
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 14),
      pbr.floorMat
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    // Ceiling + Light Panels
    const ceiling = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 14),
      new THREE.MeshStandardMaterial({ color: 0xf7f5f0, roughness: 0.95 })
    );
    ceiling.position.y = 4.6;
    ceiling.rotation.x = Math.PI / 2;
    scene.add(ceiling);

    const panelMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xfffbeb,
      emissiveIntensity: 0.65,
    });
    for (const lz of [-2.2, 1.0]) {
      for (const lx of [-2.0, 2.0]) {
        const panel = new THREE.Mesh(
          new THREE.BoxGeometry(1.5, 0.05, 0.45),
          panelMat
        );
        panel.position.set(lx, 4.56, lz);
        scene.add(panel);
      }
    }

    // 4 Walls + Baseboard Trim (PBR plaster walls)
    const wallMat = pbr.wallMat;
    const trimMat = new THREE.MeshStandardMaterial({
      color: 0xd8d2c5,
      roughness: 0.8,
    });

    const frontWall = new THREE.Mesh(new THREE.PlaneGeometry(12, 4.6), wallMat);
    frontWall.position.set(0, 2.3, -5.2);
    frontWall.receiveShadow = true;
    scene.add(frontWall);

    const rearWall = new THREE.Mesh(new THREE.PlaneGeometry(12, 4.6), wallMat);
    rearWall.position.set(0, 2.3, 5.2);
    rearWall.rotation.y = Math.PI;
    scene.add(rearWall);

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

    // Baseboards
    const fb = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.18, 0.06), trimMat);
    fb.position.set(0, 0.09, -5.17);
    scene.add(fb);
    const rb = fb.clone();
    rb.position.set(0, 0.09, 5.17);
    scene.add(rb);
    const lb = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.18, 10.4), trimMat);
    lb.position.set(-5.77, 0.09, 0);
    scene.add(lb);
    const rbb = lb.clone();
    rbb.position.set(5.77, 0.09, 0);
    scene.add(rbb);

    // Classroom Door on Left Wall
    const door = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 2.25, 1.05),
      new THREE.MeshStandardMaterial({ color: 0xb8926a, roughness: 0.7 })
    );
    door.position.set(-5.76, 1.125, -3.2);
    scene.add(door);

    const doorKnob = new THREE.Mesh(
      new THREE.SphereGeometry(0.04, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0x3b4252, roughness: 0.3 })
    );
    doorKnob.position.set(-5.7, 1.05, -2.82);
    scene.add(doorKnob);

    // Framed Windows on Right Wall
    const windowGlassMat = new THREE.MeshStandardMaterial({
      color: 0xdbeafe,
      emissive: 0xbfdbfe,
      emissiveIntensity: 0.45,
    });
    const frameMat = new THREE.MeshStandardMaterial({
      color: 0x3b4252,
      roughness: 0.5,
    });
    for (const wz of [-2.0, 1.5]) {
      const glass = new THREE.Mesh(
        new THREE.BoxGeometry(0.05, 1.8, 2.2),
        windowGlassMat
      );
      glass.position.set(5.76, 2.35, wz);
      scene.add(glass);

      const sill = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 0.06, 2.36),
        trimMat
      );
      sill.position.set(5.72, 1.42, wz);
      scene.add(sill);

      const mullion = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 1.84, 0.05),
        frameMat
      );
      mullion.position.set(5.75, 2.35, wz);
      scene.add(mullion);
    }

    // Front Chalkboard + Ledge + Chalk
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

    const chalkLedge = new THREE.Mesh(
      new THREE.BoxGeometry(5.4, 0.08, 0.22),
      woodMat
    );
    chalkLedge.position.set(0, 1.18, -5.06);
    scene.add(chalkLedge);

    // Digital Wall Clock above Chalkboard (live local time)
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

    // 6-Seat Classroom Layout (Seats 1 to 6: 2 rows x 3 columns)
    const deskCoords: [number, number][] = [
      [-2.3, -2.0], // Seat 1
      [0, -2.0],    // Seat 2
      [2.3, -2.0],  // Seat 3
      [-2.3, 0.6],  // Seat 4
      [0, 0.6],     // Seat 5
      [2.3, 0.6],   // Seat 6
    ];

    const [pSeatX, pSeatZ] = deskCoords[
      Math.max(0, Math.min(5, playerSeatNumber - 1))
    ];
    streakLight.position.set(pSeatX, 2.0, pSeatZ);

    const npcs: CharacterRig[] = [];
    const npcColors = [0x475569, 0x64748b, 0x334155, 0x52525b, 0x4b5563, 0x3f4959];
    const seatModels = [
      "character-a",
      "character-c",
      "character-e",
      "character-g",
      "character-i",
      "character-k",
    ];
    let disposed = false;

    deskCoords.forEach(([x, z], idx) => {
      const seatNum = idx + 1;
      const isPlayer = seatNum === playerSeatNumber;
      const unit = createDeskUnit(woodMat, isPlayer);
      unit.position.set(x, 0, z);
      unit.rotation.y = Math.PI;
      scene.add(unit);

      const rig = createCharacter(npcColors[idx % npcColors.length]);
      rig.deskX = x;
      rig.deskZ = z;
      rig.seatNumber = seatNum;
      rig.group.position.set(x, rig.baseY, z + 0.52);
      rig.group.rotation.y = Math.PI;
      const currentSeats = roomSeatsRef.current;
      const occupant = currentSeats?.find((s) => s.seat_number === seatNum);
      rig.group.visible =
        !isPlayer &&
        (!currentSeats || (Boolean(occupant) && occupant?.status !== "finished"));
      if (occupant && !isPlayer && occupant.status !== "finished") {
        const torsoMesh = rig.group.children[2] as THREE.Mesh | undefined;
        if (torsoMesh && torsoMesh.material instanceof THREE.MeshStandardMaterial) {
          torsoMesh.material.color.set(occupant.shirt_color);
        }
        const sprite = createNameplateSprite(occupant.display_name);
        rig.group.add(sprite);
        rig.nameplate = sprite;
        rig.nameplateLabel = occupant.display_name;
      }
      scene.add(rig.group);
      npcs.push(rig);
      npcSeatsRef.current.set(seatNum, rig);

      if (!isPlayer) {
        createKenneyCharacter(seatModels[idx % seatModels.length], "sit", 0.54)
          .then((inst) => {
            if (disposed) return;
            // Hide procedural fallback body meshes inside rig.group, keep nameplate
            for (const child of rig.group.children) {
              if (!(child instanceof THREE.Sprite)) {
                child.visible = false;
              }
            }
            inst.group.position.set(0, 0.24, 0);
            rig.group.add(inst.group);
            rig.kenney = inst;
          })
          .catch(() => {
            // Keep procedural fallback
          });
      }
    });

    // Proctor's Submission Table at front-right
    const proctorTable = new THREE.Group();
    const pTop = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.06, 0.78), woodMat);
    pTop.position.y = 0.74;
    pTop.castShadow = true;
    pTop.receiveShadow = true;
    proctorTable.add(pTop);
    const pLegGeo = new THREE.BoxGeometry(0.05, 0.74, 0.05);
    for (const [lx, lz] of [
      [-0.62, -0.32],
      [0.62, -0.32],
      [-0.62, 0.32],
      [0.62, 0.32],
    ]) {
      const leg = new THREE.Mesh(pLegGeo, new THREE.MeshStandardMaterial({ color: 0x3b4252 }));
      leg.position.set(lx, 0.37, lz);
      leg.castShadow = true;
      proctorTable.add(leg);
    }
    // Stack of collected exam papers on Proctor Table
    const stack = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.04, 0.52),
      new THREE.MeshStandardMaterial({ color: 0xfffefa, roughness: 0.85 })
    );
    stack.position.set(-0.2, 0.79, 0);
    proctorTable.add(stack);
    proctorTable.position.set(1.6, 0, -3.7);
    scene.add(proctorTable);

    // Paper mesh held by player while walking to pass to Proctor Table
    const handPaper = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.012, 0.46),
      new THREE.MeshStandardMaterial({ color: 0xfffefa, roughness: 0.85 })
    );
    handPaper.visible = false;
    scene.add(handPaper);

    // Standing Proctor near chalkboard
    const proctor = createCharacter(0x14171f, 0xe8b992, 0x2b2f3a, true);
    proctor.baseY = 0.0;
    proctor.group.position.set(-1.8, 0, -3.7);
    scene.add(proctor.group);
    let proctorKenney: KenneyCharacterInstance | null = null;
    createKenneyCharacter("character-m", "walk", 0.58)
      .then((inst) => {
        if (disposed) return;
        for (const child of proctor.group.children) {
          child.visible = false;
        }
        proctor.group.add(inst.group);
        proctorKenney = inst;
      })
      .catch(() => {});

    // Roblox SurfaceGui-style 3D Paper mounted directly on the player's desk
    const paperEl = document.createElement("div");
    paperEl.style.width = "640px";
    paperEl.style.pointerEvents = "auto";
    queueMicrotask(() => setPaperMountEl(paperEl));

    const cssPaper = new CSS3DObject(paperEl);
    cssPaper.position.set(pSeatX, 0.756, pSeatZ - 0.06);
    cssPaper.rotation.x = -Math.PI / 2;
    cssPaper.scale.set(0.0009, 0.0009, 0.0009);
    scene.add(cssPaper);

    // Drag to rotate 360 degrees when seated (desktop press-drag & mobile touch)
    const isUiTarget = (target: EventTarget | null): boolean => {
      if (!(target instanceof Element)) return false;
      return Boolean(
        target.closest("button, a, input, [role='dialog'], header")
      );
    };

    const startDrag = (
      clientX: number,
      clientY: number,
      target: EventTarget | null
    ) => {
      if (stateRef.current.isViewingPaper || isUiTarget(target)) return;
      stateRef.current.isDragging = true;
      stateRef.current.lastClientX = clientX;
      stateRef.current.lastClientY = clientY;
      document.body.style.cursor = "grabbing";
    };

    const moveDrag = (clientX: number, clientY: number) => {
      if (!stateRef.current.isDragging || stateRef.current.isViewingPaper) return;
      const dx = clientX - stateRef.current.lastClientX;
      const dy = clientY - stateRef.current.lastClientY;
      stateRef.current.lastClientX = clientX;
      stateRef.current.lastClientY = clientY;

      stateRef.current.yaw += dx * 0.0055;
      stateRef.current.pitch = Math.max(
        -0.65,
        Math.min(0.65, stateRef.current.pitch - dy * 0.0045)
      );
    };

    const endDrag = () => {
      if (stateRef.current.isDragging) {
        stateRef.current.isDragging = false;
        document.body.style.cursor = "";
      }
    };

    const onMouseDown = (e: MouseEvent) => {
      if (e.button !== 0) return;
      startDrag(e.clientX, e.clientY, e.target);
    };
    const onMouseMove = (e: MouseEvent) => moveDrag(e.clientX, e.clientY);
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        startDrag(e.touches[0].clientX, e.touches[0].clientY, e.target);
      }
    };
    const onTouchMove = (e: TouchEvent) => {
      if (
        e.touches.length === 1 &&
        stateRef.current.isDragging &&
        !stateRef.current.isViewingPaper
      ) {
        e.preventDefault();
        moveDrag(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    if (!contained) {
      window.addEventListener("mousedown", onMouseDown);
      window.addEventListener("mousemove", onMouseMove);
      window.addEventListener("mouseup", endDrag);
      window.addEventListener("blur", endDrag);
      window.addEventListener("touchstart", onTouchStart, { passive: true });
      window.addEventListener("touchmove", onTouchMove, { passive: false });
      window.addEventListener("touchend", endDrag);
      window.addEventListener("touchcancel", endDrag);
    }

    const pressedKeys = new Set<string>();
    const onRoamKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        (e.target instanceof HTMLElement && e.target.isContentEditable)
      ) {
        return;
      }
      pressedKeys.add(e.key.toLowerCase());
    };
    const onRoamKeyUp = (e: KeyboardEvent) => {
      pressedKeys.delete(e.key.toLowerCase());
    };
    if (!contained) {
      window.addEventListener("keydown", onRoamKeyDown);
      window.addEventListener("keyup", onRoamKeyUp);
    }

    const handleResize = () => {
      if (!webglContainer || !cssContainer) return;
      const w = webglContainer.clientWidth;
      const h = Math.max(1, webglContainer.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      cssRenderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(webglContainer);

    // Animation loop
    let animId = 0;
    const startMs = performance.now();
    let prevMs = startMs;
    const lookTarget = new THREE.Vector3(0, 0.96, -1.2);
    let proctorX = -1.8;
    let proctorDir = 1;
    let walkPhase = 0;
    let lastClockSec = -1;
    let lastLookEmitMs = 0;
    let lastSentYaw = 0;
    let lastSentPitch = -0.18;
    let lastRoamEmitMs = 0;
    let wasRoamActive = false;
    let wasNearDispenser = false;
    const roamPos = { x: pSeatX, z: pSeatZ + 0.65 };

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const nowPerfMs = performance.now();
      const dt = Math.min(0.05, (nowPerfMs - prevMs) / 1000);
      prevMs = nowPerfMs;
      const elapsed = (nowPerfMs - startMs) / 1000;
      const s = stateRef.current;
      classroomDecor.update(elapsed);

      // Emit local player's look direction (throttled) so other users see their head move
      if (!contained && onLookChangeRef.current) {
        const effYaw = s.isViewingPaper ? 0 : s.yaw;
        const effPitch = s.isViewingPaper ? -0.48 : s.pitch;
        const nowMs = performance.now();
        if (
          nowMs - lastLookEmitMs > 90 &&
          (Math.abs(effYaw - lastSentYaw) > 0.02 ||
            Math.abs(effPitch - lastSentPitch) > 0.02)
        ) {
          lastLookEmitMs = nowMs;
          lastSentYaw = effYaw;
          lastSentPitch = effPitch;
          onLookChangeRef.current(effYaw, effPitch);
        }
      }

      const now = new Date();
      if (now.getSeconds() !== lastClockSec) {
        lastClockSec = now.getSeconds();
        drawDigitalClock(clockCtx, clockCanvas, now);
        clockTex.needsUpdate = true;
      }

      if (s.reactionTimer > 0) s.reactionTimer = Math.max(0, s.reactionTimer - dt);
      if (s.introProgress < 1) {
        s.introProgress = Math.min(1, s.introProgress + dt / 1.15);
      }

      for (const npc of npcs) {
        const isRemoteBreak = Boolean(
          remoteWaterBreaksRef.current?.[npc.seatNumber]
        );
        const remoteRoam = remoteRoamsRef.current?.[npc.seatNumber];
        if (isRemoteBreak && !npc.isSubmittingRemote) {
          npc.waterBreakProgress = Math.min(1, npc.waterBreakProgress + dt / 1.5);
        } else {
          npc.waterBreakProgress = Math.max(0, npc.waterBreakProgress - dt / 1.5);
        }
        const isWalkingBreak = remoteRoam
          ? remoteRoam.moving
          : npc.waterBreakProgress > 0.02 && npc.waterBreakProgress < 0.98;
        const isAtBreak = npc.waterBreakProgress >= 0.98 && !isWalkingBreak;

        if (npc.kenney) {
          npc.kenney.setAnimation(
            npc.isSubmittingRemote || isWalkingBreak
              ? "walk"
              : isAtBreak
              ? "idle"
              : "sit"
          );
          npc.kenney.update(dt);
          npc.kenney.group.position.y =
            npc.isSubmittingRemote || npc.waterBreakProgress > 0.02 ? 0 : 0.24;
        }

        const activeHead = npc.kenney?.head ?? npc.head;
        activeHead.rotation.order = "YXZ";

        if (npc.isSubmittingRemote && npc.group.visible) {
          npc.submittingProgress = Math.min(1, npc.submittingProgress + dt / 2.2);
          const p = npc.submittingProgress;
          const ease = 1 - Math.pow(1 - p, 2);
          // Walk from desk to Proctor Table (1.6, -3.05)
          const startX = npc.deskX;
          const startZ = npc.deskZ + 0.52;
          const endX = 1.45;
          const endZ = -3.05;
          npc.group.position.x = THREE.MathUtils.lerp(startX, endX, ease);
          npc.group.position.z = THREE.MathUtils.lerp(startZ, endZ, ease);
          const sStride = Math.sin(elapsed * 8);
          npc.group.position.y = npc.kenney
            ? 0
            : p < 0.85
            ? Math.abs(sStride) * 0.03
            : 0;
          npc.group.rotation.y = Math.atan2(endX - startX, endZ - startZ);
          if (!npc.kenney) {
            npc.leftLeg.rotation.x = p < 0.85 ? sStride * 0.45 : 0;
            npc.rightLeg.rotation.x = p < 0.85 ? -sStride * 0.45 : 0;
            npc.leftArm.rotation.x = p < 0.85 ? -sStride * 0.35 : -0.8;
            npc.rightArm.rotation.x = p < 0.85 ? sStride * 0.35 : -0.8;
          }
        } else if (npc.waterBreakProgress > 0.01 && npc.group.visible) {
          if (remoteRoam && isRemoteBreak) {
            npc.group.position.x += (remoteRoam.x - npc.group.position.x) * 0.2;
            npc.group.position.z += (remoteRoam.z - npc.group.position.z) * 0.2;
            npc.group.position.y = 0;
            npc.group.rotation.y = Math.PI - remoteRoam.yaw;
          } else {
            const wp = npc.waterBreakProgress;
            const ease = wp * wp * (3 - 2 * wp);
            const startX = npc.deskX;
            const startZ = npc.deskZ + 0.52;
            const endX = -4.55;
            const endZ = 3.35;
            npc.group.position.x = THREE.MathUtils.lerp(startX, endX, ease);
            npc.group.position.z = THREE.MathUtils.lerp(startZ, endZ, ease);
            npc.group.position.y = 0;
            npc.group.rotation.y =
              wp > 0.9
                ? -Math.PI / 2
                : isRemoteBreak
                ? Math.atan2(endX - startX, endZ - startZ)
                : Math.atan2(startX - endX, startZ - endZ);
          }
        } else {
          npc.group.position.set(npc.deskX, npc.baseY, npc.deskZ + 0.52);
          npc.group.rotation.y = Math.PI;
          const t = elapsed + npc.phaseOffset;
          const remoteLook = remoteLooksRef.current?.[npc.seatNumber];
          if (remoteLook) {
            const targetHeadY = -remoteLook.yaw;
            const targetHeadX = Math.max(-0.65, Math.min(0.65, -remoteLook.pitch));
            const diffY = Math.atan2(
              Math.sin(targetHeadY - activeHead.rotation.y),
              Math.cos(targetHeadY - activeHead.rotation.y)
            );
            activeHead.rotation.y += diffY * 0.22;
            activeHead.rotation.x += (targetHeadX - activeHead.rotation.x) * 0.22;
          } else {
            const glance = Math.sin(t * 0.55) > 0.86 ? Math.sin(t * 1.4) * 0.38 : 0;
            activeHead.rotation.y += (glance - activeHead.rotation.y) * 0.08;
            activeHead.rotation.x +=
              (0.24 + Math.sin(t * 1.4) * 0.05 - activeHead.rotation.x) * 0.12;
          }
          if (!npc.kenney) {
            npc.rightArm.rotation.x = -0.85 + Math.sin(t * 3.2) * 0.08;
          }
        }
      }

      // Proctor stepping patrol
      const patrolSpeed = 0.72;
      proctorX += proctorDir * patrolSpeed * dt;
      if (proctorX > 1.8) {
        proctorX = 1.8;
        proctorDir = -1;
      } else if (proctorX < -1.8) {
        proctorX = -1.8;
        proctorDir = 1;
      }
      walkPhase += dt * 5.2;
      const stride = Math.sin(walkPhase);
      proctor.group.position.x = proctorX;
      proctor.group.position.y = proctorKenney ? 0 : Math.abs(stride) * 0.028;
      const targetFacing = proctorDir > 0 ? Math.PI / 2 : -Math.PI / 2;
      proctor.group.rotation.y += (targetFacing - proctor.group.rotation.y) * 0.12;
      if (proctorKenney) {
        proctorKenney.update(dt);
      } else {
        if (proctor.leftLeg && proctor.rightLeg) {
          proctor.leftLeg.rotation.x = stride * 0.45;
          proctor.rightLeg.rotation.x = -stride * 0.45;
        }
        proctor.leftArm.rotation.x = -stride * 0.35;
        proctor.rightArm.rotation.x = stride * 0.35;
        proctor.head.rotation.y = Math.sin(elapsed * 0.8) * 0.25;
      }

      const targetStreakIntensity = s.streak >= 3 ? 2.2 : 0;
      streakLight.intensity +=
        (targetStreakIntensity - streakLight.intensity) * 0.1;

      if (s.isOnWaterBreak && !s.isSubmitting) {
        s.waterBreakProgress = Math.min(1, s.waterBreakProgress + dt / 2.2);
      } else {
        s.waterBreakProgress = Math.max(0, s.waterBreakProgress - dt / 2.0);
      }

      const targetPaperScale = 0.0009 * s.paperScale;
      const nextScale =
        cssPaper.scale.x + (targetPaperScale - cssPaper.scale.x) * 0.18;
      cssPaper.scale.set(nextScale, nextScale, nextScale);
      paperEl.style.opacity =
        s.isSubmitting || s.waterBreakProgress > 0.02 ? "0" : "1";

      const easeOut = 1 - Math.pow(1 - s.introProgress, 3);
      const standPos = new THREE.Vector3(pSeatX, 1.68, pSeatZ + 1.45);
      const seatPos = new THREE.Vector3(pSeatX, 1.26, pSeatZ + 0.52);

      let targetCamX = THREE.MathUtils.lerp(standPos.x, seatPos.x, easeOut);
      let targetCamY = THREE.MathUtils.lerp(standPos.y, seatPos.y, easeOut);
      let targetCamZ = THREE.MathUtils.lerp(standPos.z, seatPos.z, easeOut);

      if (s.introProgress < 0.75) {
        targetCamY += Math.abs(Math.sin(s.introProgress * Math.PI * 3)) * 0.04;
      }

      const desiredLook = new THREE.Vector3(pSeatX, 0.9, pSeatZ - 1.8);

      if (s.isSubmitting) {
        s.submitProgress = Math.min(1, s.submitProgress + dt / 2.4);
        const sp = s.submitProgress;
        // Phase 1 (0..0.18): Stand up from desk; Phase 2 (0.18..0.78): Walk to Proctor Table; Phase 3 (0.78..1): Pass paper onto table
        const walkT = Math.min(1, Math.max(0, (sp - 0.15) / 0.65));
        const walkEase = 1 - Math.pow(1 - walkT, 2);
        const standRise = Math.min(1, sp / 0.18);

        targetCamX = THREE.MathUtils.lerp(pSeatX, 1.5, walkEase);
        targetCamY = THREE.MathUtils.lerp(1.26, 1.66, standRise);
        targetCamZ = THREE.MathUtils.lerp(pSeatZ + 0.52, -2.85, walkEase);

        if (sp > 0.15 && sp < 0.8) {
          targetCamY += Math.abs(Math.sin(elapsed * 9)) * 0.035;
        }

        desiredLook.set(
          THREE.MathUtils.lerp(pSeatX, 1.55, walkEase),
          THREE.MathUtils.lerp(1.0, 0.82, Math.max(0, (sp - 0.65) / 0.35)),
          THREE.MathUtils.lerp(pSeatZ - 1.5, -3.7, walkEase)
        );

        // Animate held paper sliding onto Proctor Table
        handPaper.visible = true;
        const passT = Math.min(1, Math.max(0, (sp - 0.72) / 0.25));
        handPaper.position.set(
          THREE.MathUtils.lerp(targetCamX + 0.12, 1.58, passT),
          THREE.MathUtils.lerp(targetCamY - 0.32, 0.82, passT),
          THREE.MathUtils.lerp(targetCamZ - 0.45, -3.65, passT)
        );
        handPaper.rotation.x = THREE.MathUtils.lerp(-0.35, 0, passT);
      } else {
        handPaper.visible = false;
      }

      if (!s.isSubmitting && s.isOnWaterBreak) {
        if (!wasRoamActive) {
          roamPos.x = pSeatX;
          roamPos.z = Math.min(4.2, pSeatZ + 0.85);
          wasRoamActive = true;
        }

        const forwardX = Math.sin(s.yaw);
        const forwardZ = -Math.cos(s.yaw);
        const rightX = Math.cos(s.yaw);
        const rightZ = Math.sin(s.yaw);

        let moveX = 0;
        let moveZ = 0;
        if (pressedKeys.has("w") || pressedKeys.has("arrowup")) {
          moveX += forwardX;
          moveZ += forwardZ;
        }
        if (pressedKeys.has("s") || pressedKeys.has("arrowdown")) {
          moveX -= forwardX;
          moveZ -= forwardZ;
        }
        if (pressedKeys.has("d") || pressedKeys.has("arrowright")) {
          moveX += rightX;
          moveZ += rightZ;
        }
        if (pressedKeys.has("a") || pressedKeys.has("arrowleft")) {
          moveX -= rightX;
          moveZ -= rightZ;
        }

        const mag = Math.hypot(moveX, moveZ);
        const isMoving = mag > 0.01;
        if (isMoving) {
          const speed = 2.9 * dt;
          roamPos.x = Math.max(-5.0, Math.min(5.0, roamPos.x + (moveX / mag) * speed));
          roamPos.z = Math.max(-4.4, Math.min(4.4, roamPos.z + (moveZ / mag) * speed));
        }

        targetCamX = roamPos.x;
        targetCamZ = roamPos.z;
        targetCamY = 1.56 + (isMoving ? Math.abs(Math.sin(elapsed * 9)) * 0.032 : 0);

        const lookDist = 3.0;
        const cosP = Math.cos(s.pitch);
        desiredLook.set(
          roamPos.x + Math.sin(s.yaw) * cosP * lookDist,
          targetCamY + Math.sin(s.pitch) * lookDist,
          roamPos.z - Math.cos(s.yaw) * cosP * lookDist
        );

        const near = Math.hypot(roamPos.x - -5.1, roamPos.z - 3.35) < 1.9;
        if (near !== wasNearDispenser) {
          wasNearDispenser = near;
          onNearDispenserRef.current?.(near);
        }

        const nowMs = performance.now();
        if (!contained && onRoamChangeRef.current && nowMs - lastRoamEmitMs > 85) {
          lastRoamEmitMs = nowMs;
          onRoamChangeRef.current(roamPos.x, roamPos.z, s.yaw, isMoving);
        }
      } else if (!s.isSubmitting && s.introProgress >= 1) {
        if (wasRoamActive) {
          wasRoamActive = false;
          if (wasNearDispenser) {
            wasNearDispenser = false;
            onNearDispenserRef.current?.(false);
          }
        }
        if (s.isViewingPaper) {
          const portraitLift =
            camera.aspect < 1
              ? (1 / Math.max(0.46, camera.aspect) - 1) * 0.58
              : 0;
          targetCamX = pSeatX;
          targetCamY = 1.62 + portraitLift;
          targetCamZ = pSeatZ + 0.16 + portraitLift * 0.25;
          desiredLook.set(pSeatX, 0.756, pSeatZ - 0.06);
        } else {
          targetCamX = seatPos.x;
          targetCamY = seatPos.y + Math.sin(elapsed * 1.5) * 0.006;
          targetCamZ = seatPos.z;

          const lookDist = 3.0;
          const cosP = Math.cos(s.pitch);
          desiredLook.set(
            seatPos.x + Math.sin(s.yaw) * cosP * lookDist,
            seatPos.y + Math.sin(s.pitch) * lookDist,
            seatPos.z - Math.cos(s.yaw) * cosP * lookDist
          );

          if (s.reactionTimer > 0 && s.feedback === "correct") {
            targetCamY += Math.abs(Math.sin(elapsed * 12)) * 0.04;
          } else if (s.reactionTimer > 0 && s.feedback === "incorrect") {
            desiredLook.x += Math.sin(elapsed * 16) * 0.12;
          }
        }
      }

      camera.position.x += (targetCamX - camera.position.x) * 0.14;
      camera.position.y += (targetCamY - camera.position.y) * 0.14;
      camera.position.z += (targetCamZ - camera.position.z) * 0.14;
      lookTarget.lerp(desiredLook, 0.18);
      camera.lookAt(lookTarget);

      renderer.render(scene, camera);
      cssRenderer.render(scene, camera);
    };

    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(animId);
      document.body.style.cursor = "";
      resizeObserver.disconnect();
      if (!contained) {
        window.removeEventListener("keydown", onRoamKeyDown);
        window.removeEventListener("keyup", onRoamKeyUp);
        window.removeEventListener("mousedown", onMouseDown);
        window.removeEventListener("mousemove", onMouseMove);
        window.removeEventListener("mouseup", endDrag);
        window.removeEventListener("blur", endDrag);
        window.removeEventListener("touchstart", onTouchStart);
        window.removeEventListener("touchmove", onTouchMove);
        window.removeEventListener("touchend", endDrag);
        window.removeEventListener("touchcancel", endDrag);
      }
      window.removeEventListener("resize", handleResize);
      pbr.dispose();
      boardTex.dispose();
      clockTex.dispose();
      disposeSponsorPosters();
      classroomDecor.dispose();
      envTarget.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === webglContainer) {
        webglContainer.removeChild(renderer.domElement);
      }
      if (cssRenderer.domElement.parentNode === cssContainer) {
        cssContainer.removeChild(cssRenderer.domElement);
      }
    };
  }, []);

  if (webglError) {
    return null;
  }

  const posClass = contained ? "absolute inset-0" : "fixed inset-0";

  return (
    <>
      <div
        ref={webglContainerRef}
        aria-hidden="true"
        className={`pointer-events-none ${posClass} z-0 ${
          isViewingPaper ? "" : "touch-none"
        }`}
      />
      <div
        ref={cssContainerRef}
        className={`pointer-events-none ${posClass} z-[5]`}
      />
      {paperMountEl &&
        createPortal(
          <div
            onClick={() => {
              if (!isViewingPaper) onPaperClickRef.current?.();
            }}
            className={!isViewingPaper ? "cursor-pointer" : ""}
          >
            {paperContent}
          </div>,
          paperMountEl
        )}
    </>
  );
}
