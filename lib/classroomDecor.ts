import * as THREE from "three";

function createPhilippineFlagTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;

  // Top blue stripe & bottom red stripe
  ctx.fillStyle = "#0038A8";
  ctx.fillRect(0, 0, 512, 128);
  ctx.fillStyle = "#CE1126";
  ctx.fillRect(0, 128, 512, 128);

  // White equilateral triangle on hoist side
  const triW = 222;
  ctx.fillStyle = "#FFFFFF";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(triW, 128);
  ctx.lineTo(0, 256);
  ctx.closePath();
  ctx.fill();

  // Golden sun (center of triangle)
  const sunX = 76;
  const sunY = 128;
  ctx.fillStyle = "#FCD116";
  ctx.beginPath();
  ctx.arc(sunX, sunY, 24, 0, Math.PI * 2);
  ctx.fill();

  // 8 primary rays
  for (let i = 0; i < 8; i += 1) {
    const angle = (i * Math.PI) / 4;
    ctx.save();
    ctx.translate(sunX, sunY);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(-4, -24);
    ctx.lineTo(0, -44);
    ctx.lineTo(4, -24);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // 3 five-pointed stars at triangle vertices
  const drawStar = (cx: number, cy: number, r: number) => {
    ctx.beginPath();
    for (let i = 0; i < 10; i += 1) {
      const radius = i % 2 === 0 ? r : r * 0.42;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const x = cx + Math.cos(a) * radius;
      const y = cy + Math.sin(a) * radius;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
  };

  drawStar(22, 32, 12);
  drawStar(22, 224, 12);
  drawStar(184, 128, 12);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCorkboardTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#C89D66";
  ctx.fillRect(0, 0, 512, 320);

  // Subtle cork speckle
  ctx.fillStyle = "rgba(120, 78, 38, 0.22)";
  for (let i = 0; i < 240; i += 1) {
    const x = (i * 73) % 512;
    const y = (i * 137) % 320;
    ctx.fillRect(x, y, 3, 2);
  }

  // Pinned exam notice cards
  const drawNote = (
    x: number,
    y: number,
    w: number,
    h: number,
    bg: string,
    title: string,
    body: string,
    pinColor: string
  ) => {
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = "rgba(20, 23, 31, 0.14)";
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, h);

    ctx.fillStyle = pinColor;
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 12, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#14171F";
    ctx.font = "bold 18px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(title, x + w / 2, y + 48);

    ctx.fillStyle = "#454A56";
    ctx.font = "15px sans-serif";
    ctx.fillText(body, x + w / 2, y + 78);
  };

  drawNote(32, 34, 200, 118, "#FFFBEB", "REMINDER", "Use #2 Pencil Only", "#DC2626");
  drawNote(268, 42, 208, 118, "#EEF2FF", "ROOM RULES", "No Phones on Desk", "#1D4ED8");
  drawNote(136, 174, 236, 114, "#F0FDF4", "PASSING MARK", "80.00% General Rating", "#15803D");

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildFlagStand(flagTex: THREE.CanvasTexture): {
  group: THREE.Group;
  flagMesh: THREE.Mesh;
} {
  const group = new THREE.Group();

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd4af37,
    roughness: 0.3,
    metalness: 0.65,
  });
  const poleMat = new THREE.MeshStandardMaterial({
    color: 0xc29b61,
    roughness: 0.5,
  });

  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.28, 0.1, 18),
    brassMat
  );
  base.position.y = 0.05;
  base.castShadow = true;
  group.add(base);

  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.03, 3.05, 12),
    poleMat
  );
  pole.position.y = 1.55;
  pole.castShadow = true;
  group.add(pole);

  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), brassMat);
  finial.position.y = 3.1;
  group.add(finial);

  const flagGeo = new THREE.PlaneGeometry(1.15, 0.62, 12, 6);
  flagGeo.translate(0.58, 0, 0);
  const flagMat = new THREE.MeshStandardMaterial({
    map: flagTex,
    side: THREE.DoubleSide,
    roughness: 0.72,
  });
  const flagMesh = new THREE.Mesh(flagGeo, flagMat);
  flagMesh.position.set(0, 2.72, 0);
  flagMesh.rotation.y = 0.45;
  flagMesh.castShadow = true;
  group.add(flagMesh);

  return { group, flagMesh };
}

function buildPottedPlant(): THREE.Group {
  const group = new THREE.Group();
  const potMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.78 });
  const soilMat = new THREE.MeshStandardMaterial({ color: 0x3b2a1e, roughness: 0.95 });
  const leafMat = new THREE.MeshStandardMaterial({
    color: 0x15803d,
    roughness: 0.65,
    side: THREE.DoubleSide,
  });

  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.18, 0.42, 14),
    potMat
  );
  pot.position.y = 0.21;
  pot.castShadow = true;
  group.add(pot);

  const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.03, 14), soilMat);
  soil.position.y = 0.41;
  group.add(soil);

  const bladeGeo = new THREE.ConeGeometry(0.09, 0.65, 5);
  bladeGeo.translate(0, 0.32, 0);

  for (let i = 0; i < 9; i += 1) {
    const blade = new THREE.Mesh(bladeGeo, leafMat);
    const angle = (i / 9) * Math.PI * 2;
    const tilt = i % 2 === 0 ? 0.45 : 0.25;
    blade.position.y = 0.4;
    blade.rotation.y = angle;
    blade.rotation.z = tilt;
    blade.castShadow = true;
    group.add(blade);
  }

  return group;
}

