import type * as ThreeNamespace from "three";

export type ThreeModule = typeof ThreeNamespace;

export type CarPaintId = "titanium" | "rosso" | "obsidian" | "sapphire";

export interface CarPaintPreset {
  id: CarPaintId;
  label: string;
  hex: string;
  swatch: string;
  metalness: number;
  roughness: number;
  clearcoat: number;
  clearcoatRoughness: number;
}

export const CAR_PAINT_PRESETS: CarPaintPreset[] = [
  {
    id: "titanium",
    label: "Liquid Titanium",
    hex: "#8e96a3",
    swatch: "#98a0ad",
    metalness: 0.92,
    roughness: 0.24,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
  },
  {
    id: "rosso",
    label: "Rosso Corsa",
    hex: "#9c1816",
    swatch: "#b8221f",
    metalness: 0.84,
    roughness: 0.22,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
  },
  {
    id: "obsidian",
    label: "Obsidian Noir",
    hex: "#14171c",
    swatch: "#1b1f26",
    metalness: 0.9,
    roughness: 0.18,
    clearcoat: 1.0,
    clearcoatRoughness: 0.025,
  },
  {
    id: "sapphire",
    label: "Midnight Sapphire",
    hex: "#142744",
    swatch: "#1c3660",
    metalness: 0.9,
    roughness: 0.22,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
  },
];

export function getPaintPreset(id: CarPaintId): CarPaintPreset {
  return CAR_PAINT_PRESETS.find((p) => p.id === id) ?? CAR_PAINT_PRESETS[0];
}

/**
 * Recursively disposes every BufferGeometry, Material, and Texture on an Object3D tree.
 */
export function disposeObject3D(root: ThreeNamespace.Object3D): void {
  const geometries = new Set<ThreeNamespace.BufferGeometry>();
  const materials = new Set<ThreeNamespace.Material>();
  const textures = new Set<ThreeNamespace.Texture>();

  root.traverse((obj) => {
    const mesh = obj as ThreeNamespace.Mesh;
    if (mesh.geometry) {
      geometries.add(mesh.geometry);
    }
    const rawMat = mesh.material;
    if (!rawMat) return;
    const matList = Array.isArray(rawMat) ? rawMat : [rawMat];
    for (const mat of matList) {
      materials.add(mat);
      const record = mat as unknown as Record<string, unknown>;
      for (const value of Object.values(record)) {
        if (value && typeof value === "object" && "isTexture" in value) {
          textures.add(value as ThreeNamespace.Texture);
        }
      }
    }
  });

  textures.forEach((tex) => tex.dispose());
  materials.forEach((mat) => mat.dispose());
  geometries.forEach((geo) => geo.dispose());
}

/**
 * Generates a high-contrast automotive photo-studio PMREM environment
 * supporting both Nocturne dark studio and Porcelain Day gallery modes.
 */
