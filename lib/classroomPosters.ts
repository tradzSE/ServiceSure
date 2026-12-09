import * as THREE from "three";

function createAdPlaceholderTexture(wide = false): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = wide ? 1024 : 512;
  canvas.height = wide ? 340 : 384;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#FFFDF9";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = "#C7D2FE";
  ctx.lineWidth = 6;
  ctx.setLineDash([14, 10]);
  ctx.strokeRect(24, 24, canvas.width - 48, canvas.height - 48);
  ctx.setLineDash([]);

  ctx.fillStyle = "#14171F";
  ctx.font = wide ? "bold 64px sans-serif" : "bold 46px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("Your Ad Here", canvas.width / 2, canvas.height / 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

interface PosterSpec {
  width: number;
  height: number;
  pos: [number, number, number];
  rotY: number;
  wide?: boolean;
}

const AD_SLOTS: PosterSpec[] = [
  { width: 4.2, height: 1.35, pos: [0, 2.55, 5.14], rotY: Math.PI, wide: true },
];

/**
 * Adds the long framed "Your Ad Here" placeholder banner to the back wall.
 */
export function addSponsorPostersToScene(scene: THREE.Scene): () => void {
  const frameMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.55,
  });
  const wideTex = createAdPlaceholderTexture(true);

  for (const spec of AD_SLOTS) {
    const group = new THREE.Group();
    group.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
    group.rotation.y = spec.rotY;

    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(spec.width + 0.1, spec.height + 0.1, 0.04),
      frameMat
    );
    group.add(frame);

    const surface = new THREE.Mesh(
      new THREE.PlaneGeometry(spec.width, spec.height),
      new THREE.MeshBasicMaterial({ map: wideTex })
    );
    surface.position.z = 0.024;
    group.add(surface);

    scene.add(group);
  }

  return () => {
    wideTex.dispose();
  };
}
