import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { ARCHIVE_DATA } from '../data/archives';
import {
  BOOK_DIMENSIONS,
  BOOKS_SPEC,
  BookSpec,
  ExperienceMode,
  ExperienceState,
  SHELF_LAYOUT,
  advanceOpeningState,
  computeClosingTimeline,
  computeFocusedBookPose,
  computeOpeningTimeline,
  createInitialExperienceState,
  getActiveBooksSpec,
  handleShelfPointerClick,
  returnToShelf as reduceReturnToShelf,
} from './bookState';
import {
  createBookCoverTextures,
  createBookSpineTextures,
  createDustSpriteTexture,
  createEndpaperTexture,
  createFernFrondTextures,
  createHeaderFriezeTextures,
  createInnerGlowingPageTexture,
  createIvyLeafTextures,
  createOakWoodTextures,
  createPagesTextures,
  createRng,
  createSparkleSpriteTexture,
  createStoneTextures,
  createWoodlandPetalTexture,
} from './textures';
import { computeFoliageFlutter, computeVineBreeze } from './breeze';

export interface SceneUiSnapshot {
  mode: ExperienceMode;
  selectedYear: string | null;
  hoveredYear: string | null;
  activeBook: BookSpec | null;
  hoveredBook: BookSpec | null;
}

export interface AlcoveSceneCallbacks {
  onUiChange: (snapshot: SceneUiSnapshot) => void;
  onGoldOverlayOpacity: (opacity: number) => void;
  onSceneReady?: () => void;
  onFallback: (message: string) => void;
  onRestored: () => void;
}

export interface AlcoveController {
  returnToShelf: () => void;
  resetView: () => void;
  setSuspended: (suspended: boolean) => void;
  dispose: () => void;
}

const DUST_COUNT = 220;
const SPARKLE_COUNT = 180;

