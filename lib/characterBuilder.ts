import * as THREE from "three";
import type { HairStyle } from "./profile";

export interface CharacterBuildOptions {
  shirtColor: THREE.ColorRepresentation;
  skinColor?: THREE.ColorRepresentation;
  hairColor?: THREE.ColorRepresentation;
  hairStyle?: HairStyle;
  glasses?: boolean;
  standing?: boolean;
}

export interface BuiltCharacter {
  group: THREE.Group;
  torso: THREE.Mesh;
  head: THREE.Mesh;
  leftArm: THREE.Mesh;
  rightArm: THREE.Mesh;
  leftLeg: THREE.Mesh;
  rightLeg: THREE.Mesh;
  baseY: number;
}

/**
 * Builds a stylized 3D examinee/proctor rig with eyes, smile, hairstyle, and optional glasses.
 */
export function buildCharacterRig({
  shirtColor,
  skinColor = 0xf2c9a5,
  hairColor = 0x1e222b,
  hairStyle = "short",
  glasses = false,
  standing = false,
}: CharacterBuildOptions): BuiltCharacter {
  const group = new THREE.Group();

  const torsoMat = new THREE.MeshStandardMaterial({
    color: shirtColor,
    roughness: 0.65,
  });
  const pantsMat = new THREE.MeshStandardMaterial({
    color: 0x1e2430,
    roughness: 0.8,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: skinColor,
    roughness: 0.62,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: hairColor,
    roughness: 0.78,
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
    new THREE.CylinderGeometry(0.22, 0.26, 0.55, 14),
    torsoMat
  );
  torso.position.y = bodyOffsetY + 0.28;
  torso.castShadow = true;
  group.add(torso);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 18, 16), skinMat);
  head.position.y = bodyOffsetY + 0.72;
  head.castShadow = true;
  group.add(head);

  // Hairstyle variations
  const cap = new THREE.Mesh(
    new THREE.SphereGeometry(0.19, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
    hairMat
  );
  cap.position.y = 0.03;
  head.add(cap);

  if (hairStyle === "part") {
    const sweep = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.07, 0.14),
      hairMat
    );
    sweep.position.set(0.04, 0.145, 0.08);
    sweep.rotation.z = -0.18;
    head.add(sweep);
  } else if (hairStyle === "bob") {
    const backHair = new THREE.Mesh(
      new THREE.CylinderGeometry(0.195, 0.21, 0.22, 14, 1, false, Math.PI * 0.55, Math.PI * 0.9),
      hairMat
    );
    backHair.position.set(0, -0.02, -0.02);
    head.add(backHair);
  } else if (hairStyle === "fade") {
    const topFade = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.16, 0.09, 14),
      hairMat
    );
    topFade.position.set(0, 0.175, 0.01);
    head.add(topFade);
  }

  // Eyes (sclera, pupils, and brows) on the +Z face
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

  // Optional Eyeglasses
  if (glasses) {
    const frameMat = new THREE.MeshStandardMaterial({
      color: 0x14171f,
      roughness: 0.35,
      metalness: 0.4,
    });
    const rimGeo = new THREE.TorusGeometry(0.044, 0.007, 8, 16);
    for (const side of [-1, 1]) {
      const rim = new THREE.Mesh(rimGeo, frameMat);
      rim.position.set(side * 0.062, 0.01, 0.184);
      head.add(rim);
    }
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.008, 0.008), frameMat);
    bridge.position.set(0, 0.014, 0.185);
    head.add(bridge);
  }

  // Smiley mouth
  const smileMat = new THREE.MeshStandardMaterial({ color: 0x3b1f1a, roughness: 0.5 });
  const smile = new THREE.Mesh(
    new THREE.TorusGeometry(0.042, 0.0085, 8, 14, Math.PI * 0.78),
    smileMat
  );
  smile.position.set(0, -0.026, 0.168);
  smile.rotation.z = Math.PI * 1.11;
  head.add(smile);

  const armGeo = new THREE.CylinderGeometry(0.06, 0.055, 0.42, 10);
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
    torso,
    head,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    baseY: standing ? 0 : -0.26,
  };
}

/**
 * Creates a crisp floating 3D nameplate sprite sized cleanly above a mini-character's head.
 */
export function createNameplateSprite(label: string): THREE.Sprite {
  const clean = label.trim().slice(0, 20) || "Examinee";
  const canvas = document.createElement("canvas");
  canvas.width = 320;
  canvas.height = 72;
  const ctx = canvas.getContext("2d")!;

  ctx.font = "bold 24px sans-serif";
  const textWidth = ctx.measureText(clean).width;
  const pillW = Math.min(304, Math.max(108, textWidth + 44));
  const pillX = (canvas.width - pillW) / 2;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "rgba(20, 23, 31, 0.84)";
  ctx.beginPath();
  ctx.roundRect(pillX, 14, pillW, 44, 22);
  ctx.fill();

  ctx.strokeStyle = "rgba(255, 255, 255, 0.28)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = "#F8FAFC";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(clean, canvas.width / 2, 37);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: true,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(0.68, 0.16, 1);
  sprite.position.set(0, 1.52, 0);
  return sprite;
}