export function createAutomotiveStudioEnv(
  THREE: ThreeModule,
  renderer: ThreeNamespace.WebGLRenderer,
  mode: "dark" | "light" = "dark"
): { envMap: ThreeNamespace.Texture; dispose: () => void } {
  const isLight = mode === "light";
  const studioScene = new THREE.Scene();
  studioScene.background = new THREE.Color(isLight ? 0xe6e2d8 : 0x050608);

  const panels: Array<{
    pos: [number, number, number];
    rot: [number, number, number];
    scale: [number, number, number];
    color: number;
    intensity: number;
  }> = isLight
    ? [
        // Bright diffused daylight overhead gallery softbox
        { pos: [0, 6.2, 0.2], rot: [Math.PI / 2, 0, 0], scale: [14, 4.2, 1], color: 0xffffff, intensity: 2.2 },
        // Secondary overhead warm-ivory fill
        { pos: [-3.0, 5.4, -3.2], rot: [Math.PI / 2.2, 0.12, 0], scale: [9.0, 2.2, 1], color: 0xfff7ec, intensity: 1.4 },
        // Soft platinum side walls for crisp paint reflections in daylight
        { pos: [7.5, 2.5, 3.8], rot: [0, -Math.PI / 2.4, 0], scale: [12, 3.4, 1], color: 0xffffff, intensity: 1.25 },
        { pos: [-7.8, 2.2, 1.5], rot: [0, Math.PI / 2.1, 0], scale: [12, 3.0, 1], color: 0xf4f6fb, intensity: 1.2 },
        // Gentle front bounce
        { pos: [0, 1.0, 8.2], rot: [0, Math.PI, 0], scale: [10, 2.0, 1], color: 0xfbf9f4, intensity: 1.0 },
        // Subtle darker contrast strip behind to keep crisp dark crevices in reflections
        { pos: [-5.5, 1.8, -6.5], rot: [0, Math.PI / 4, 0], scale: [9.0, 1.6, 1], color: 0x3b404a, intensity: 0.9 },
      ]
    : [
        // Primary elongated overhead softbox (hood, roof, and shoulder specular line)
        { pos: [0, 6.2, 0.2], rot: [Math.PI / 2, 0, 0], scale: [12, 2.0, 1], color: 0xffffff, intensity: 2.8 },
        // Secondary narrower overhead rear streak
        { pos: [-2.8, 5.4, -3.2], rot: [Math.PI / 2.2, 0.15, 0], scale: [7.5, 0.85, 1], color: 0xe6ecff, intensity: 1.9 },
        // Front-right cool platinum side fill panel (sculpts front fenders & wheel arches)
        { pos: [7.5, 2.4, 3.8], rot: [0, -Math.PI / 2.4, 0], scale: [10, 2.4, 1], color: 0xdbe6ff, intensity: 1.5 },
        // Opposite cool side strip light (sculpts flanks & glass reflection)
        { pos: [-7.8, 2.2, 1.5], rot: [0, Math.PI / 2.1, 0], scale: [11, 1.8, 1], color: 0xcbd9f8, intensity: 1.45 },
        // Subtle front low bounce strip
        { pos: [0, 0.9, 8.2], rot: [0, Math.PI, 0], scale: [10, 1.2, 1], color: 0xf4f2ee, intensity: 0.9 },
        // Subtle warm ember rear-left accent reflection on bodywork
        { pos: [-6.4, 2.2, -6.8], rot: [0, Math.PI / 4, 0], scale: [6.0, 0.9, 1], color: 0xc8452d, intensity: 0.85 },
      ];

  const planeGeo = new THREE.PlaneGeometry(1, 1);
  const createdMaterials: ThreeNamespace.MeshBasicMaterial[] = [];

  // Enclosure box matching studio polarity
  const roomGeo = new THREE.BoxGeometry(24, 14, 24);
  const roomMat = new THREE.MeshBasicMaterial({
    color: isLight ? 0xdbd6cb : 0x060709,
    side: THREE.BackSide,
  });
  studioScene.add(new THREE.Mesh(roomGeo, roomMat));

  for (const p of panels) {
    const col = new THREE.Color(p.color).multiplyScalar(p.intensity);
    const mat = new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide });
    createdMaterials.push(mat);
    const mesh = new THREE.Mesh(planeGeo, mat);
    mesh.position.set(p.pos[0], p.pos[1], p.pos[2]);
    mesh.rotation.set(p.rot[0], p.rot[1], p.rot[2]);
    mesh.scale.set(p.scale[0], p.scale[1], p.scale[2]);
    studioScene.add(mesh);
  }

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const rt = pmrem.fromScene(studioScene, 0.035);
  const envMap = rt.texture;

  // Clean up temporary studio scene immediately after baking PMREM
  planeGeo.dispose();
  roomGeo.dispose();
  roomMat.dispose();
  for (const m of createdMaterials) m.dispose();
  pmrem.dispose();

  return {
    envMap,
    dispose: () => {
      rt.dispose();
    },
  };
}

/**
 * Creates a seamless radial-faded showroom floor plane matching dark or light polarity.
 */
export function createShowroomFloor(
  THREE: ThreeModule,
  mode: "dark" | "light" = "dark"
): ThreeNamespace.Mesh {
  const isLight = mode === "light";
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.04,
      size / 2,
      size / 2,
      size * 0.48
    );
    grad.addColorStop(0, "rgba(255, 255, 255, 0.85)");
    grad.addColorStop(0.35, "rgba(255, 255, 255, 0.42)");
    grad.addColorStop(0.68, "rgba(255, 255, 255, 0.08)");
    grad.addColorStop(1, "rgba(255, 255, 255, 0.0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }

  const alphaMap = new THREE.CanvasTexture(canvas);
  const geo = new THREE.PlaneGeometry(10, 10);
  const mat = new THREE.MeshStandardMaterial({
    color: isLight ? 0xe5e0d6 : 0x090a0d,
    metalness: isLight ? 0.06 : 0.14,
    roughness: isLight ? 0.92 : 0.88,
    alphaMap,
    transparent: true,
    depthWrite: false,
    envMapIntensity: isLight ? 0.25 : 0.18,
  });

  const floor = new THREE.Mesh(geo, mat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.004;
  floor.receiveShadow = false;
  return floor;
}

/**
 * Converts a grayscale ambient-occlusion PNG into an alpha-channel black shadow texture
 * so it composites cleanly over dark showroom floors with NormalBlending.
 */
export async function createContactShadowTexture(
  THREE: ThreeModule,
  url: string
): Promise<ThreeNamespace.Texture | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const w = img.naturalWidth || img.width;
      const h = img.naturalHeight || img.height;
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(null);
        return;
      }

      ctx.drawImage(img, 0, 0, w, h);
      const imageData = ctx.getImageData(0, 0, w, h);
      const data = imageData.data;

      for (let i = 0; i < data.length; i += 4) {
        const lum = (data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114) / 255;
        const alpha = Math.max(0, Math.min(255, Math.round((1 - lum) * 238)));
        data[i] = 0;
        data[i + 1] = 0;
        data[i + 2] = 0;
        data[i + 3] = alpha;
      }

      ctx.putImageData(imageData, 0, 0);
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true;
      resolve(tex);
    };
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