function detectSoftwareGl(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function mountAlcoveScene(
  container: HTMLElement,
  callbacks: AlcoveSceneCallbacks
): AlcoveController {
  const isSoftwareGl = detectSoftwareGl();

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
  } catch {
    callbacks.onFallback('WebGL context could not be created on this device.');
    return {
      returnToShelf: () => {},
      resetView: () => {},
      setSuspended: () => {},
      dispose: () => {},
    };
  }

  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  const onContextLost = (e: Event) => {
    e.preventDefault();
    callbacks.onFallback('WebGL rendering context was temporarily lost.');
  };
  const onContextRestored = () => {
    callbacks.onRestored();
  };
  renderer.domElement.addEventListener('webglcontextlost', onContextLost);
  renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy() || 1);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b0c0d);
  scene.fog = new THREE.FogExp2(0x0b0c0d, 0.044);

  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.72;
  pmremGenerator.dispose();

  const BASE_CAM_POS = new THREE.Vector3(0, SHELF_LAYOUT.cameraCenterY, SHELF_LAYOUT.baseCameraZ);
  const BASE_CAM_TARGET = new THREE.Vector3(0, SHELF_LAYOUT.cameraCenterY, 0);

  const camera = new THREE.PerspectiveCamera(
    38,
    window.innerWidth / window.innerHeight,
    0.1,
    65
  );
  camera.position.copy(BASE_CAM_POS);
  camera.lookAt(BASE_CAM_TARGET);

  // -------------------------------------------------------------------------
  // Shared Materials & Textures
  // -------------------------------------------------------------------------
  const oakTex = createOakWoodTextures(maxAniso, 1, 1);
  const oakPanelTex = createOakWoodTextures(maxAniso, 2, 2);
  const headerTex = createHeaderFriezeTextures(maxAniso);
  const stoneWallTex = createStoneTextures(maxAniso, 3, 3, false);
  const stoneFloorTex = createStoneTextures(maxAniso, 6, 6, true);
  const pagesTex = createPagesTextures(maxAniso);
  const endpaperTex = createEndpaperTexture(maxAniso);
  const dustSprite = createDustSpriteTexture(maxAniso);
  const sparkleSprite = createSparkleSpriteTexture(maxAniso);

  const oakMat = new THREE.MeshStandardMaterial({
    map: oakTex.map,
    bumpMap: oakTex.bumpMap,
    bumpScale: 0.035,
    roughness: 0.66,
    metalness: 0.04,
  });

  const oakCarvedMat = new THREE.MeshStandardMaterial({
    map: oakTex.map,
    bumpMap: oakTex.bumpMap,
    bumpScale: 0.055,
    color: 0xdfd3c4,
    roughness: 0.56,
    metalness: 0.06,
  });

  const oakBackMat = new THREE.MeshStandardMaterial({
    map: oakPanelTex.map,
    bumpMap: oakPanelTex.bumpMap,
    bumpScale: 0.04,
    color: 0x9b8672,
    roughness: 0.78,
    metalness: 0.02,
  });

  const headerMat = new THREE.MeshStandardMaterial({
    map: headerTex.map,
    bumpMap: headerTex.bumpMap,
    bumpScale: 0.045,
    metalnessMap: headerTex.metalnessMap,
    metalness: 0.92,
    roughnessMap: headerTex.roughnessMap,
    roughness: 1.0,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const antiqueGoldMat = new THREE.MeshStandardMaterial({
    color: 0xd9a846,
    roughness: 0.28,
    metalness: 0.92,
  });

  const stoneMat = new THREE.MeshStandardMaterial({
    map: stoneWallTex.map,
    bumpMap: stoneWallTex.bumpMap,
    bumpScale: 0.08,
    roughness: 0.88,
    metalness: 0.03,
  });

  const floorMat = new THREE.MeshStandardMaterial({
    map: stoneFloorTex.map,
    bumpMap: stoneFloorTex.bumpMap,
    bumpScale: 0.06,
    roughness: 0.74,
    metalness: 0.05,
  });

  const pagesMat = new THREE.MeshStandardMaterial({
    map: pagesTex.map,
    bumpMap: pagesTex.bumpMap,
    bumpScale: 0.015,
    roughness: 0.88,
    metalness: 0.0,
  });

  const endpaperMat = new THREE.MeshStandardMaterial({
    map: endpaperTex,
    roughness: 0.76,
    metalness: 0.04,
  });

  // -------------------------------------------------------------------------
  // 1. Stone Abbey / Library Alcove Architecture
  // -------------------------------------------------------------------------
  const abbeyGroup = new THREE.Group();
  scene.add(abbeyGroup);

  const FLOOR_Y = -0.55;
  const floorMesh = new THREE.Mesh(new THREE.PlaneGeometry(34, 30), floorMat);
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.position.set(0, FLOOR_Y, -3);
  floorMesh.receiveShadow = true;
  abbeyGroup.add(floorMesh);

  function createStoneArch(innerR: number, outerR: number, depth: number, segments = 24) {
    const shape = new THREE.Shape();
    shape.absarc(0, 0, outerR, 0, Math.PI, false);
    shape.lineTo(-innerR, 0);
    shape.absarc(0, 0, innerR, Math.PI, 0, true);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.04,
      bevelSegments: 2,
      curveSegments: segments,
    });
    geo.center();
    return geo;
  }

  const vaultZPositions = [-1.8, -4.6, -7.6, -10.8];
  vaultZPositions.forEach((vz, idx) => {
    const archR = 4.9 + idx * 0.25;
    const archGeo = createStoneArch(archR, archR + 0.65, 0.75, 28);
    const archMesh = new THREE.Mesh(archGeo, stoneMat);
    archMesh.position.set(0, 3.8 + idx * 0.15, vz);
    archMesh.receiveShadow = true;
    abbeyGroup.add(archMesh);

    for (const side of [-1, 1]) {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(1.1, 6.2, 0.9), stoneMat);
      pier.position.set(side * (archR + 0.3), 2.1, vz);
      pier.receiveShadow = true;
      abbeyGroup.add(pier);
    }
  });

  const ceilingMat = stoneMat.clone();
  ceilingMat.side = THREE.BackSide;
  const ceilingCurve = new THREE.Mesh(
    new THREE.CylinderGeometry(7.2, 7.2, 22, 24, 1, true, 0, Math.PI),
    ceilingMat
  );
  ceilingCurve.rotation.z = Math.PI / 2;
  ceilingCurve.rotation.y = Math.PI / 2;
  ceilingCurve.position.set(0, 3.8, -5.5);
  abbeyGroup.add(ceilingCurve);

  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(28, 16), stoneMat);
  backWall.position.set(0, 4.5, -13.5);
  abbeyGroup.add(backWall);

  for (const side of [-1, 1]) {
    const colX = side * 4.95;

    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.58, 7.6, 16), stoneMat);
    shaft.position.set(colX, 3.25, 1.35);
    shaft.castShadow = true;
    shaft.receiveShadow = true;
    abbeyGroup.add(shaft);

    const plinth1 = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.55, 1.55), stoneMat);
    plinth1.position.set(colX, FLOOR_Y + 0.275, 1.35);
    plinth1.receiveShadow = true;
    abbeyGroup.add(plinth1);

    const plinth2 = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.45, 1.26), stoneMat);
    plinth2.position.set(colX, FLOOR_Y + 0.77, 1.35);
    abbeyGroup.add(plinth2);

    const cap = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.46, 1.42), stoneMat);
    cap.position.set(colX, 6.2, 1.35);
    abbeyGroup.add(cap);

    const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.8, 9.5, 11), stoneMat);
    sideWall.position.set(side * 6.55, 4.0, -2.5);
    sideWall.receiveShadow = true;
    abbeyGroup.add(sideWall);

    const sideArch = new THREE.Mesh(createStoneArch(1.45, 2.05, 0.65, 20), stoneMat);
    sideArch.rotation.y = side * (Math.PI / 2.25);
    sideArch.position.set(side * 5.75, 3.6, -0.45);
    abbeyGroup.add(sideArch);

    const midPier = new THREE.Mesh(new THREE.BoxGeometry(0.9, 7.5, 0.9), stoneMat);
    midPier.position.set(side * 4.45, 3.1, -1.65);
    abbeyGroup.add(midPier);
  }

  const rightBench = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.95, 2.6), stoneMat);
  rightBench.position.set(5.95, FLOOR_Y + 0.475, -0.45);
  abbeyGroup.add(rightBench);

  // -------------------------------------------------------------------------
  // 2. Ornate Carved Oak Bookshelf
  // -------------------------------------------------------------------------
  const bookshelf = new THREE.Group();
  scene.add(bookshelf);

  const SHELF_W = 5.6;
  const SHELF_INNER_W = 4.96;
  const CABINET_D = 1.05;
  const LOWER_TOP_Y = SHELF_LAYOUT.lowerTopY;
  const UPPER_TOP_Y = SHELF_LAYOUT.upperTopY;
  const FRIEZE_BOTTOM_Y = 4.92;
  const FRIEZE_H = 0.5;

  const backPanel = new THREE.Mesh(
    new THREE.BoxGeometry(SHELF_W - 0.16, 5.75, 0.14),
    oakBackMat
  );
  backPanel.position.set(0, 2.48, -CABINET_D * 0.46);
  backPanel.receiveShadow = true;
  bookshelf.add(backPanel);

  for (let bx = -2.0; bx <= 2.0; bx += 0.8) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.06, 4.35, 0.04), oakMat);
    rib.position.set(bx, 2.75, -CABINET_D * 0.39);
    bookshelf.add(rib);
  }

  for (const side of [-1, 1]) {
    const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.28, 5.65, CABINET_D), oakMat);
    sideWall.position.set(side * (SHELF_W / 2 - 0.14), 2.27, 0);
    sideWall.castShadow = true;
    sideWall.receiveShadow = true;
    bookshelf.add(sideWall);

    const pilX = side * (SHELF_W / 2 - 0.15);
    const pilZ = CABINET_D / 2 + 0.04;
    const pilaster = new THREE.Mesh(new THREE.BoxGeometry(0.42, 4.9, 0.16), oakCarvedMat);
    pilaster.position.set(pilX, 2.45, pilZ);
    pilaster.castShadow = true;
    pilaster.receiveShadow = true;
    bookshelf.add(pilaster);

    for (const fx of [-0.11, 0, 0.11]) {
      const flute = new THREE.Mesh(new THREE.BoxGeometry(0.045, 4.1, 0.03), oakBackMat);
      flute.position.set(pilX + fx, 2.25, pilZ + 0.082);
      bookshelf.add(flute);
    }

    const capital = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.34, 0.24), oakCarvedMat);
    capital.position.set(pilX, 4.74, pilZ + 0.02);
    bookshelf.add(capital);

    const rosette = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.14, 0.06, 12),
      oakCarvedMat
    );
    rosette.rotation.x = Math.PI / 2;
    rosette.position.set(pilX, FRIEZE_BOTTOM_Y + FRIEZE_H / 2, pilZ + 0.04);
    bookshelf.add(rosette);
  }

  const baseSkirt = new THREE.Mesh(
    new THREE.BoxGeometry(SHELF_W + 0.14, 1.05, CABINET_D + 0.18),
    oakMat
  );
  baseSkirt.position.set(0, FLOOR_Y + 0.525, 0.04);
  baseSkirt.receiveShadow = true;
  bookshelf.add(baseSkirt);

  for (const topY of [LOWER_TOP_Y, UPPER_TOP_Y]) {
    const plank = new THREE.Mesh(
      new THREE.BoxGeometry(SHELF_INNER_W + 0.25, 0.17, CABINET_D + 0.14),
      oakCarvedMat
    );
    plank.position.set(0, topY - 0.085, 0.03);
    plank.castShadow = true;
    plank.receiveShadow = true;
    bookshelf.add(plank);

    const nosing = new THREE.Mesh(
      new THREE.BoxGeometry(SHELF_INNER_W + 0.32, 0.065, 0.12),
      oakCarvedMat
    );
    nosing.position.set(0, topY - 0.035, CABINET_D / 2 + 0.08);
    bookshelf.add(nosing);
  }

  function createSpandrelBracket(side: -1 | 1) {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.lineTo(0.82, 0);
    s.quadraticCurveTo(0.52, -0.05, 0.34, -0.24);
    s.quadraticCurveTo(0.12, -0.45, 0, -0.74);
    s.closePath();

    const hole = new THREE.Path();
    hole.absarc(0.22, -0.22, 0.095, 0, Math.PI * 2, true);
    s.holes.push(hole);

    const geo = new THREE.ExtrudeGeometry(s, {
      depth: 0.1,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.015,
      bevelSegments: 2,
    });
    const mesh = new THREE.Mesh(geo, oakCarvedMat);
    mesh.scale.x = side === 1 ? -1 : 1;
    mesh.position.set(
      side * (SHELF_INNER_W / 2 - 0.04),
      FRIEZE_BOTTOM_Y,
      CABINET_D / 2 - 0.05
    );
    return mesh;
  }
  bookshelf.add(createSpandrelBracket(-1));
  bookshelf.add(createSpandrelBracket(1));

  const friezeBeam = new THREE.Mesh(
    new THREE.BoxGeometry(SHELF_W + 0.12, FRIEZE_H, CABINET_D + 0.14),
    oakMat
  );
  friezeBeam.position.set(0, FRIEZE_BOTTOM_Y + FRIEZE_H / 2, 0.02);
  friezeBeam.castShadow = true;
  bookshelf.add(friezeBeam);

  const headerSign = new THREE.Mesh(
    new THREE.PlaneGeometry(SHELF_W - 0.65, FRIEZE_H - 0.04),
    headerMat
  );
  headerSign.position.set(0, FRIEZE_BOTTOM_Y + FRIEZE_H / 2, CABINET_D / 2 + 0.095);
  bookshelf.add(headerSign);

  const cornice1 = new THREE.Mesh(
    new THREE.BoxGeometry(SHELF_W + 0.36, 0.12, CABINET_D + 0.28),
    oakCarvedMat
  );
  cornice1.position.set(0, FRIEZE_BOTTOM_Y + FRIEZE_H + 0.06, 0.04);
  cornice1.castShadow = true;
  bookshelf.add(cornice1);

  const cornice2 = new THREE.Mesh(
    new THREE.BoxGeometry(SHELF_W + 0.68, 0.13, CABINET_D + 0.42),
    oakCarvedMat
  );
  cornice2.position.set(0, FRIEZE_BOTTOM_Y + FRIEZE_H + 0.18, 0.06);
  cornice2.castShadow = true;
  bookshelf.add(cornice2);

  const pedimentGroup = new THREE.Group();
  const PED_BASE_Y = FRIEZE_BOTTOM_Y + FRIEZE_H + 0.24;
  pedimentGroup.position.set(0, PED_BASE_Y, CABINET_D / 2 + 0.02);
  bookshelf.add(pedimentGroup);

  const pedShape = new THREE.Shape();
  pedShape.moveTo(-2.55, 0);
  pedShape.bezierCurveTo(-1.85, 0.08, -1.25, 0.46, -0.58, 0.48);
  pedShape.bezierCurveTo(-0.35, 0.5, -0.22, 0.72, 0, 0.76);
  pedShape.bezierCurveTo(0.22, 0.72, 0.35, 0.5, 0.58, 0.48);
  pedShape.bezierCurveTo(1.25, 0.46, 1.85, 0.08, 2.55, 0);
  pedShape.closePath();

  const pedGeo = new THREE.ExtrudeGeometry(pedShape, {
    depth: 0.18,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.025,
    bevelSegments: 3,
  });
  pedGeo.translate(0, 0, -0.09);
  const pedMesh = new THREE.Mesh(pedGeo, oakCarvedMat);
  pedMesh.castShadow = true;
  pedimentGroup.add(pedMesh);

  for (let i = -3; i <= 3; i++) {
    const angle = i * 0.26;
    const lobe = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.055, 0.28 - Math.abs(i) * 0.03, 6, 10),
      oakCarvedMat
    );
    lobe.position.set(Math.sin(angle) * 0.2, 0.24 + Math.cos(angle) * 0.16, 0.09);
    lobe.rotation.z = -angle;
    pedimentGroup.add(lobe);
  }

  const centerGem = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), oakCarvedMat);
  centerGem.scale.set(1.1, 1.35, 0.65);
  centerGem.position.set(0, 0.18, 0.11);
  pedimentGroup.add(centerGem);

  for (const side of [-1, 1]) {
    const scrollPts = [
      new THREE.Vector3(side * 0.38, 0.28, 0.09),
      new THREE.Vector3(side * 0.85, 0.42, 0.1),
      new THREE.Vector3(side * 1.48, 0.22, 0.09),
      new THREE.Vector3(side * 2.15, 0.08, 0.08),
    ];
    const curve = new THREE.CatmullRomCurve3(scrollPts);
    const scrollTube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 20, 0.055, 10, false),
      oakCarvedMat
    );
    pedimentGroup.add(scrollTube);

    for (const [vx, vy, vr] of [
      [0.52, 0.22, 0.1],
      [1.15, 0.26, 0.09],
      [1.82, 0.13, 0.075],
    ]) {
      const boss = new THREE.Mesh(
        new THREE.CylinderGeometry(vr, vr, 0.09, 14),
        oakCarvedMat
      );
      boss.rotation.x = Math.PI / 2;
      boss.position.set(side * vx, vy, 0.1);
      pedimentGroup.add(boss);
    }
  }

  // -------------------------------------------------------------------------
  // 3. Five Interactive 3D Books (2022–2026) with Front-Cover Year Embossing & Hinge
  // -------------------------------------------------------------------------
  interface InteractiveBook {
    spec: BookSpec;
    root: THREE.Group;
    frontCoverPivot: THREE.Group;
    leafPivot1: THREE.Group;
    leafPivot2: THREE.Group;
    glowingPageMat: THREE.MeshStandardMaterial;
    proxy: THREE.Mesh;
    baseZ: number;
    baseRotY: number;
    hoverAmt: number;
    focusAmt: number;
    materials: THREE.MeshStandardMaterial[];
    rimGlowMat: THREE.ShaderMaterial;
  }

  const interactiveBooks: InteractiveBook[] = [];
  const raycastProxies: THREE.Mesh[] = [];

  const BOOK_W = BOOK_DIMENSIONS.width;
  const BOOK_H = BOOK_DIMENSIONS.height;
  const BOOK_T = BOOK_DIMENSIONS.thickness;
  const BASE_ROT_Y = BOOK_DIMENSIONS.baseRotY;
  const boardThick = BOOK_DIMENSIONS.boardThickness;

  function createInteractiveBook(spec: BookSpec, idx: number): InteractiveBook {
    const root = new THREE.Group();
    root.position.set(spec.x, spec.shelfY, BOOK_DIMENSIONS.baseZ);
    root.rotation.y = BASE_ROT_Y;

    const frontCoverTex = createBookCoverTextures(
      maxAniso,
      spec.color,
      3000 + idx * 173,
      spec.year
    );
    const backCoverTex = createBookCoverTextures(maxAniso, spec.color, 3500 + idx * 173);
    const spineTex = createBookSpineTextures(maxAniso, spec.year, spec.color, 4000 + idx * 211);
    const innerPageTex = createInnerGlowingPageTexture(maxAniso, spec.year, spec.title);

    const frontCoverMat = new THREE.MeshStandardMaterial({
      map: frontCoverTex.map,
      bumpMap: frontCoverTex.bumpMap,
      bumpScale: 0.032,
      metalnessMap: frontCoverTex.metalnessMap,
      metalness: 0.78,
      roughnessMap: frontCoverTex.roughnessMap,
      roughness: 1.0,
      emissive: new THREE.Color(0xffb84d),
      emissiveIntensity: 0.0,
    });

    const backCoverMat = new THREE.MeshStandardMaterial({
      map: backCoverTex.map,
      bumpMap: backCoverTex.bumpMap,
      bumpScale: 0.025,
      metalnessMap: backCoverTex.metalnessMap,
      metalness: 0.78,
      roughnessMap: backCoverTex.roughnessMap,
      roughness: 1.0,
      emissive: new THREE.Color(0xffb84d),
      emissiveIntensity: 0.0,
    });

    const spineMat = new THREE.MeshStandardMaterial({
      map: spineTex.map,
      bumpMap: spineTex.bumpMap,
      bumpScale: 0.028,
      metalnessMap: spineTex.metalnessMap,
      metalness: 0.78,
      roughnessMap: spineTex.roughnessMap,
      roughness: 1.0,
      emissive: new THREE.Color(0xffb84d),
      emissiveIntensity: 0.0,
    });

    const plainLeatherMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(spec.color),
      roughness: 0.65,
      metalness: 0.05,
      emissive: new THREE.Color(0xffb84d),
      emissiveIntensity: 0.0,
    });

    const pageH = BOOK_H - 0.075;
    const pageW = BOOK_W - 0.055;
    const pageT = BOOK_T - boardThick * 2;

    // 1. Cream Page Block
    const pages = new THREE.Mesh(new THREE.BoxGeometry(pageW, pageH, pageT), pagesMat);
    pages.position.set(0.005, BOOK_H / 2, 0);
    pages.castShadow = true;
    pages.receiveShadow = true;
    root.add(pages);

    // 1b. Glowing Inner Title Page (+Z face of page block, visible when cover hinges open)
    const glowingPageMat = new THREE.MeshStandardMaterial({
      map: innerPageTex,
      emissiveMap: innerPageTex,
      emissive: new THREE.Color(0xffcc68),
      emissiveIntensity: 0.0,
      roughness: 0.72,
      metalness: 0.02,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const glowingPageMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(pageW - 0.01, pageH - 0.01),
      glowingPageMat
    );
    glowingPageMesh.position.set(0.005, BOOK_H / 2, pageT / 2 + 0.002);
    root.add(glowingPageMesh);

    // 1c. Two Fanning Inner Parchment Leaves hinged along left spine edge
    const leafMat = new THREE.MeshStandardMaterial({
      color: 0xfff3d1,
      emissive: new THREE.Color(0xffcb62),
      emissiveIntensity: 0.15,
      roughness: 0.78,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.92,
    });

    const createLeafPivot = (zOffset: number) => {
      const lp = new THREE.Group();
      lp.position.set(-BOOK_W / 2 + 0.03, BOOK_H / 2, zOffset);
      const leafMesh = new THREE.Mesh(new THREE.PlaneGeometry(pageW - 0.02, pageH - 0.02), leafMat);
      leafMesh.position.set((pageW - 0.02) / 2, 0, 0);
      lp.add(leafMesh);
      lp.visible = false;
      root.add(lp);
      return lp;
    };
    const leafPivot1 = createLeafPivot(pageT / 2 + 0.003);
    const leafPivot2 = createLeafPivot(pageT / 2 + 0.005);

    // 2. Hinged Front Cover Pivot (at left spine edge: x = -BOOK_W / 2)
    const frontCoverPivot = new THREE.Group();
    frontCoverPivot.position.set(-BOOK_W / 2, BOOK_H / 2, BOOK_T / 2 - boardThick / 2);
    root.add(frontCoverPivot);

    const frontCoverMaterials = [
      plainLeatherMat,
      plainLeatherMat,
      plainLeatherMat,
      plainLeatherMat,
      frontCoverMat, // +Z face (ornate gold corner filigree + centered gold year)
      endpaperMat,   // -Z face (marbled antique endpaper when hinged open)
    ];
    const frontBoard = new THREE.Mesh(
      new THREE.BoxGeometry(BOOK_W, BOOK_H, boardThick),
      frontCoverMaterials
    );
    frontBoard.position.set(BOOK_W / 2, 0, 0);
    frontBoard.castShadow = true;
    frontBoard.receiveShadow = true;
    frontCoverPivot.add(frontBoard);

    // 3. Back Cover Board (-Z)
    const backCoverMaterials = [
      plainLeatherMat,
      plainLeatherMat,
      plainLeatherMat,
      plainLeatherMat,
      plainLeatherMat,
      backCoverMat,
    ];
    const backBoard = new THREE.Mesh(
      new THREE.BoxGeometry(BOOK_W, BOOK_H, boardThick),
      backCoverMaterials
    );
    backBoard.position.set(0, BOOK_H / 2, -BOOK_T / 2 + boardThick / 2);
    backBoard.castShadow = true;
    backBoard.receiveShadow = true;
    root.add(backBoard);

    // 4. Curved Leather Spine (-X side)
    const spineRadius = BOOK_T / 2;
    const spineGeo = new THREE.CylinderGeometry(
      spineRadius,
      spineRadius,
      BOOK_H,
      24,
      1,
      false,
      Math.PI,
      Math.PI
    );
    const spineMesh = new THREE.Mesh(spineGeo, spineMat);
    spineMesh.position.set(-BOOK_W / 2, BOOK_H / 2, 0);
    spineMesh.castShadow = true;
    spineMesh.receiveShadow = true;
    root.add(spineMesh);

    // 5. Five Raised Horizontal Spine Bands (Hubs) + Gold Trim
    const bandYFractions = [0.06, 0.24, 0.72, 0.85, 0.94];
    bandYFractions.forEach((frac) => {
      const bandGeo = new THREE.CylinderGeometry(
        spineRadius + 0.013,
        spineRadius + 0.013,
        0.038,
        24,
        1,
        false,
        Math.PI,
        Math.PI
      );
      const band = new THREE.Mesh(bandGeo, plainLeatherMat);
      band.position.set(-BOOK_W / 2, BOOK_H * frac, 0);
      root.add(band);

      const goldBandGeo = new THREE.CylinderGeometry(
        spineRadius + 0.016,
        spineRadius + 0.016,
        0.012,
        24,
        1,
        false,
        Math.PI,
        Math.PI
      );
      const goldBand = new THREE.Mesh(goldBandGeo, antiqueGoldMat);
      goldBand.position.set(-BOOK_W / 2, BOOK_H * frac, 0);
      root.add(goldBand);
    });

    // 6. Woven Headband & Tailband inside spine
    for (const hy of [0.04, BOOK_H - 0.04]) {
      const headband = new THREE.Mesh(
        new THREE.CylinderGeometry(0.028, 0.028, pageT * 0.86, 10),
        antiqueGoldMat
      );
      headband.rotation.x = Math.PI / 2;
      headband.position.set(-BOOK_W / 2 + 0.03, hy, 0);
      root.add(headband);
    }

    // 7. Warm Rim Glow Shell for hover highlight
    const rimGlowMat = new THREE.ShaderMaterial({
      uniforms: {
        glowColor: { value: new THREE.Color(0xffcc6e) },
        intensity: { value: 0.0 },
      },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vViewPos;
        void main() {
          vUv = uv;
          vNormal = normalize(normalMatrix * normal);
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vViewPos = -mv.xyz;
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform vec3 glowColor;
        uniform float intensity;
        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vViewPos;
        void main() {
          vec3 n = normalize(vNormal);
          vec3 v = normalize(vViewPos);
          float fresnel = pow(1.0 - max(0.0, dot(n, v)), 1.6);
          float border = smoothstep(0.34, 0.5, max(abs(vUv.x - 0.5), abs(vUv.y - 0.5)));
          float alpha = max(fresnel * 0.55, border * 0.85) * intensity;
          gl_FragColor = vec4(glowColor, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.FrontSide,
    });

    const glowBox = new THREE.Mesh(
      new THREE.BoxGeometry(BOOK_W + 0.24, BOOK_H + 0.06, BOOK_T + 0.06),
      rimGlowMat
    );
    glowBox.position.set(-0.08, BOOK_H / 2, 0);
    root.add(glowBox);

    // 8. Invisible Proxy Hitbox on Layer 1
    const proxy = new THREE.Mesh(
      new THREE.BoxGeometry(BOOK_W + 0.28, BOOK_H + 0.06, BOOK_T + 0.14),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    proxy.position.set(-0.08, BOOK_H / 2, 0);
    proxy.layers.set(1);
    root.add(proxy);

    const entry: InteractiveBook = {
      spec,
      root,
      frontCoverPivot,
      leafPivot1,
      leafPivot2,
      glowingPageMat,
      proxy,
      baseZ: BOOK_DIMENSIONS.baseZ,
      baseRotY: BASE_ROT_Y,
      hoverAmt: 0,
      focusAmt: 0,
      materials: [frontCoverMat, backCoverMat, spineMat, plainLeatherMat],
      rimGlowMat,
    };
    proxy.userData.bookEntry = entry;

    scene.add(root);
    interactiveBooks.push(entry);
    raycastProxies.push(proxy);
    return entry;
  }

  const activeBooksSpec = getActiveBooksSpec(ARCHIVE_DATA);
  activeBooksSpec.forEach((spec, idx) => createInteractiveBook(spec, idx));

  // -------------------------------------------------------------------------
  // 4. Realistic 3D Botanical Foliage: Veined Ivy, Serrated Ferns & Flowers
  // -------------------------------------------------------------------------
  const foliageGroup = new THREE.Group();
  scene.add(foliageGroup);

  const ivyTex = createIvyLeafTextures(maxAniso);
  const fernTex = createFernFrondTextures(maxAniso);
  const petalTex = createWoodlandPetalTexture(maxAniso);

  const vineStemMat = new THREE.MeshStandardMaterial({
    color: 0x223217,
    roughness: 0.86,
    metalness: 0.0,
  });

  const ivyLeafMat = new THREE.MeshStandardMaterial({
    map: ivyTex.map,
    bumpMap: ivyTex.bumpMap,
    bumpScale: 0.015,
    roughnessMap: ivyTex.roughnessMap,
    roughness: 0.95,
    metalness: 0.03,
    alphaTest: 0.5,
    side: THREE.DoubleSide,
  });

  const fernFrondMat = new THREE.MeshStandardMaterial({
    map: fernTex.map,
    bumpMap: fernTex.bumpMap,
    bumpScale: 0.018,
    roughnessMap: fernTex.roughnessMap,
    roughness: 0.95,
    metalness: 0.02,
    alphaTest: 0.5,
    side: THREE.DoubleSide,
  });

  const flowerPetalsMat = new THREE.MeshStandardMaterial({
    map: petalTex,
    roughness: 0.46,
    metalness: 0.02,
    emissive: new THREE.Color(0x282114),
    emissiveIntensity: 0.14,
    alphaTest: 0.5,
    side: THREE.DoubleSide,
  });

  const flowerCenterMat = new THREE.MeshStandardMaterial({
    color: 0xf4c438,
    emissive: new THREE.Color(0x4a3006),
    emissiveIntensity: 0.18,
    roughness: 0.38,
    metalness: 0.1,
  });

  const flowerBudMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.48,
    metalness: 0.02,
    emissive: new THREE.Color(0x1f1b10),
    emissiveIntensity: 0.08,
  });

  function createCurvedIvyLeafGeometry(): THREE.BufferGeometry {
    const geo = new THREE.PlaneGeometry(0.175, 0.195, 4, 5);
    geo.translate(0, 0.0975, 0);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const nx = x / 0.0875; // -1..1
      const ny = y / 0.195; // 0..1
      // Subtle V-fold along midrib + natural outward arch & tip droop
      const midribFold = Math.abs(nx) * 0.015 * (1 - ny * 0.35);
      const arch = Math.sin(ny * Math.PI) * 0.014 - Math.pow(ny, 1.85) * 0.034;
      pos.setZ(i, midribFold + arch);
      pos.setY(i, y - Math.pow(ny, 2.2) * 0.014);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    return geo;
  }

  function createCurvedFernFrondGeometry(): THREE.BufferGeometry {
    const geo = new THREE.PlaneGeometry(0.24, 0.44, 4, 10);
    geo.translate(0, 0.22, 0);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const nx = x / 0.12;
      const ny = y / 0.44;
      // Graceful arching outward curve + gentle midrib cupping
      const vCup = Math.abs(nx) * 0.018 * (1 - ny * 0.45);
      const archZ = Math.sin(ny * Math.PI * 0.65) * 0.055 + Math.pow(ny, 1.9) * 0.135;
      pos.setZ(i, vCup + archZ);
      pos.setY(i, y - Math.pow(ny, 2.25) * 0.082);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    return geo;
  }

  function createWoodlandFlowerPetalsGeometry(): THREE.BufferGeometry {
    const petalParts: THREE.BufferGeometry[] = [];
    const petalCount = 5;
    for (let p = 0; p < petalCount; p++) {
      const petal = new THREE.PlaneGeometry(0.044, 0.058, 3, 4);
      petal.translate(0, 0.029, 0);
      const pos = petal.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const y = pos.getY(i);
        const nx = x / 0.022;
        const ny = y / 0.058;
        // Cup across petal width and curve gracefully forward like a shallow chalice
        const cup = nx * nx * 0.0055;
        const bloomTilt = ny * 0.024 + Math.sin(ny * Math.PI * 0.85) * 0.008;
        pos.setZ(i, cup + bloomTilt);
      }
      pos.needsUpdate = true;
      // Slight radial Z stagger so petals overlap naturally without coplanar fighting
      petal.translate(0, 0.005, (p % 2 === 0 ? 0.0014 : -0.001) + p * 0.00025);
      petal.rotateZ((p / petalCount) * Math.PI * 2);
      petal.computeVertexNormals();
      petalParts.push(petal);
    }
    const merged = mergeGeometries(petalParts, false);
    petalParts.forEach((g) => g.dispose());
    return merged;
  }

  function createWoodlandFlowerCenterGeometry(): THREE.BufferGeometry {
    const centerParts: THREE.BufferGeometry[] = [];
    const dome = new THREE.SphereGeometry(0.013, 10, 8);
    dome.scale(1, 1, 0.68);
    dome.translate(0, 0, 0.008);
    centerParts.push(dome);

    const antherCount = 6;
    for (let a = 0; a < antherCount; a++) {
      const ang = (a / antherCount) * Math.PI * 2;
      const knob = new THREE.SphereGeometry(0.0042, 6, 5);
      knob.translate(Math.cos(ang) * 0.0135, Math.sin(ang) * 0.0135, 0.013);
      centerParts.push(knob);
    }
    const merged = mergeGeometries(centerParts, false);
    centerParts.forEach((g) => g.dispose());
    return merged;
  }

  function createFlowerBudGeometry(): THREE.BufferGeometry {
    const profile = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.0065, 0.007),
      new THREE.Vector2(0.0155, 0.022),
      new THREE.Vector2(0.0145, 0.038),
      new THREE.Vector2(0.0075, 0.052),
      new THREE.Vector2(0.0, 0.062),
    ];
    const geo = new THREE.LatheGeometry(profile, 9);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);
    const baseColor = new THREE.Color(0x46682c); // sage green calyx base
    const midColor = new THREE.Color(0xeae0c2); // warm cream mid
    const tipColor = new THREE.Color(0xfffdf4); // ivory petal tip
    const tmp = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      const t = THREE.MathUtils.clamp(y / 0.062, 0, 1);
      if (t < 0.36) {
        tmp.lerpColors(baseColor, midColor, t / 0.36);
      } else {
        tmp.lerpColors(midColor, tipColor, (t - 0.36) / 0.64);
      }
      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.rotateX(Math.PI * 0.34);
    return geo;
  }

  const ivyLeafGeo = createCurvedIvyLeafGeometry();
  const fernFrondGeo = createCurvedFernFrondGeometry();
  const flowerPetalsGeo = createWoodlandFlowerPetalsGeometry();
  const flowerCenterGeo = createWoodlandFlowerCenterGeometry();
  const flowerBudGeo = createFlowerBudGeometry();

  // Trailing ivy vines draping along & down the oak bookshelf corners and edges
  const shelfVinePaths: THREE.Vector3[][] = [
    [
      new THREE.Vector3(-2.35, UPPER_TOP_Y + 0.48, 0.5),
      new THREE.Vector3(-2.24, UPPER_TOP_Y + 0.08, 0.68),
      new THREE.Vector3(-2.16, UPPER_TOP_Y - 0.35, 0.72),
      new THREE.Vector3(-2.22, UPPER_TOP_Y - 0.85, 0.69),
      new THREE.Vector3(-2.13, UPPER_TOP_Y - 1.32, 0.64),
    ],
    [
      new THREE.Vector3(0.68, UPPER_TOP_Y + 0.05, 0.66),
      new THREE.Vector3(1.16, UPPER_TOP_Y + 0.02, 0.7),
      new THREE.Vector3(1.76, UPPER_TOP_Y + 0.04, 0.69),
      new THREE.Vector3(2.26, UPPER_TOP_Y - 0.12, 0.72),
      new THREE.Vector3(2.36, UPPER_TOP_Y - 0.74, 0.71),
      new THREE.Vector3(2.24, UPPER_TOP_Y - 1.35, 0.66),
    ],
    [
      new THREE.Vector3(-0.76, UPPER_TOP_Y + 0.02, 0.69),
      new THREE.Vector3(-1.35, UPPER_TOP_Y - 0.04, 0.72),
      new THREE.Vector3(-1.88, UPPER_TOP_Y - 0.28, 0.72),
    ],
    [
      new THREE.Vector3(-2.44, LOWER_TOP_Y + 0.64, 0.52),
      new THREE.Vector3(-2.32, LOWER_TOP_Y + 0.06, 0.69),
      new THREE.Vector3(-2.15, LOWER_TOP_Y - 0.36, 0.72),
      new THREE.Vector3(-1.96, LOWER_TOP_Y - 0.86, 0.66),
    ],
    [
      new THREE.Vector3(0.96, LOWER_TOP_Y + 0.04, 0.69),
      new THREE.Vector3(1.66, LOWER_TOP_Y + 0.02, 0.71),
      new THREE.Vector3(2.35, LOWER_TOP_Y + 0.35, 0.58),
      new THREE.Vector3(2.58, LOWER_TOP_Y + 0.86, 0.48),
    ],
    [
      new THREE.Vector3(1.96, LOWER_TOP_Y - 0.04, 0.71),
      new THREE.Vector3(2.06, LOWER_TOP_Y - 0.54, 0.7),
      new THREE.Vector3(1.92, LOWER_TOP_Y - 1.02, 0.66),
    ],
  ];

  interface AnimatedVineTube {
    geometry: THREE.BufferGeometry;
    basePositions: Float32Array;
    tubularSegments: number;
    ringSize: number;
    phase: number;
    clinging: boolean;
  }

  interface AnimatedFoliageMeta {
    basePos: THREE.Vector3;
    baseQuat: THREE.Quaternion;
    baseScale: THREE.Vector3;
    u: number;
    vinePhase: number;
    clinging: boolean;
    leafPhase: number;
    flutterScale: number;
  }

  const animatedVineTubes: AnimatedVineTube[] = [];
  const ivyTransforms: THREE.Matrix4[] = [];
  const ivyMeta: AnimatedFoliageMeta[] = [];
  const ivyColors: THREE.Color[] = [];
  const fernTransforms: THREE.Matrix4[] = [];
  const fernMeta: AnimatedFoliageMeta[] = [];
  const fernColors: THREE.Color[] = [];
  const flowerTransforms: THREE.Matrix4[] = [];
  const flowerMeta: AnimatedFoliageMeta[] = [];
  const flowerColors: THREE.Color[] = [];
  const budTransforms: THREE.Matrix4[] = [];
  const budMeta: AnimatedFoliageMeta[] = [];
  const foliageRng = createRng(9912);
  const dummyObj = new THREE.Object3D();

  const captureFoliageMeta = (
    u: number,
    vinePhase: number,
    clinging: boolean,
    flutterScale: number
  ): AnimatedFoliageMeta => ({
    basePos: dummyObj.position.clone(),
    baseQuat: dummyObj.quaternion.clone(),
    baseScale: dummyObj.scale.clone(),
    u,
    vinePhase,
    clinging,
    leafPhase: foliageRng() * Math.PI * 2,
    flutterScale,
  });

  const pushDeepIvyColor = () => {
    ivyColors.push(
      new THREE.Color().setHSL(
        0.29 + (foliageRng() - 0.5) * 0.055,
        0.32 + foliageRng() * 0.24,
        0.64 + foliageRng() * 0.28
      )
    );
  };

  const pushFlowerCluster = (
    cx: number,
    cy: number,
    cz: number,
    yawCenter: number,
    blossomCount: number,
    includeBud: boolean,
    u: number,
    vinePhase: number,
    clinging: boolean
  ) => {
    for (let k = 0; k < blossomCount; k++) {
      const ang = (k / Math.max(1, blossomCount)) * Math.PI * 2 + foliageRng() * 0.9;
      const spread = k === 0 ? 0.008 : 0.026 + foliageRng() * 0.024;
      dummyObj.position.set(
        cx + Math.cos(ang) * spread,
        cy + Math.sin(ang) * spread * 0.8,
        cz + 0.018 + foliageRng() * 0.022
      );
      dummyObj.rotation.set(
        -0.38 + (foliageRng() - 0.5) * 0.36, // tilted upward toward overhead spotlight
        yawCenter + (foliageRng() - 0.5) * 0.52,
        foliageRng() * Math.PI * 2
      );
      const fsc = 0.84 + foliageRng() * 0.44;
      dummyObj.scale.set(fsc, fsc, fsc);
      dummyObj.updateMatrix();
      flowerTransforms.push(dummyObj.matrix.clone());
      flowerMeta.push(captureFoliageMeta(u, vinePhase, clinging, 1.05));
      flowerColors.push(
        new THREE.Color().setHSL(
          0.11 + (foliageRng() - 0.5) * 0.02,
          0.2 + foliageRng() * 0.22,
          0.91 + foliageRng() * 0.08
        )
      );
    }

    if (includeBud) {
      const bAng = foliageRng() * Math.PI * 2;
      dummyObj.position.set(
        cx + Math.cos(bAng) * 0.036,
        cy + Math.sin(bAng) * 0.034,
        cz + 0.014
      );
      dummyObj.rotation.set(
        (foliageRng() - 0.5) * 0.5,
        yawCenter + (foliageRng() - 0.5) * 0.65,
        (foliageRng() - 0.5) * 0.8
      );
      const bsc = 0.82 + foliageRng() * 0.42;
      dummyObj.scale.set(bsc, bsc, bsc);
      dummyObj.updateMatrix();
      budTransforms.push(dummyObj.matrix.clone());
      budMeta.push(captureFoliageMeta(u, vinePhase, clinging, 0.9));
    }
  };

  // Populate trailing oak shelf vines
  shelfVinePaths.forEach((pts, vineIdx) => {
    const vinePhase = vineIdx * 1.15 + 0.4;
    const curve = new THREE.CatmullRomCurve3(pts);
    const tubularSegments = 26;
    const radialSegments = 6;
    const tubeGeo = new THREE.TubeGeometry(curve, tubularSegments, 0.011, radialSegments, false);
    const tube = new THREE.Mesh(tubeGeo, vineStemMat);
    tube.castShadow = true;
    tube.receiveShadow = true;
    foliageGroup.add(tube);

    const posArr = (tubeGeo.attributes.position as THREE.BufferAttribute).array as Float32Array;
    animatedVineTubes.push({
      geometry: tubeGeo,
      basePositions: new Float32Array(posArr),
      tubularSegments,
      ringSize: radialSegments + 1,
      phase: vinePhase,
      clinging: false,
    });

    const count = Math.floor(curve.getLength() * 17);
    for (let i = 0; i <= count; i++) {
      const t = i / Math.max(1, count);
      const p = curve.getPointAt(t);
      const tan = curve.getTangentAt(t);

      for (let side = -1; side <= 1; side += 2) {
        if (foliageRng() < 0.24) continue;
        dummyObj.position.set(
          p.x + (foliageRng() - 0.5) * 0.055,
          p.y + (foliageRng() - 0.5) * 0.045,
          p.z + 0.016 + foliageRng() * 0.032
        );
        dummyObj.rotation.set(
          (foliageRng() - 0.5) * 0.65 + 0.36,
          (foliageRng() - 0.5) * 0.85,
          Math.atan2(tan.y, tan.x) + side * (0.68 + foliageRng() * 0.65)
        );
        const sc = (0.76 + foliageRng() * 0.58) * (1 - t * 0.16);
        dummyObj.scale.set(sc, sc, sc);
        dummyObj.updateMatrix();
        ivyTransforms.push(dummyObj.matrix.clone());
        ivyMeta.push(captureFoliageMeta(t, vinePhase, false, 1.0));
        pushDeepIvyColor();
      }

      if (foliageRng() < 0.24) {
        const clusterCount = foliageRng() < 0.48 ? 3 : 2;
        pushFlowerCluster(
          p.x + (foliageRng() - 0.5) * 0.05,
          p.y + (foliageRng() - 0.5) * 0.045,
          p.z + 0.038,
          (foliageRng() - 0.5) * 0.45,
          clusterCount,
          foliageRng() < 0.62,
          t,
          vinePhase,
          false
        );
      } else if (foliageRng() < 0.14) {
        dummyObj.position.set(
          p.x + (foliageRng() - 0.5) * 0.05,
          p.y + (foliageRng() - 0.5) * 0.05,
          p.z + 0.032
        );
        dummyObj.rotation.set(
          (foliageRng() - 0.5) * 0.45,
          (foliageRng() - 0.5) * 0.6,
          (foliageRng() - 0.5) * 0.7
        );
        const bsc = 0.85 + foliageRng() * 0.38;
        dummyObj.scale.set(bsc, bsc, bsc);
        dummyObj.updateMatrix();
        budTransforms.push(dummyObj.matrix.clone());
        budMeta.push(captureFoliageMeta(t, vinePhase, false, 0.9));
      }
    }
  });

  // Thin climbing ivy stems clinging tightly to the stone pillars (x = ±4.95, z = 1.35)
  const buildPillarClimbingVine = (
    colSide: -1 | 1,
    yStart: number,
    yEnd: number,
    angleStart: number,
    angleSweep: number,
    vinePhase: number
  ) => {
    const colX = colSide * 4.95;
    const colZ = 1.35;
    const steps = 10;
    const pts: THREE.Vector3[] = [];
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const y = THREE.MathUtils.lerp(yStart, yEnd, t);
      // Match tapered CylinderGeometry(0.54, 0.58, 7.6) centered at y = 3.25
      const fracY = THREE.MathUtils.clamp((y - (3.25 - 3.8)) / 7.6, 0, 1);
      const radiusAtY = THREE.MathUtils.lerp(0.58, 0.54, fracY) + 0.012;
      const ang = angleStart + angleSweep * t + Math.sin(t * Math.PI * 3.5) * 0.12;
      pts.push(
        new THREE.Vector3(
          colX + Math.cos(ang) * radiusAtY,
          y,
          colZ + Math.sin(ang) * radiusAtY
        )
      );
    }

    const curve = new THREE.CatmullRomCurve3(pts);
    const tubularSegments = 32;
    const radialSegments = 6;
    const tubeGeo = new THREE.TubeGeometry(curve, tubularSegments, 0.010, radialSegments, false);
    const tube = new THREE.Mesh(tubeGeo, vineStemMat);
    tube.castShadow = true;
    tube.receiveShadow = true;
    foliageGroup.add(tube);

    const posArr = (tubeGeo.attributes.position as THREE.BufferAttribute).array as Float32Array;
    animatedVineTubes.push({
      geometry: tubeGeo,
      basePositions: new Float32Array(posArr),
      tubularSegments,
      ringSize: radialSegments + 1,
      phase: vinePhase,
      clinging: true,
    });

    const leafCount = Math.floor(curve.getLength() * 14);
    for (let i = 0; i <= leafCount; i++) {
      const t = i / Math.max(1, leafCount);
      const p = curve.getPointAt(t);
      const radialX = p.x - colX;
      const radialZ = p.z - colZ;
      const len = Math.hypot(radialX, radialZ) || 1;
      const nx = radialX / len;
      const nz = radialZ / len;
      const surfaceYaw = Math.atan2(nx, nz);

      for (let side = -1; side <= 1; side += 2) {
        if (foliageRng() < 0.25) continue;
        dummyObj.position.set(
          p.x + nx * (0.012 + foliageRng() * 0.014),
          p.y + (foliageRng() - 0.5) * 0.04,
          p.z + nz * (0.012 + foliageRng() * 0.014)
        );
        dummyObj.rotation.set(
          0.24 + foliageRng() * 0.35,
          surfaceYaw + (foliageRng() - 0.5) * 0.38,
          side * (0.55 + foliageRng() * 0.5)
        );
        const sc = 0.72 + foliageRng() * 0.46;
        dummyObj.scale.set(sc, sc, sc);
        dummyObj.updateMatrix();
        ivyTransforms.push(dummyObj.matrix.clone());
        ivyMeta.push(captureFoliageMeta(t, vinePhase, true, 0.85));
        pushDeepIvyColor();
      }

      if (foliageRng() < 0.19) {
        pushFlowerCluster(
          p.x + nx * 0.025,
          p.y,
          p.z + nz * 0.025,
          surfaceYaw,
          foliageRng() < 0.45 ? 3 : 2,
          foliageRng() < 0.55,
          t,
          vinePhase,
          true
        );
      }
    }
  };

  // Left pillar clinging vines (angled toward camera & inner alcove)
  buildPillarClimbingVine(-1, 0.85, 5.45, 0.55, 1.35, 0.8);
  buildPillarClimbingVine(-1, 1.45, 4.75, 1.62, -0.95, 2.3);
  // Right pillar clinging vines (mirrored toward camera & inner alcove)
  buildPillarClimbingVine(1, 0.9, 5.5, Math.PI - 0.55, -1.35, 3.7);
  buildPillarClimbingVine(1, 1.4, 4.65, Math.PI - 1.62, 0.95, 5.1);

  // Dense, natural small dark-green ferns clustered around shelf corners
  const fernSpots: Array<{ pos: THREE.Vector3; radius: number; fronds: number; dirCenter: number }> = [
    { pos: new THREE.Vector3(-2.26, UPPER_TOP_Y + 0.01, 0.46), radius: 0.06, fronds: 20, dirCenter: 0.55 },
    { pos: new THREE.Vector3(2.26, UPPER_TOP_Y + 0.01, 0.46), radius: 0.06, fronds: 20, dirCenter: -0.55 },
    { pos: new THREE.Vector3(-2.28, LOWER_TOP_Y + 0.01, 0.48), radius: 0.06, fronds: 20, dirCenter: 0.55 },
    { pos: new THREE.Vector3(2.26, LOWER_TOP_Y + 0.01, 0.48), radius: 0.06, fronds: 20, dirCenter: -0.55 },
    { pos: new THREE.Vector3(-2.06, UPPER_TOP_Y + 0.01, 0.54), radius: 0.04, fronds: 12, dirCenter: 0.3 },
    { pos: new THREE.Vector3(2.06, LOWER_TOP_Y + 0.01, 0.54), radius: 0.04, fronds: 12, dirCenter: -0.3 },
  ];

  dummyObj.rotation.order = 'YXZ';
  fernSpots.forEach((spot) => {
    for (let f = 0; f < spot.fronds; f++) {
      const isInnerTier = f >= Math.floor(spot.fronds * 0.55);
      // Fan fronds primarily outward/forward into the alcove corner (-115°..+115° around dirCenter)
      const spread = isInnerTier ? Math.PI * 1.4 : Math.PI * 1.25;
      const ang =
        spot.dirCenter + ((f / spot.fronds) - 0.5) * spread + (foliageRng() - 0.5) * 0.28;
      const dist = (0.01 + foliageRng() * spot.radius) * (isInnerTier ? 0.45 : 1.0);

      dummyObj.position.set(
        spot.pos.x + Math.sin(ang) * dist,
        spot.pos.y + foliageRng() * 0.025,
        spot.pos.z + Math.cos(ang) * dist * 0.65
      );
      // Outer fronds arch generously outward; inner crown fronds stand upright
      const pitchOut = isInnerTier ? 0.24 + foliageRng() * 0.28 : 0.64 + foliageRng() * 0.46;
      dummyObj.rotation.set(pitchOut, ang, (foliageRng() - 0.5) * 0.22);
      const sc = isInnerTier ? 0.78 + foliageRng() * 0.28 : 1.02 + foliageRng() * 0.42;
      dummyObj.scale.set(sc, sc * (0.95 + foliageRng() * 0.25), sc);
      dummyObj.updateMatrix();
      fernTransforms.push(dummyObj.matrix.clone());
      fernMeta.push(captureFoliageMeta(0, 0, false, isInnerTier ? 0.9 : 1.18));

      fernColors.push(
        new THREE.Color().setHSL(
          0.31 + (foliageRng() - 0.5) * 0.045,
          0.38 + foliageRng() * 0.22,
          0.6 + foliageRng() * 0.28
        )
      );
    }

    // Small cluster of trailing ivy leaves at fern base
    for (let b = 0; b < 5; b++) {
      const bang = spot.dirCenter + (foliageRng() - 0.5) * 1.8;
      dummyObj.position.set(
        spot.pos.x + Math.sin(bang) * 0.07,
        spot.pos.y + 0.018,
        spot.pos.z + 0.06 + Math.cos(bang) * 0.04
      );
      dummyObj.rotation.set(0.85 + foliageRng() * 0.35, bang, (foliageRng() - 0.5) * 0.35);
      const sc = 0.68 + foliageRng() * 0.32;
      dummyObj.scale.set(sc, sc, sc);
      dummyObj.updateMatrix();
      ivyTransforms.push(dummyObj.matrix.clone());
      ivyMeta.push(captureFoliageMeta(0, 0, false, 0.85));
      pushDeepIvyColor();
    }

    // Accent woodland flower cluster nestled at the base of the corner fern
    pushFlowerCluster(
      spot.pos.x + Math.sin(spot.dirCenter) * 0.09,
      spot.pos.y + 0.045,
      spot.pos.z + 0.1,
      spot.dirCenter * 0.4,
      2,
      true,
      0,
      0,
      false
    );
  });
  dummyObj.rotation.order = 'XYZ';

  const ivyInst = new THREE.InstancedMesh(ivyLeafGeo, ivyLeafMat, ivyTransforms.length);
  ivyTransforms.forEach((m, i) => {
    ivyInst.setMatrixAt(i, m);
    ivyInst.setColorAt(i, ivyColors[i]);
  });
  ivyInst.instanceMatrix.needsUpdate = true;
  if (ivyInst.instanceColor) ivyInst.instanceColor.needsUpdate = true;
  ivyInst.castShadow = true;
  ivyInst.receiveShadow = true;
  ivyInst.customDepthMaterial = new THREE.MeshDepthMaterial({
    depthPacking: THREE.RGBADepthPacking,
    map: ivyTex.map,
    alphaTest: 0.5,
    side: THREE.DoubleSide,
  });
  ivyInst.computeBoundingSphere();
  foliageGroup.add(ivyInst);

  const fernInst = new THREE.InstancedMesh(fernFrondGeo, fernFrondMat, fernTransforms.length);
  fernTransforms.forEach((m, i) => {
    fernInst.setMatrixAt(i, m);
    fernInst.setColorAt(i, fernColors[i]);
  });
  fernInst.instanceMatrix.needsUpdate = true;
  if (fernInst.instanceColor) fernInst.instanceColor.needsUpdate = true;
  fernInst.castShadow = true;
  fernInst.receiveShadow = true;
  fernInst.customDepthMaterial = new THREE.MeshDepthMaterial({
    depthPacking: THREE.RGBADepthPacking,
    map: fernTex.map,
    alphaTest: 0.5,
    side: THREE.DoubleSide,
  });
  fernInst.computeBoundingSphere();
  foliageGroup.add(fernInst);

  const flowerPetalsInst = new THREE.InstancedMesh(
    flowerPetalsGeo,
    flowerPetalsMat,
    flowerTransforms.length
  );
  const flowerCenterInst = new THREE.InstancedMesh(
    flowerCenterGeo,
    flowerCenterMat,
    flowerTransforms.length
  );
  flowerTransforms.forEach((m, i) => {
    flowerPetalsInst.setMatrixAt(i, m);
    flowerPetalsInst.setColorAt(i, flowerColors[i]);
    flowerCenterInst.setMatrixAt(i, m);
  });
  flowerPetalsInst.instanceMatrix.needsUpdate = true;
  if (flowerPetalsInst.instanceColor) flowerPetalsInst.instanceColor.needsUpdate = true;
  flowerPetalsInst.castShadow = true;
  flowerPetalsInst.receiveShadow = true;
  flowerPetalsInst.customDepthMaterial = new THREE.MeshDepthMaterial({
    depthPacking: THREE.RGBADepthPacking,
    map: petalTex,
    alphaTest: 0.5,
    side: THREE.DoubleSide,
  });
  flowerPetalsInst.computeBoundingSphere();
  foliageGroup.add(flowerPetalsInst);

  flowerCenterInst.instanceMatrix.needsUpdate = true;
  flowerCenterInst.receiveShadow = true;
  flowerCenterInst.computeBoundingSphere();
  foliageGroup.add(flowerCenterInst);

  const flowerBudsInst = new THREE.InstancedMesh(
    flowerBudGeo,
    flowerBudMat,
    budTransforms.length
  );
  budTransforms.forEach((m, i) => flowerBudsInst.setMatrixAt(i, m));
  flowerBudsInst.instanceMatrix.needsUpdate = true;
  flowerBudsInst.castShadow = true;
  flowerBudsInst.receiveShadow = true;
  flowerBudsInst.computeBoundingSphere();
  foliageGroup.add(flowerBudsInst);

  // -------------------------------------------------------------------------
  // 5. Lighting Rig, Background Dim Scrim, Volumetric God-Rays & Dust Motes
  // -------------------------------------------------------------------------
  const hemiLight = new THREE.HemisphereLight(0x63768c, 0x22170e, 0.78);
  scene.add(hemiLight);

  const keySpot = new THREE.SpotLight(0xffe1ae, 78, 22, Math.PI / 4.2, 0.65, 1.5);
  keySpot.position.set(0.2, 9.6, 3.6);
  keySpot.target.position.set(0, 2.7, 0.15);
  scene.add(keySpot);
  scene.add(keySpot.target);

  if (!isSoftwareGl) {
    keySpot.castShadow = true;
    keySpot.shadow.mapSize.set(2048, 2048);
    keySpot.shadow.camera.near = 2.0;
    keySpot.shadow.camera.far = 16;
    keySpot.shadow.bias = -0.0004;
    keySpot.shadow.normalBias = 0.02;
  }

  const shelfFill = new THREE.DirectionalLight(0xffd699, 1.35);
  shelfFill.position.set(-1.5, 4.2, 6.5);
  scene.add(shelfFill);

  const rearLight = new THREE.DirectionalLight(0x6e859c, 0.65);
  rearLight.position.set(0, 4.5, -9.5);
  scene.add(rearLight);

  for (const side of [-1, 1]) {
    const cornerTorch = new THREE.PointLight(0xff9f3d, 10.5, 7.5, 1.8);
    cornerTorch.position.set(side * 5.05, 0.15, 2.15);
    scene.add(cornerTorch);
  }

  // Dedicated warm museum highlight angled from upper-left for rich leather & gold relief
  const focusBookLight = new THREE.DirectionalLight(0xffe6b3, 0);
  focusBookLight.position.set(-2.6, 5.4, 7.6);
  scene.add(focusBookLight);

  // Background Dimming / Softening Scrim placed behind focused book (z = 2.6)
  const focusScrimUniforms = {
    dimFactor: { value: 0.0 },
  };
  const focusScrimMat = new THREE.ShaderMaterial({
    uniforms: focusScrimUniforms,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float dimFactor;
      varying vec2 vUv;
      void main() {
        float dist = distance(vUv, vec2(0.5));
        float vignette = smoothstep(0.06, 0.7, dist);
        float alpha = mix(0.68, 0.90, vignette) * dimFactor;
        vec3 tint = mix(vec3(0.048, 0.04, 0.032), vec3(0.012, 0.01, 0.01), vignette);
        gl_FragColor = vec4(tint, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
  });
  const focusScrimMesh = new THREE.Mesh(new THREE.PlaneGeometry(24, 16), focusScrimMat);
  focusScrimMesh.position.set(0, 2.95, 2.6);
  focusScrimMesh.renderOrder = 7;
  focusScrimMesh.visible = false;
  scene.add(focusScrimMesh);

  // Volumetric God-Rays
  const godRayUniforms = {
    time: { value: 0 },
    rayColor: { value: new THREE.Color(0xffe0a3) },
  };

  const godRayMat = new THREE.ShaderMaterial({
    uniforms: godRayUniforms,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float time;
      uniform vec3 rayColor;
      varying vec2 vUv;

      void main() {
        float horiz = sin(vUv.x * 3.14159265);
        horiz = pow(max(0.0, horiz), 1.8);
        float vert = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.65, vUv.y * 0.85);
        float streak1 = 0.5 + 0.5 * sin(vUv.x * 26.0 + time * 0.25);
        float streak2 = 0.5 + 0.5 * sin(vUv.x * 42.0 - time * 0.18 + 1.4);
        float rays = mix(0.65, 1.15, streak1 * 0.6 + streak2 * 0.4);
        float alpha = horiz * vert * rays * 0.105;
        gl_FragColor = vec4(rayColor, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });

  const rayPlanes = [
    { x: 0.0, y: 4.5, z: 1.85, w: 6.8, h: 8.6, rz: 0.0, ry: 0.0 },
    { x: -1.1, y: 4.4, z: 1.5, w: 4.2, h: 8.8, rz: 0.22, ry: 0.12 },
    { x: 1.1, y: 4.4, z: 1.5, w: 4.2, h: 8.8, rz: -0.22, ry: -0.12 },
    { x: -0.45, y: 4.9, z: 1.1, w: 3.4, h: 7.4, rz: 0.11, ry: 0.06 },
    { x: 0.45, y: 4.9, z: 1.1, w: 3.4, h: 7.4, rz: -0.11, ry: -0.06 },
  ];
  rayPlanes.forEach((rp) => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(rp.w, rp.h), godRayMat);
    mesh.position.set(rp.x, rp.y, rp.z);
    mesh.rotation.set(-0.08, rp.ry, rp.rz);
    mesh.renderOrder = 5;
    scene.add(mesh);
  });

  // Floating Dust Motes in Light Beams
  const dustPositions = new Float32Array(DUST_COUNT * 3);
  const dustSeeds = new Float32Array(DUST_COUNT * 3);
  const dustRng = createRng(31415);

  for (let i = 0; i < DUST_COUNT; i++) {
    dustPositions[i * 3] = (dustRng() - 0.5) * 7.6;
    dustPositions[i * 3 + 1] = 0.2 + dustRng() * 6.8;
    dustPositions[i * 3 + 2] = 0.2 + dustRng() * 3.4;
    dustSeeds[i * 3] = dustRng() * Math.PI * 2;
    dustSeeds[i * 3 + 1] = 0.2 + dustRng() * 0.5;
    dustSeeds[i * 3 + 2] = 0.04 + dustRng() * 0.1;
  }

  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));

  const dustMat = new THREE.PointsMaterial({
    map: dustSprite,
    color: 0xffe6b3,
    size: 0.055,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });

  const dustPoints = new THREE.Points(dustGeo, dustMat);
  dustPoints.renderOrder = 6;
  scene.add(dustPoints);

  // -------------------------------------------------------------------------
  // 6. Volumetric Golden Light Burst & Rising Golden Sparkle Particles (Pass 2)
  // -------------------------------------------------------------------------
  const burstRig = new THREE.Group();
  burstRig.visible = false;
  scene.add(burstRig);

  const openBookLight = new THREE.PointLight(0xffd275, 0, 12, 1.4);
  openBookLight.position.set(0, 0, 0.35);
  burstRig.add(openBookLight);

  // Volumetric radial golden rays shader emerging from inside pages
  const burstRayUniforms = {
    time: { value: 0 },
    burstAmt: { value: 0 },
  };
  const burstRayMat = new THREE.ShaderMaterial({
    uniforms: burstRayUniforms,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float time;
      uniform float burstAmt;
      varying vec2 vUv;
      void main() {
        // vUv.y = 0 at book page origin, 1 at outer beam tip
        float widthFade = sin(vUv.x * 3.14159265);
        widthFade = pow(max(0.0, widthFade), 1.6);
        float lenFade = smoothstep(0.0, 0.18, vUv.y) * smoothstep(1.0, 0.25, vUv.y);
        float streak = 0.55 + 0.45 * sin(vUv.x * 22.0 + time * 1.6);
        float streak2 = 0.55 + 0.45 * cos(vUv.x * 34.0 - time * 1.2);
        float alpha = widthFade * lenFade * (streak * 0.65 + streak2 * 0.35) * burstAmt * 0.52;
        vec3 col = mix(vec3(1.0, 0.84, 0.42), vec3(1.0, 0.96, 0.82), 1.0 - vUv.y);
        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });

  // Create fan of volumetric light ray planes anchored at bottom edge (origin = book pages)
  const rayFanGeo = new THREE.PlaneGeometry(1.4, 3.6);
  rayFanGeo.translate(0, 1.8, 0);
  const burstRays: THREE.Mesh[] = [];
  const raySpecs = [
    { rz: -0.58, rx: 0.42, ry: -0.25 },
    { rz: -0.26, rx: 0.35, ry: -0.1 },
    { rz: 0.0, rx: 0.28, ry: 0.0 },
    { rz: 0.26, rx: 0.35, ry: 0.1 },
    { rz: 0.58, rx: 0.42, ry: 0.25 },
    { rz: 0.12, rx: 0.68, ry: 0.05 },
  ];
  raySpecs.forEach((rs) => {
    const m = new THREE.Mesh(rayFanGeo, burstRayMat);
    m.rotation.set(rs.rx, rs.ry, rs.rz);
    m.position.set(0, -0.35, 0.04);
    m.renderOrder = 14;
    burstRig.add(m);
    burstRays.push(m);
  });

  // Central volumetric golden orb / bloom core expanding from pages
  const burstCoreUniforms = {
    burstAmt: { value: 0 },
  };
  const burstCoreMat = new THREE.ShaderMaterial({
    uniforms: burstCoreUniforms,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float burstAmt;
      varying vec2 vUv;
      void main() {
        float d = distance(vUv, vec2(0.5)) * 2.0;
        float core = exp(-d * d * 4.5);
        float halo = exp(-d * 2.6) * 0.7;
        float alpha = clamp((core + halo) * burstAmt, 0.0, 1.0);
        vec3 col = mix(vec3(0.98, 0.76, 0.28), vec3(1.0, 0.97, 0.88), core);
        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const burstCoreMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2), burstCoreMat);
  burstCoreMesh.position.set(0, 0, 0.28);
  burstCoreMesh.renderOrder = 15;
  burstRig.add(burstCoreMesh);

  // Rising Golden Sparkle Particles emitted from inside the glowing pages
  const sparklePositions = new Float32Array(SPARKLE_COUNT * 3);
  const sparkleSeeds = new Float32Array(SPARKLE_COUNT * 4); // [x0, y0, speed, phase]
  const sparkleRng = createRng(77441);
  for (let i = 0; i < SPARKLE_COUNT; i++) {
    const x0 = (sparkleRng() - 0.5) * 0.66;
    const y0 = (sparkleRng() - 0.5) * 1.1;
    const speed = 0.65 + sparkleRng() * 1.35;
    const phase = sparkleRng() * Math.PI * 2;
    sparkleSeeds[i * 4] = x0;
    sparkleSeeds[i * 4 + 1] = y0;
    sparkleSeeds[i * 4 + 2] = speed;
    sparkleSeeds[i * 4 + 3] = phase;

    sparklePositions[i * 3] = x0;
    sparklePositions[i * 3 + 1] = y0;
    sparklePositions[i * 3 + 2] = 0.05;
  }

  const sparkleGeo = new THREE.BufferGeometry();
  sparkleGeo.setAttribute('position', new THREE.BufferAttribute(sparklePositions, 3));

  const sparkleMat = new THREE.PointsMaterial({
    map: sparkleSprite,
    color: 0xffe599,
    size: 0.16,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });

  const sparklePoints = new THREE.Points(sparkleGeo, sparkleMat);
  sparklePoints.renderOrder = 16;
  burstRig.add(sparklePoints);

  // -------------------------------------------------------------------------
  // 7. Interaction State, Raycasting & Pointer Events
  // -------------------------------------------------------------------------
  let expState: ExperienceState = createInitialExperienceState();
  const pointer = new THREE.Vector2(0, 0);
  const smoothPointer = new THREE.Vector2(0, 0);
  const raycaster = new THREE.Raycaster();
  raycaster.layers.set(1);

  let targetZoomZ: number = SHELF_LAYOUT.baseCameraZ;
  let currentZoomZ: number = SHELF_LAYOUT.baseCameraZ;
  let lastRaycastTime = 0;
  let globalDimAmt = 0;
  let pointerDownClient = { x: 0, y: 0 };

  function emitUiChange() {
    const activeBook =
      expState.selectedYear
        ? BOOKS_SPEC.find((b) => b.year === expState.selectedYear) ?? null
        : null;
    const hoveredBook =
      expState.hoveredYear
        ? BOOKS_SPEC.find((b) => b.year === expState.hoveredYear) ?? null
        : null;

    callbacks.onUiChange({
      mode: expState.mode,
      selectedYear: expState.selectedYear,
      hoveredYear: expState.hoveredYear,
      activeBook,
      hoveredBook,
    });
  }

  function updatePointerFromEvent(e: PointerEvent) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  function pickBookYearAtPointer(): string | null {
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(raycastProxies, false);
    if (hits.length === 0) return null;
    const entry = hits[0].object.userData.bookEntry as InteractiveBook | undefined;
    return entry ? entry.spec.year : null;
  }

  function refreshHover() {
    if (
      expState.mode === 'opening' ||
      expState.mode === 'illuminated' ||
      expState.mode === 'closing'
    ) {
      if (expState.hoveredYear !== null) {
        expState = { ...expState, hoveredYear: null };
        renderer.domElement.style.cursor = 'default';
        emitUiChange();
      }
      return;
    }

    const hitYear = pickBookYearAtPointer();
    const nextHover =
      expState.mode === 'focused'
        ? hitYear === expState.selectedYear
          ? hitYear
          : null
        : hitYear;

    if (nextHover !== expState.hoveredYear) {
      expState = { ...expState, hoveredYear: nextHover };
      renderer.domElement.style.cursor = nextHover ? 'pointer' : 'default';
      emitUiChange();
    }
  }

  const onPointerMove = (e: PointerEvent) => {
    updatePointerFromEvent(e);
    const now = performance.now();
    if (now - lastRaycastTime >= 24) {
      lastRaycastTime = now;
      refreshHover();
    }
  };

  const onPointerDown = (e: PointerEvent) => {
    if (e.button !== 0) return;
    updatePointerFromEvent(e);
    pointerDownClient = { x: e.clientX, y: e.clientY };
  };

  const onPointerUp = (e: PointerEvent) => {
    if (e.button !== 0) return;
    const dx = e.clientX - pointerDownClient.x;
    const dy = e.clientY - pointerDownClient.y;
    if (dx * dx + dy * dy > 64) return;

    updatePointerFromEvent(e);
    const clickedYear = pickBookYearAtPointer();
    const nextState = handleShelfPointerClick(expState, clickedYear, activeBooksSpec);
    if (nextState !== expState) {
      expState = nextState;
      refreshHover();
      emitUiChange();
    }
  };

  const onPointerLeave = () => {
    pointer.set(0, 0);
    if (expState.hoveredYear !== null) {
      expState = { ...expState, hoveredYear: null };
      renderer.domElement.style.cursor = 'default';
      emitUiChange();
    }
  };

  const onWheel = (e: WheelEvent) => {
    e.preventDefault();
    if (expState.mode !== 'shelf') return;
    targetZoomZ = THREE.MathUtils.clamp(
      targetZoomZ + e.deltaY * 0.0045,
      7.6,
      12.2
    );
  };

  const onResize = () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
  };

  renderer.domElement.addEventListener('pointermove', onPointerMove);
  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  renderer.domElement.addEventListener('pointerup', onPointerUp);
  renderer.domElement.addEventListener('pointerleave', onPointerLeave);
  renderer.domElement.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('resize', onResize);

  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  emitUiChange();

  // -------------------------------------------------------------------------
  // 8. Render Loop (Zero-Allocation + Software WebGL afterDraw Pacing)
  // -------------------------------------------------------------------------
  const clock = new THREE.Clock();
  const _lookTarget = new THREE.Vector3();
  const _bPos = new THREE.Vector3();
  const _bQuat = new THREE.Quaternion();
  const _bLocalQuat = new THREE.Quaternion();
  const _bEuler = new THREE.Euler();
  const _bMat = new THREE.Matrix4();
  let frameId = 0;
  let disposed = false;
  let readyNotified = false;

  function updateFoliageBreeze(elapsed: number) {
    // 1. Gently sway vine stems along parameter u (pinned at u = 0)
    for (let v = 0; v < animatedVineTubes.length; v++) {
      const vine = animatedVineTubes[v];
      const posAttr = vine.geometry.attributes.position as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      const base = vine.basePositions;

      for (let r = 0; r <= vine.tubularSegments; r++) {
        const u = r / vine.tubularSegments;
        const sway = computeVineBreeze({
          time: elapsed,
          u,
          phase: vine.phase,
          clinging: vine.clinging,
        });
        const start = r * vine.ringSize * 3;
        const end = start + vine.ringSize * 3;
        for (let idx = start; idx < end; idx += 3) {
          arr[idx] = base[idx] + sway.dx;
          arr[idx + 1] = base[idx + 1] + sway.dy;
          arr[idx + 2] = base[idx + 2] + sway.dz;
        }
      }
      posAttr.needsUpdate = true;
    }

    const applyAnimatedInstances = (
      inst: THREE.InstancedMesh,
      metas: AnimatedFoliageMeta[],
      companionInst?: THREE.InstancedMesh
    ) => {
      for (let i = 0; i < metas.length; i++) {
        const meta = metas[i];
        const vineSway =
          meta.u > 0
            ? computeVineBreeze({
                time: elapsed,
                u: meta.u,
                phase: meta.vinePhase,
                clinging: meta.clinging,
              })
            : null;
        const flutter = computeFoliageFlutter({
          time: elapsed,
          phase: meta.leafPhase,
          amplitudeScale: meta.flutterScale,
        });

        _bPos.copy(meta.basePos);
        if (vineSway) {
          _bPos.x += vineSway.dx;
          _bPos.y += vineSway.dy;
          _bPos.z += vineSway.dz;
        }
        _bEuler.set(
          (vineSway ? vineSway.rotX : 0) + flutter.rotX,
          (vineSway ? vineSway.rotY : 0) + flutter.rotY,
          (vineSway ? vineSway.rotZ : 0) + flutter.rotZ
        );
        _bLocalQuat.setFromEuler(_bEuler);
        _bQuat.multiplyQuaternions(meta.baseQuat, _bLocalQuat);
        _bMat.compose(_bPos, _bQuat, meta.baseScale);
        inst.setMatrixAt(i, _bMat);
        if (companionInst) companionInst.setMatrixAt(i, _bMat);
      }
      inst.instanceMatrix.needsUpdate = true;
      if (companionInst) companionInst.instanceMatrix.needsUpdate = true;
    };

    // 2. Ivy leaves, fern fronds, 5-petal woodland blossoms + golden centers, and buds
    applyAnimatedInstances(ivyInst, ivyMeta);
    applyAnimatedInstances(fernInst, fernMeta);
    applyAnimatedInstances(flowerPetalsInst, flowerMeta, flowerCenterInst);
    applyAnimatedInstances(flowerBudsInst, budMeta);
  }

  function afterDraw(cb: () => void) {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    const sync = typeof gl.fenceSync === 'function'
      ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)
      : null;
    gl.flush();
    if (!sync) {
      frameId = window.setTimeout(cb, 80);
      return;
    }
    const startedAt = performance.now();
    const poll = () => {
      if (disposed) {
        gl.deleteSync(sync);
        return;
      }
      const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED && performance.now() - startedAt < 1200) {
        frameId = requestAnimationFrame(poll);
      } else {
        gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = requestAnimationFrame(poll);
  }

  let suspended = false;

  // Pause rendering once initial frame is ready if intro preloader is covering the viewport
  function tick() {
    if (disposed) return;

    if (readyNotified && (suspended || expState.mode === 'illuminated')) {
      frameId = window.setTimeout(tick, 120);
      return;
    }

    const rawDelta = clock.getDelta();
    const delta = Math.min(rawDelta, 0.45);
    const animDelta = Math.min(rawDelta, isSoftwareGl ? 0.85 : 0.22);
    const dustDelta = Math.min(rawDelta, 0.1);
    const elapsed = clock.elapsedTime;

    // Advance opening/closing timeline with capped delta so cover hinge & burst never skip
    if (expState.mode === 'opening' || expState.mode === 'closing') {
      const next = advanceOpeningState(expState, animDelta);
      if (next.mode !== expState.mode) {
        expState = next;
        emitUiChange();
      } else {
        expState = next;
      }
    }

    const isFocusedOrOpening = expState.mode !== 'shelf';
    const openingTimeline =
      expState.mode === 'closing'
        ? computeClosingTimeline(expState.closeElapsed)
        : expState.mode === 'opening' || expState.mode === 'illuminated'
          ? computeOpeningTimeline(expState.openElapsed)
          : computeOpeningTimeline(0);

    // Camera parallax & zoom
    const targetPtrX = isFocusedOrOpening ? pointer.x * 0.12 : pointer.x;
    const targetPtrY = isFocusedOrOpening ? pointer.y * 0.12 : pointer.y;
    smoothPointer.x = THREE.MathUtils.damp(smoothPointer.x, targetPtrX, 4.8, delta);
    smoothPointer.y = THREE.MathUtils.damp(smoothPointer.y, targetPtrY, 4.8, delta);

    const desiredZoomZ = isFocusedOrOpening ? SHELF_LAYOUT.focusCameraZ : targetZoomZ;
    currentZoomZ = THREE.MathUtils.damp(currentZoomZ, desiredZoomZ, 6.0, delta);

    const breatheScale = isFocusedOrOpening ? 0.25 : 1.0;
    const breatheX = Math.sin(elapsed * 0.35) * 0.04 * breatheScale;
    const breatheY = Math.cos(elapsed * 0.28) * 0.025 * breatheScale;

    camera.position.x = BASE_CAM_POS.x + smoothPointer.x * 0.62 + breatheX;
    camera.position.y = BASE_CAM_POS.y + smoothPointer.y * 0.32 + breatheY;
    camera.position.z = currentZoomZ;

    _lookTarget.set(
      BASE_CAM_TARGET.x + smoothPointer.x * 0.14,
      BASE_CAM_TARGET.y + smoothPointer.y * 0.08,
      BASE_CAM_TARGET.z
    );
    camera.lookAt(_lookTarget);

    // Background shelf dim scrim + focused book museum lighting
    const targetDim = isFocusedOrOpening ? 1.0 : 0.0;
    globalDimAmt = THREE.MathUtils.damp(globalDimAmt, targetDim, 7.0, delta);
    focusScrimMesh.visible = globalDimAmt > 0.01;
    focusScrimUniforms.dimFactor.value = globalDimAmt;
    focusBookLight.intensity = globalDimAmt * 1.1;
    shelfFill.intensity = THREE.MathUtils.lerp(1.35, 0.45, globalDimAmt);
    keySpot.intensity = THREE.MathUtils.lerp(78, 32, globalDimAmt);

    // Volumetric god-rays & dust motes
    godRayUniforms.time.value = elapsed;
    const posAttr = dustGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < DUST_COUNT; i++) {
      const phase = dustSeeds[i * 3];
      const speed = dustSeeds[i * 3 + 1];
      const amp = dustSeeds[i * 3 + 2];

      let y = posAttr.getY(i) + dustDelta * speed * 0.26;
      if (y > 7.0) y = 0.2;
      const x = posAttr.getX(i) + Math.sin(elapsed * 0.7 + phase) * amp * dustDelta * 2.2;
      posAttr.setXY(i, x, y);
    }
    posAttr.needsUpdate = true;

    // Gentle, calm indoor abbey breeze across vines, ferns, ivy leaves, and woodland flowers
    if (expState.mode !== 'illuminated') {
      updateFoliageBreeze(elapsed);
    }

    // Update all 6 books (shelf idle, hover, focus glide-to-front, cover hinge)
    const focusedPose = computeFocusedBookPose(camera.aspect, openingTimeline.coverOpenT);
    let activeOpeningBook: InteractiveBook | null = null;

    for (let i = 0; i < interactiveBooks.length; i++) {
      const b = interactiveBooks[i];
      const isSelected = expState.selectedYear === b.spec.year && isFocusedOrOpening;
      const isHovered = expState.hoveredYear === b.spec.year;

      b.focusAmt = THREE.MathUtils.damp(b.focusAmt, isSelected ? 1.0 : 0.0, 7.2, delta);
      b.hoverAmt = THREE.MathUtils.damp(
        b.hoverAmt,
        isHovered && !isSelected ? 1.0 : 0.0,
        9.5,
        delta
      );

      // Shelf pose (with subtle hover slide)
      const shelfX = b.spec.x;
      const shelfY = b.spec.shelfY + b.hoverAmt * 0.025;
      const shelfZ = b.baseZ + b.hoverAmt * 0.38;
      const shelfRotY = b.baseRotY - b.hoverAmt * 0.16;

      // Interpolate smoothly between shelf pose and centered front-facing pose
      const f = b.focusAmt;
      b.root.position.x = THREE.MathUtils.lerp(shelfX, focusedPose.x, f);
      b.root.position.y = THREE.MathUtils.lerp(shelfY, focusedPose.y, f);
      b.root.position.z = THREE.MathUtils.lerp(shelfZ, focusedPose.z, f);
      b.root.rotation.y = THREE.MathUtils.lerp(shelfRotY, focusedPose.rotY, f);
      const scale = THREE.MathUtils.lerp(1.0, focusedPose.scale, f);
      b.root.scale.setScalar(scale);

      // Rim glow on shelf hover only (no rectangular box halo when centered in front)
      const glowLevel = isSelected ? 0.0 : b.hoverAmt * 0.85;
      b.rimGlowMat.uniforms.intensity.value = glowLevel;
      for (let m = 0; m < b.materials.length; m++) {
        b.materials[m].emissiveIntensity = isSelected ? 0.0 : b.hoverAmt * 0.14;
      }

      // Cover hinge around left spine edge + glowing inner pages
      const isBookOpenPhase =
        expState.mode === 'opening' ||
        expState.mode === 'illuminated' ||
        expState.mode === 'closing';
      if (isSelected && isBookOpenPhase) {
        activeOpeningBook = b;
        b.frontCoverPivot.rotation.y = openingTimeline.hingeAngleRad;
        b.glowingPageMat.emissiveIntensity = openingTimeline.pageGlowT * 2.2;
        b.leafPivot1.visible = openingTimeline.coverOpenT > 0.04;
        b.leafPivot2.visible = openingTimeline.coverOpenT > 0.08;
        b.leafPivot1.rotation.y = -openingTimeline.coverOpenT * 0.24;
        b.leafPivot2.rotation.y = -openingTimeline.coverOpenT * 0.56;
      } else {
        b.frontCoverPivot.rotation.y = THREE.MathUtils.damp(
          b.frontCoverPivot.rotation.y,
          0,
          10.0,
          delta
        );
        b.glowingPageMat.emissiveIntensity = THREE.MathUtils.damp(
          b.glowingPageMat.emissiveIntensity,
          0,
          10.0,
          delta
        );
        if (Math.abs(b.frontCoverPivot.rotation.y) < 0.01) {
          b.leafPivot1.visible = false;
          b.leafPivot2.visible = false;
        }
      }
    }

    // Update Volumetric Golden Light Burst & Rising Golden Sparkle Particles
    if (
      activeOpeningBook &&
      (expState.mode === 'opening' ||
        expState.mode === 'illuminated' ||
        expState.mode === 'closing')
    ) {
      burstRig.visible = true;
      const bookScale = activeOpeningBook.root.scale.y;
      burstRig.position.set(
        activeOpeningBook.root.position.x + 0.01 * bookScale,
        activeOpeningBook.root.position.y + BOOK_H * bookScale * 0.5,
        activeOpeningBook.root.position.z + 0.18 * bookScale
      );
      burstRig.scale.setScalar(bookScale);

      const burstAmt = openingTimeline.lightBurstT;
      burstRayUniforms.time.value = elapsed;
      burstRayUniforms.burstAmt.value = burstAmt;
      const rayScale = 0.25 + burstAmt * 1.45;
      for (let r = 0; r < burstRays.length; r++) {
        burstRays[r].scale.set(0.6 + burstAmt * 1.1, rayScale, 1.0);
      }

      burstCoreUniforms.burstAmt.value = burstAmt * 0.95;
      const coreScale = 0.25 + Math.pow(burstAmt, 1.35) * 4.4;
      burstCoreMesh.scale.setScalar(coreScale);

      openBookLight.intensity = openingTimeline.pageGlowT * 14 + burstAmt * 28;

      // Rising golden sparkle particles emerging from inside glowing pages
      const pT = openingTimeline.particlesT;
      sparkleMat.opacity =
        pT > 0 ? Math.min(1, pT * 3.5) * (1.0 - openingTimeline.screenFillT * 0.35) : 0;
      sparkleMat.size = 0.12 + burstAmt * 0.12;

      const sPosAttr = sparkleGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < SPARKLE_COUNT; i++) {
        const x0 = sparkleSeeds[i * 4];
        const y0 = sparkleSeeds[i * 4 + 1];
        const speed = sparkleSeeds[i * 4 + 2];
        const phase = sparkleSeeds[i * 4 + 3];

        const life = (pT * speed * 1.55 + (i % 7) * 0.04) % 1.35;
        const sx = x0 * (1 + life * 1.45) + Math.sin(elapsed * 2.4 + phase) * 0.14 * life;
        const sy = y0 * 0.65 + life * 2.35;
        const sz = 0.06 + life * 2.1;
        sPosAttr.setXYZ(i, sx, sy, sz);
      }
      sPosAttr.needsUpdate = true;

      callbacks.onGoldOverlayOpacity(openingTimeline.screenFillT);
    } else {
      burstRig.visible = false;
      openBookLight.intensity = 0;
      callbacks.onGoldOverlayOpacity(0);
    }

    if (expState.mode === 'illuminated') {
      frameId = window.setTimeout(tick, 120);
    } else {
      renderer.render(scene, camera);

      if (!readyNotified) {
        readyNotified = true;
        callbacks.onSceneReady?.();
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }
  }

  tick();

  return {
    returnToShelf: () => {
      const next = reduceReturnToShelf(expState);
      if (next !== expState) {
        expState = next;
        refreshHover();
        emitUiChange();
      }
    },
    resetView: () => {
      targetZoomZ = SHELF_LAYOUT.baseCameraZ;
      pointer.set(0, 0);
      const next = reduceReturnToShelf(expState);
      if (next !== expState) {
        expState = next;
        refreshHover();
        emitUiChange();
      }
    },
    setSuspended: (nextSuspended: boolean) => {
      suspended = nextSuspended;
    },
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);

      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      renderer.domElement.removeEventListener('wheel', onWheel);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      window.removeEventListener('resize', onResize);

      envRT.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
