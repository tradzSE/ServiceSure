import * as THREE from "three";

export interface ClassroomPBRMaterials {
  floorMat: THREE.MeshStandardMaterial;
  woodMat: THREE.MeshStandardMaterial;
  wallMat: THREE.MeshStandardMaterial;
  dispose: () => void;
}

/**
 * Loads Poly Haven CC0 1K PBR textures (Diffuse, Normal, Roughness)
 * for the classroom floor tiles, ash wood desks, and plaster walls.
 */
export function createClassroomPBRMaterials(): ClassroomPBRMaterials {
  const loader = new THREE.TextureLoader();
  const textures: THREE.Texture[] = [];

  const loadSet = (
    prefix: "floor" | "wood" | "wall",
    repeatX: number,
    repeatY: number
  ) => {
    const configure = (tex: THREE.Texture, isColor: boolean) => {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(repeatX, repeatY);
      if (isColor) {
        tex.colorSpace = THREE.SRGBColorSpace;
      }
      textures.push(tex);
      return tex;
    };

    const map = configure(loader.load(`/textures/${prefix}_diff.jpg`), true);
    const normalMap = configure(loader.load(`/textures/${prefix}_nor.jpg`), false);
    const roughnessMap = configure(
      loader.load(`/textures/${prefix}_rough.jpg`),
      false
    );

    return { map, normalMap, roughnessMap };
  };

  const floorMaps = loadSet("floor", 6, 6);
  const woodMaps = loadSet("wood", 2, 2);
  const wallMaps = loadSet("wall", 3, 1.5);

  const floorMat = new THREE.MeshStandardMaterial({
    map: floorMaps.map,
    normalMap: floorMaps.normalMap,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughnessMap: floorMaps.roughnessMap,
    roughness: 0.85,
  });

  const woodMat = new THREE.MeshStandardMaterial({
    map: woodMaps.map,
    normalMap: woodMaps.normalMap,
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughnessMap: woodMaps.roughnessMap,
    roughness: 0.72,
    color: 0xffe8cc,
  });

  const wallMat = new THREE.MeshStandardMaterial({
    map: wallMaps.map,
    normalMap: wallMaps.normalMap,
    normalScale: new THREE.Vector2(0.35, 0.35),
    roughnessMap: wallMaps.roughnessMap,
    roughness: 0.92,
    color: 0xf7f5ef,
  });

  return {
    floorMat,
    woodMat,
    wallMat,
    dispose: () => {
      for (const tex of textures) {
        tex.dispose();
      }
      floorMat.dispose();
      woodMat.dispose();
      wallMat.dispose();
    },
  };
}