function buildWaterDispenser(): THREE.Group {
  const group = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
  const jugMat = new THREE.MeshStandardMaterial({
    color: 0x93c5fd,
    transparent: true,
    opacity: 0.72,
    roughness: 0.2,
  });

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.96, 0.38), bodyMat);
  body.position.y = 0.48;
  body.castShadow = true;
  group.add(body);

  const tap = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.06, 0.06),
    new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.5 })
  );
  tap.position.set(0, 0.72, 0.21);
  group.add(tap);

  const jug = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.14, 0.42, 16),
    jugMat
  );
  jug.position.y = 1.18;
  jug.castShadow = true;
  group.add(jug);

  return group;
}

function buildSplitAcUnit(): THREE.Group {
  const group = new THREE.Group();
  const shellMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
  const ventMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.36, 0.28), shellMat);
  body.castShadow = true;
  group.add(body);

  const vent = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.06, 0.05), ventMat);
  vent.position.set(0, -0.11, 0.13);
  group.add(vent);

  const led = new THREE.Mesh(
    new THREE.BoxGeometry(0.04, 0.02, 0.02),
    new THREE.MeshBasicMaterial({ color: 0x22c55e })
  );
  led.position.set(0.55, 0.04, 0.145);
  group.add(led);

  return group;
}

/**
 * Adds authentic Philippine classroom props (PH flag stand, corkboard, plants,
 * water dispenser, split AC unit, and wainscoting trim).
 */
export function addClassroomDecorToScene(
  scene: THREE.Scene,
  woodMat: THREE.MeshStandardMaterial
): { update: (elapsed: number) => void; dispose: () => void } {
  const flagTex = createPhilippineFlagTexture();
  const corkTex = createCorkboardTexture();

  // 1. Philippine Flag with brass-finial stand (front-left beside chalkboard)
  const { group: flagStand, flagMesh } = buildFlagStand(flagTex);
  flagStand.position.set(-3.25, 0, -4.65);
  scene.add(flagStand);

  // 2. Potted plants in classroom corners
  const plantFrontRight = buildPottedPlant();
  plantFrontRight.position.set(5.1, 0, -4.6);
  scene.add(plantFrontRight);

  const plantBackLeft = buildPottedPlant();
  plantBackLeft.position.set(-5.1, 0, 4.4);
  scene.add(plantBackLeft);

  // 3. Water Dispenser (left wall near back)
  const dispenser = buildWaterDispenser();
  dispenser.position.set(-5.35, 0, 3.35);
  dispenser.rotation.y = Math.PI / 2;
  scene.add(dispenser);

  // 5. Split AC Unit (high on right wall between windows)
  const acUnit = buildSplitAcUnit();
  acUnit.position.set(5.64, 3.85, -0.25);
  acUnit.rotation.y = -Math.PI / 2;
  scene.add(acUnit);

  // 6. Pinned Cork Bulletin Board (right wall rear)
  const corkGroup = new THREE.Group();
  corkGroup.position.set(5.74, 2.35, 3.8);
  corkGroup.rotation.y = -Math.PI / 2;
  const corkFrame = new THREE.Mesh(
    new THREE.BoxGeometry(1.88, 1.22, 0.05),
    woodMat
  );
  corkGroup.add(corkFrame);
  const corkFace = new THREE.Mesh(
    new THREE.PlaneGeometry(1.76, 1.1),
    new THREE.MeshBasicMaterial({ map: corkTex })
  );
  corkFace.position.z = 0.03;
  corkGroup.add(corkFace);
  scene.add(corkGroup);

  // 7. Architectural chair-rail wainscoting trim along walls
  const railMat = new THREE.MeshStandardMaterial({ color: 0xd4cbb8, roughness: 0.72 });
  const frontRail = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.07, 0.05), railMat);
  frontRail.position.set(0, 1.0, -5.18);
  scene.add(frontRail);

  const backRail = frontRail.clone();
  backRail.position.set(0, 1.0, 5.18);
  scene.add(backRail);

  const leftRail = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.07, 10.4), railMat);
  leftRail.position.set(-5.78, 1.0, 0);
  scene.add(leftRail);

  const rightRail = leftRail.clone();
  rightRail.position.set(5.78, 1.0, 0);
  scene.add(rightRail);

  return {
    update: (elapsed: number) => {
      // Gentle indoor breeze on the Philippine flag
      flagMesh.rotation.y = 0.45 + Math.sin(elapsed * 1.4) * 0.08;
      flagMesh.rotation.z = Math.sin(elapsed * 1.9) * 0.025;
    },
    dispose: () => {
      flagTex.dispose();
      corkTex.dispose();
    },
  };
}