export interface LoadedFerrariCar {
  carGroup: ThreeNamespace.Group;
  bodyMaterial: ThreeNamespace.MeshPhysicalMaterial;
  wheels: ThreeNamespace.Object3D[];
  setPaint: (presetId: CarPaintId) => void;
  dispose: () => void;
}

export async function loadRealisticFerrari(
  THREE: ThreeModule,
  options: {
    modelUrl?: string;
    aoUrl?: string;
    dracoPath?: string;
    paintId?: CarPaintId;
  } = {}
): Promise<LoadedFerrariCar> {
  const {
    modelUrl = "/models/ferrari.glb",
    aoUrl = "/models/ferrari_ao.png",
    dracoPath = "/draco/",
    paintId = "titanium",
  } = options;

  const [{ GLTFLoader }, { DRACOLoader }] = await Promise.all([
    import("three/examples/jsm/loaders/GLTFLoader.js"),
    import("three/examples/jsm/loaders/DRACOLoader.js"),
  ]);

  const dracoLoader = new DRACOLoader();
  dracoLoader.setDecoderPath(dracoPath);
  const gltfLoader = new GLTFLoader();
  gltfLoader.setDRACOLoader(dracoLoader);

  try {
    const [gltf, shadowTex] = await Promise.all([
      gltfLoader.loadAsync(modelUrl),
      createContactShadowTexture(THREE, aoUrl),
    ]);

    const preset = getPaintPreset(paintId);

    const bodyMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(preset.hex),
      metalness: preset.metalness,
      roughness: preset.roughness,
      clearcoat: preset.clearcoat,
      clearcoatRoughness: preset.clearcoatRoughness,
      envMapIntensity: 1.65,
    });

    const detailsMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0x9ca4b2),
      metalness: 0.9,
      roughness: 0.28,
      envMapIntensity: 0.9,
    });

    const glassMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0x0b0e14),
      metalness: 0.15,
      roughness: 0.05,
      transmission: 0.72,
      transparent: true,
      opacity: 0.88,
      ior: 1.5,
      envMapIntensity: 1.5,
    });

    const root = gltf.scene.children[0] ?? gltf.scene;

    const bodyMesh = root.getObjectByName("body") as ThreeNamespace.Mesh | undefined;
    if (bodyMesh) bodyMesh.material = bodyMaterial;

    for (const part of ["rim_fl", "rim_fr", "rim_rr", "rim_rl", "trim"]) {
      const node = root.getObjectByName(part) as ThreeNamespace.Mesh | undefined;
      if (node) node.material = detailsMaterial;
    }

    const glassMesh = root.getObjectByName("glass") as ThreeNamespace.Mesh | undefined;
    if (glassMesh) glassMesh.material = glassMaterial;

    const wheels: ThreeNamespace.Object3D[] = [];
    for (const wheelName of ["wheel_fl", "wheel_fr", "wheel_rl", "wheel_rr"]) {
      const wheel = root.getObjectByName(wheelName);
      if (wheel) wheels.push(wheel);
    }

    // Contact AO shadow plane using alpha-channel texture (zero white rectangle artifacts)
    if (shadowTex) {
      const shadowMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(0.655 * 4, 1.3 * 4),
        new THREE.MeshBasicMaterial({
          map: shadowTex,
          blending: THREE.NormalBlending,
          transparent: true,
          depthWrite: false,
          toneMapped: false,
        })
      );
      shadowMesh.rotation.x = -Math.PI / 2;
      shadowMesh.position.y = 0.01;
      shadowMesh.renderOrder = 2;
      root.add(shadowMesh);
    }

    // Center X/Z and ground Y=0 cleanly inside a dedicated pivot Group
    const carGroup = new THREE.Group();
    const box = new THREE.Box3().setFromObject(root);
    const center = box.getCenter(new THREE.Vector3());
    root.position.set(-center.x, -box.min.y, -center.z);
    carGroup.add(root);

    const setPaint = (nextId: CarPaintId) => {
      const next = getPaintPreset(nextId);
      bodyMaterial.color.set(next.hex);
      bodyMaterial.metalness = next.metalness;
      bodyMaterial.roughness = next.roughness;
      bodyMaterial.clearcoat = next.clearcoat;
      bodyMaterial.clearcoatRoughness = next.clearcoatRoughness;
      bodyMaterial.needsUpdate = true;
    };

    const dispose = () => {
      disposeObject3D(carGroup);
      bodyMaterial.dispose();
      detailsMaterial.dispose();
      glassMaterial.dispose();
      shadowTex?.dispose();
    };

    return {
      carGroup,
      bodyMaterial,
      wheels,
      setPaint,
      dispose,
    };
  } finally {
    dracoLoader.dispose();
  }
}
