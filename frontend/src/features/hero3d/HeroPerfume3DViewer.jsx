// frontend/src/features/hero3d/HeroPerfume3DViewer.jsx
import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

/**
 * Tạo môi trường ánh sáng Studio Paris tương phản cao (Softbox dọc + ánh nắng ấm)
 * giúp pha lê vát cạnh, vàng 24K và nắp sơn mài đen phản chiếu sắc nét như ảnh chụp thật.
 */
function createLuxuryStudioEnvironment(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#F3ECE2');

  // Nền vòm sáng dịu
  const domeGeo = new THREE.SphereGeometry(28, 32, 24);
  const domeMat = new THREE.MeshBasicMaterial({ color: '#EAE1D5', side: THREE.BackSide });
  envScene.add(new THREE.Mesh(domeGeo, domeMat));

  const addPanel = (w, h, color, intensity, pos, rot) => {
    const geo = new THREE.PlaneGeometry(w, h);
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(intensity),
      side: THREE.DoubleSide
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...pos);
    mesh.rotation.set(...rot);
    envScene.add(mesh);
  };

  // Softbox chính dọc bên trái (tạo vệt sáng trắng sắc dọc cạnh pha lê & nắp đen)
  addPanel(5.5, 16, '#FFFFFF', 4.6, [-10, 3, 7], [0, Math.PI / 3.2, 0]);
  // Softbox phải ấm kiểu nắng Paris (đánh bóng biểu tượng YSL vàng 24K)
  addPanel(6.5, 14, '#FFF2DC', 3.8, [11, 2.5, 6], [0, -Math.PI / 3, 0]);
  // Dải đèn trần tạo viền highlight trên mặt vát chéo của nắp đen
  addPanel(14, 5, '#FFFFFF', 4.2, [0, 12, 2], [Math.PI / 2.2, 0, 0]);
  // Đèn rim phía sau giúp tinh chất nước hoa hổ phách phát sáng trong trẻo
  addPanel(9, 13, '#FFE9C2', 3.5, [0, 2, -12], [0, 0, 0]);
  // Tấm phản sáng tối tạo chiều sâu tương phản trên kim loại vàng & thủy tinh
  addPanel(5, 16, '#1B1714', 1.0, [-11, 0, -5], [0, Math.PI / 1.5, 0]);
  addPanel(4, 15, '#231D18', 1.0, [10, -1, -6], [0, -Math.PI / 1.5, 0]);
  // Mặt sàn sáng phản chiếu ngược đáy pha lê dày
  addPanel(24, 24, '#F7F1E8', 1.3, [0, -8, 0], [-Math.PI / 2, 0, 0]);

  const rt = pmrem.fromScene(envScene, 0.032);
  pmrem.dispose();
  domeGeo.dispose();
  domeMat.dispose();
  return rt;
}

/**
 * Tạo texture dây xích vàng đan chéo siêu mịn (Bump + Color + Roughness) cho cổ chai YSL Libre.
 */
function createGoldChainTextures() {
  const width = 1024;
  const height = 256;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bCtx = bumpCanvas.getContext('2d');

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = width;
  colorCanvas.height = height;
  const cCtx = colorCanvas.getContext('2d');

  bCtx.fillStyle = '#181818';
  bCtx.fillRect(0, 0, width, height);

  cCtx.fillStyle = '#9E7728';
  cCtx.fillRect(0, 0, width, height);

  const cols = 48;
  const rows = 9;
  const cellW = width / cols;
  const cellH = height / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = -1; c <= cols; c++) {
      const offsetX = (r % 2 === 0 ? 0 : cellW * 0.5);
      const cx = c * cellW + offsetX + cellW * 0.5;
      const cy = r * cellH + cellH * 0.5;

      // Mắt xích đan chéo nghiêng (Bump)
      bCtx.save();
      bCtx.translate(cx, cy);
      bCtx.rotate(r % 2 === 0 ? 0.42 : -0.42);
      const gradB = bCtx.createRadialGradient(-2, -2, 1, 0, 0, cellW * 0.58);
      gradB.addColorStop(0, '#FFFFFF');
      gradB.addColorStop(0.55, '#B5B5B5');
      gradB.addColorStop(1, '#1A1A1A');
      bCtx.fillStyle = gradB;
      bCtx.beginPath();
      bCtx.ellipse(0, 0, cellW * 0.46, cellH * 0.36, 0, 0, Math.PI * 2);
      bCtx.fill();

      // Lỗ tối giữa mắt xích
      bCtx.fillStyle = '#101010';
      bCtx.beginPath();
      bCtx.ellipse(0, 0, cellW * 0.16, cellH * 0.12, 0, 0, Math.PI * 2);
      bCtx.fill();
      bCtx.restore();

      // Ánh vàng 24K cho từng mắt xích (Color)
      cCtx.save();
      cCtx.translate(cx, cy);
      cCtx.rotate(r % 2 === 0 ? 0.42 : -0.42);
      const gradC = cCtx.createLinearGradient(-cellW * 0.4, -cellH * 0.3, cellW * 0.4, cellH * 0.3);
      gradC.addColorStop(0, '#FFF1BE');
      gradC.addColorStop(0.45, '#E4BA58');
      gradC.addColorStop(1, '#9E7420');
      cCtx.fillStyle = gradC;
      cCtx.beginPath();
      cCtx.ellipse(0, 0, cellW * 0.44, cellH * 0.34, 0, 0, Math.PI * 2);
      cCtx.fill();
      cCtx.restore();
    }
  }

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.anisotropy = 8;

  const colorMap = new THREE.CanvasTexture(colorCanvas);
  colorMap.wrapS = THREE.RepeatWrapping;
  colorMap.wrapT = THREE.RepeatWrapping;
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.anisotropy = 8;

  return { bumpMap, colorMap };
}

/**
 * Tạo bóng mềm kết hợp vệt ánh sáng hổ phách khúc xạ dưới đáy chai trên nền đá cẩm thạch.
 */
function createCausticShadowTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, size, size);

  // Bóng đổ mềm tổng thể
  const outer = ctx.createRadialGradient(size * 0.52, size * 0.52, 20, size * 0.52, size * 0.52, size * 0.45);
  outer.addColorStop(0, 'rgba(38, 28, 18, 0.34)');
  outer.addColorStop(0.45, 'rgba(54, 40, 26, 0.16)');
  outer.addColorStop(0.75, 'rgba(72, 54, 34, 0.05)');
  outer.addColorStop(1, 'rgba(72, 54, 34, 0)');
  ctx.fillStyle = outer;
  ctx.fillRect(0, 0, size, size);

  // Vệt khúc xạ vàng hổ phách đặc trưng xuyên qua đáy pha lê
  const caustic = ctx.createRadialGradient(size * 0.44, size * 0.5, 4, size * 0.44, size * 0.5, size * 0.28);
  caustic.addColorStop(0, 'rgba(232, 180, 96, 0.36)');
  caustic.addColorStop(0.55, 'rgba(220, 165, 82, 0.14)');
  caustic.addColorStop(1, 'rgba(220, 165, 82, 0)');
  ctx.fillStyle = caustic;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Uốn cong một geometry dẹt (u, v, z) ôm gập 90 độ quanh cạnh trái bo tròn của chai pha lê YSL Libre.
 * u >= 0: nằm trên mặt trước (từ mép bo góc trái chạy sang phải)
 * -arcLen < u < 0: ôm tròn mượt qua góc 90 độ bên trái
 * u <= -arcLen: áp phẳng dọc sang cạnh trái chai
 */
function bendMonogramAroundLeftCorner(geometry, halfW, halfD, cornerR, surfaceGap) {
  const pos = geometry.attributes.position;
  const arcLen = (Math.PI * 0.5) * cornerR;
  const frontCornerX = -halfW + cornerR;
  const frontCornerZ = halfD - cornerR;

  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i);
    const v = pos.getY(i);
    const localZ = pos.getZ(i);
    const rOut = cornerR + surfaceGap + localZ;

    let nx;
    let nz;

    if (u >= 0) {
      nx = frontCornerX + u;
      nz = halfD + surfaceGap + localZ;
    } else if (u > -arcLen) {
      const theta = -u / cornerR; // 0 -> PI/2
      nx = frontCornerX - Math.sin(theta) * rOut;
      nz = frontCornerZ + Math.cos(theta) * rOut;
    } else {
      const sideDist = -u - arcLen;
      nx = -halfW - surfaceGap - localZ;
      nz = frontCornerZ - sideDist;
    }

    pos.setXYZ(i, nx, v, nz);
  }

  pos.needsUpdate = true;
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * Tạo một thanh vàng 3D sắc cạnh (đã chia nhỏ lưới dọc theo trục đường đi để uốn 90° cực mượt).
 */
function createGoldRibbonBar(points2D, thickness = 0.068, depth = 0.056, halfW, halfD, cornerR, surfaceGap) {
  const curve = new THREE.CatmullRomCurve3(
    points2D.map(([x, y]) => new THREE.Vector3(x, y, 0)),
    false,
    'catmullrom',
    0.15
  );

  // Dựng profile hình chữ nhật vát nhẹ 8 điểm để bắt sáng 24K sắc nét hơn ống tròn
  const segments = Math.max(48, points2D.length * 18);
  const hw = thickness * 0.5;
  const hd = depth * 0.5;
  const b = Math.min(hw, hd) * 0.28;
  const profile = [
    [-hw + b, -hd],
    [hw - b, -hd],
    [hw, -hd + b],
    [hw, hd - b],
    [hw - b, hd],
    [-hw + b, hd],
    [-hw, hd - b],
    [-hw, -hd + b]
  ];

  const ringCount = segments + 1;
  const pLen = profile.length;
  const vertices = [];
  const indices = [];

  for (let i = 0; i < ringCount; i++) {
    const t = i / segments;
    const pt = curve.getPoint(t);
    const tan = curve.getTangent(t).normalize();
    // Normal trong mặt phẳng XY vuông góc với tiếp tuyến
    const norm = new THREE.Vector3(-tan.y, tan.x, 0).normalize();

    for (let j = 0; j < pLen; j++) {
      const [px, pz] = profile[j];
      const vx = pt.x + norm.x * px;
      const vy = pt.y + norm.y * px;
      const vz = pz;
      vertices.push(vx, vy, vz);
    }
  }

  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < pLen; j++) {
      const nextJ = (j + 1) % pLen;
      const a = i * pLen + j;
      const bIdx = i * pLen + nextJ;
      const c = (i + 1) * pLen + nextJ;
      const d = (i + 1) * pLen + j;
      indices.push(a, bIdx, c, a, c, d);
    }
  }

  // Nắp đóng 2 đầu thanh vàng
  const startCenterIdx = vertices.length / 3;
  const pStart = curve.getPoint(0);
  vertices.push(pStart.x, pStart.y, 0);
  for (let j = 0; j < pLen; j++) {
    const nextJ = (j + 1) % pLen;
    indices.push(startCenterIdx, nextJ, j);
  }

  const endCenterIdx = vertices.length / 3;
  const pEnd = curve.getPoint(1);
  vertices.push(pEnd.x, pEnd.y, 0);
  const lastRingOffset = segments * pLen;
  for (let j = 0; j < pLen; j++) {
    const nextJ = (j + 1) % pLen;
    indices.push(endCenterIdx, lastRingOffset + j, lastRingOffset + nextJ);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geo.setIndex(indices);

  return bendMonogramAroundLeftCorner(geo, halfW, halfD, cornerR, surfaceGap);
}

/**
 * Dựng toàn bộ biểu tượng Cassandra YSL nằm ngang ôm gập 90° quanh góc trái chai YSL Libre.
 */
function buildWrappedYslCassandraMonogram(goldMat, bottleW, bottleD, cornerR) {
  const group = new THREE.Group();
  const halfW = bottleW * 0.5;
  const halfD = bottleD * 0.5;
  const gap = 0.032;

  const addBar = (pts, thick = 0.068, dep = 0.056) => {
    const geo = createGoldRibbonBar(pts, thick, dep, halfW, halfD, cornerR, gap);
    const mesh = new THREE.Mesh(geo, goldMat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
  };

  // === CHỮ "Y" NẰM NGANG (Nhánh mở chữ V ôm gập 90° sang cạnh trái chai, thân chạy ngang sang phải) ===
  // Nhánh trên chữ Y (từ cạnh trái chai u = -0.58 chạy qua góc bo u = 0 vào tâm u = 0.24)
  addBar([[-0.56, 0.36], [-0.22, 0.22], [0.02, 0.11], [0.24, 0.02]], 0.072, 0.06);
  // Chân serif đầu nhánh trên chữ Y
  addBar([[-0.60, 0.26], [-0.52, 0.44]], 0.044, 0.05);

  // Nhánh dưới chữ Y (ôm gập 90° từ cạnh trái chai)
  addBar([[-0.56, -0.34], [-0.22, -0.20], [0.02, -0.09], [0.24, 0.02]], 0.064, 0.058);
  // Chân serif đầu nhánh dưới chữ Y
  addBar([[-0.60, -0.42], [-0.52, -0.24]], 0.044, 0.05);

  // Thân ngang chữ Y chạy xuyên qua chữ S sang phải
  addBar([[0.22, 0.02], [0.56, 0.02], [0.92, 0.02], [1.14, 0.02]], 0.072, 0.06);
  // Chân serif cuối thân chữ Y
  addBar([[1.13, -0.09], [1.13, 0.13]], 0.042, 0.05);

  // === CHỮ "S" CASSANDRA UỐN LƯỢN LỒNG GHÉP GIỮA CHỮ Y VÀ CHỮ L ===
  addBar(
    [
      [0.44, 0.40],
      [0.32, 0.26],
      [0.42, 0.12],
      [0.72, 0.04],
      [1.04, -0.04],
      [1.18, -0.20],
      [1.04, -0.38],
      [0.78, -0.42],
      [0.54, -0.30]
    ],
    0.066,
    0.064
  );
  // Đầu serif chữ S trên & dưới
  addBar([[0.38, 0.34], [0.52, 0.44]], 0.042, 0.052);
  addBar([[0.48, -0.22], [0.60, -0.38]], 0.042, 0.052);

  // === CHỮ "L" NẰM NGANG LỒNG ĐAN PHÍA PHẢI TỚI GÓC DƯỚI PHẢI ===
  // Trục dài chữ L chạy chéo nhẹ sang góc phải mặt trước
  addBar([[0.74, -0.18], [1.16, -0.18], [1.62, -0.18], [1.86, -0.18]], 0.07, 0.06);
  // Cạnh vuông đứng chữ L phía mép phải
  addBar([[1.84, -0.20], [1.84, 0.06], [1.84, 0.32]], 0.066, 0.06);
  // Chân serif mảnh chữ L
  addBar([[1.74, 0.32], [1.92, 0.32]], 0.042, 0.052);
  addBar([[0.74, -0.28], [0.74, -0.08]], 0.042, 0.052);

  // Đặt cụm logo thấp hơn tâm thân chai một chút (đúng tỷ lệ YSL Libre thật trong ảnh)
  group.position.set(0, -0.22, 0);
  return group;
}

/**
 * Dựng nắp đen bóng sơn mài vát chéo bất đối xứng đặc trưng của YSL Libre.
 */
function buildAsymmetricBlackCap(capMat) {
  const capW = 0.98;
  const capD = 0.94;
  const leftH = 1.18;
  const rightH = 0.78;

  const shape = new THREE.Shape();
  shape.moveTo(-capW * 0.5, 0);
  shape.lineTo(capW * 0.5, 0);
  shape.lineTo(capW * 0.5, rightH);
  shape.lineTo(-capW * 0.5, leftH);
  shape.closePath();

  const extrudeGeo = new THREE.ExtrudeGeometry(shape, {
    depth: capD,
    bevelEnabled: true,
    bevelThickness: 0.032,
    bevelSize: 0.032,
    bevelSegments: 5,
    curveSegments: 12
  });

  // Căn giữa theo trục Z
  extrudeGeo.translate(0, 0, -capD * 0.5);
  extrudeGeo.computeVertexNormals();

  const capMesh = new THREE.Mesh(extrudeGeo, capMat);
  capMesh.castShadow = true;
  capMesh.receiveShadow = true;
  return capMesh;
}

const CAMERA_PRESETS = {
  hero: { pos: [2.25, 0.85, 5.95], target: [0, 0.22, 0] },
  emblem: { pos: [-2.15, -0.05, 4.55], target: [-0.25, -0.18, 0.1] },
  collar: { pos: [1.55, 1.95, 3.85], target: [0, 1.55, 0] },
  orbit: { pos: [2.8, 1.1, 5.6], target: [0, 0.25, 0] }
};

export default function HeroPerfume3DViewer({
  variantId = 'YSL-LIBRE-50ML',
  cameraPreset = 'hero',
  capOpen = false,
  autoRotate = true
}) {
  const mountRef = useRef(null);
  const stateRef = useRef({
    capOpen,
    autoRotate,
    cameraPreset,
    variantId,
    isUserInteracting: false
  });

  // Giữ đồng bộ props vào ref không cần dựng lại WebGL scene
  useEffect(() => {
    stateRef.current.capOpen = capOpen;
    stateRef.current.autoRotate = autoRotate;
    stateRef.current.cameraPreset = cameraPreset;
    stateRef.current.variantId = variantId;
  }, [capOpen, autoRotate, cameraPreset, variantId]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 520;

    // 1. Scene & Camera
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 60);
    camera.position.set(...CAMERA_PRESETS.hero.pos);

    // 2. Renderer chuẩn điện ảnh
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.16;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // 3. Môi trường Studio Softbox PMREM
    const envRT = createLuxuryStudioEnvironment(renderer);
    scene.environment = envRT.texture;

    // 4. Ánh sáng Studio 3 điểm
    const ambientLight = new THREE.AmbientLight('#FFF8EE', 0.45);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight('#FFF5E4', 2.4);
    keyLight.position.set(5.5, 8.5, 6.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.0004;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#FFE4B8', 1.65);
    rimLight.position.set(-5.0, 5.0, -5.5);
    scene.add(rimLight);

    const fillLight = new THREE.PointLight('#FFF9F0', 1.2, 20);
    fillLight.position.set(-4.0, 1.5, 5.0);
    scene.add(fillLight);

    // 5. Cụm chai nước hoa YSL Libre
    const bottleGroup = new THREE.Group();
    bottleGroup.position.set(0, -0.35, 0);
    scene.add(bottleGroup);

    const bottleW = 2.18;
    const bottleH = 2.86;
    const bottleD = 1.24;
    const cornerR = 0.085;

    // 5a. Vỏ chai pha lê vát cạnh trong suốt vật lý
    const outerGlassGeo = new RoundedBoxGeometry(bottleW, bottleH, bottleD, 5, cornerR);
    const outerGlassMat = new THREE.MeshPhysicalMaterial({
      color: '#FFFFFF',
      metalness: 0.0,
      roughness: 0.025,
      transmission: 0.96,
      ior: 1.52,
      thickness: 1.15,
      reflectivity: 1.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      attenuationColor: new THREE.Color('#FFF7EB'),
      attenuationDistance: 4.8,
      envMapIntensity: 2.3
    });
    const outerGlassMesh = new THREE.Mesh(outerGlassGeo, outerGlassMat);
    outerGlassMesh.castShadow = true;
    outerGlassMesh.receiveShadow = true;
    bottleGroup.add(outerGlassMesh);

    // 5b. Đáy pha lê dày khúc xạ quang học phía dưới
    const basePrismGeo = new RoundedBoxGeometry(bottleW - 0.14, 0.36, bottleD - 0.14, 4, 0.045);
    const basePrismMat = new THREE.MeshPhysicalMaterial({
      color: '#FFF9F0',
      metalness: 0.02,
      roughness: 0.04,
      transmission: 0.88,
      ior: 1.54,
      thickness: 0.9,
      clearcoat: 1.0,
      envMapIntensity: 2.5
    });
    const basePrismMesh = new THREE.Mesh(basePrismGeo, basePrismMat);
    basePrismMesh.position.set(0, -bottleH * 0.5 + 0.24, 0);
    bottleGroup.add(basePrismMesh);

    // 5c. Tinh chất nước hoa hổ phách bên trong (đổi màu theo phiên bản EDP / Le Parfum)
    const liquidW = bottleW - 0.34;
    const liquidH = 2.12;
    const liquidD = bottleD - 0.32;
    const liquidGeo = new RoundedBoxGeometry(liquidW, liquidH, liquidD, 4, 0.04);
    const liquidMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#E8B872'),
      metalness: 0.0,
      roughness: 0.06,
      transmission: 0.62,
      ior: 1.38,
      thickness: 1.4,
      attenuationColor: new THREE.Color('#C88438'),
      attenuationDistance: 1.6,
      transparent: true,
      opacity: 0.92,
      envMapIntensity: 1.75
    });
    const liquidMesh = new THREE.Mesh(liquidGeo, liquidMat);
    liquidMesh.position.set(0, 0.14, 0);
    bottleGroup.add(liquidMesh);

    // Mặt thoáng tinh chất (meniscus sáng nhẹ)
    const meniscusGeo = new THREE.PlaneGeometry(liquidW - 0.04, liquidD - 0.04);
    const meniscusMat = new THREE.MeshPhysicalMaterial({
      color: '#FCE4B8',
      roughness: 0.04,
      metalness: 0.08,
      transparent: true,
      opacity: 0.55,
      side: THREE.DoubleSide
    });
    const meniscusMesh = new THREE.Mesh(meniscusGeo, meniscusMat);
    meniscusMesh.rotation.x = -Math.PI / 2;
    meniscusMesh.position.set(0, 0.14 + liquidH * 0.5 + 0.002, 0);
    bottleGroup.add(meniscusMesh);

    // 5d. Ống hút thủy tinh mảnh cong nhẹ vào góc đáy chai
    const tubeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, bottleH * 0.5 + 0.08, 0),
      new THREE.Vector3(0.05, 0.55, 0.02),
      new THREE.Vector3(0.24, -0.35, 0.08),
      new THREE.Vector3(0.62, -0.88, 0.18)
    ]);
    const dipTubeGeo = new THREE.TubeGeometry(tubeCurve, 28, 0.024, 10, false);
    const dipTubeMat = new THREE.MeshPhysicalMaterial({
      color: '#FFFDF8',
      roughness: 0.08,
      transmission: 0.85,
      transparent: true,
      opacity: 0.55,
      ior: 1.48
    });
    const dipTubeMesh = new THREE.Mesh(dipTubeGeo, dipTubeMat);
    bottleGroup.add(dipTubeMesh);

    // 5e. Vật liệu vàng 24K gương bóng cho biểu tượng Cassandra & đầu xịt
    const polishedGoldMat = new THREE.MeshPhysicalMaterial({
      color: '#F1CA70',
      metalness: 0.98,
      roughness: 0.08,
      clearcoat: 0.7,
      clearcoatRoughness: 0.05,
      envMapIntensity: 2.7
    });

    // Biểu tượng YSL Cassandra ôm gập 90° quanh góc trái chai
    const yslEmblemGroup = buildWrappedYslCassandraMonogram(polishedGoldMat, bottleW, bottleD, cornerR);
    bottleGroup.add(yslEmblemGroup);

    // 5f. Cổ xích vàng dệt guilloché tinh xảo + 2 vòng viền trơn trên/dưới
    const collarBaseY = bottleH * 0.5;
    const { bumpMap: chainBumpMap, colorMap: chainColorMap } = createGoldChainTextures();
    const chainCollarGeo = new THREE.CylinderGeometry(0.415, 0.425, 0.44, 64, 1, false);
    const chainCollarMat = new THREE.MeshStandardMaterial({
      map: chainColorMap,
      bumpMap: chainBumpMap,
      bumpScale: 0.042,
      metalness: 0.94,
      roughness: 0.24,
      envMapIntensity: 2.4
    });
    const chainCollarMesh = new THREE.Mesh(chainCollarGeo, chainCollarMat);
    chainCollarMesh.position.set(0, collarBaseY + 0.22, 0);
    chainCollarMesh.castShadow = true;
    bottleGroup.add(chainCollarMesh);

    const trimRingGeo = new THREE.TorusGeometry(0.422, 0.026, 16, 64);
    const bottomTrim = new THREE.Mesh(trimRingGeo, polishedGoldMat);
    bottomTrim.rotation.x = Math.PI / 2;
    bottomTrim.position.set(0, collarBaseY + 0.015, 0);
    bottleGroup.add(bottomTrim);

    const topTrim = new THREE.Mesh(trimRingGeo, polishedGoldMat);
    topTrim.rotation.x = Math.PI / 2;
    topTrim.position.set(0, collarBaseY + 0.43, 0);
    bottleGroup.add(topTrim);

    // 5g. Đầu vòi xịt mạ vàng bên trong (lộ ra khi bấm Mở Nắp)
    const atomizerGroup = new THREE.Group();
    atomizerGroup.position.set(0, collarBaseY + 0.44, 0);
    const atomCylGeo = new THREE.CylinderGeometry(0.24, 0.26, 0.42, 40);
    const atomMesh = new THREE.Mesh(atomCylGeo, polishedGoldMat);
    atomMesh.position.y = 0.21;
    atomizerGroup.add(atomMesh);

    const nozzleDotGeo = new THREE.CylinderGeometry(0.042, 0.042, 0.03, 20);
    const nozzleDotMat = new THREE.MeshStandardMaterial({ color: '#141414', roughness: 0.5 });
    const nozzleDot = new THREE.Mesh(nozzleDotGeo, nozzleDotMat);
    nozzleDot.rotation.x = Math.PI / 2;
    nozzleDot.position.set(0, 0.28, 0.242);
    atomizerGroup.add(nozzleDot);
    bottleGroup.add(atomizerGroup);

    // 5h. Nắp đen sơn mài bóng vát chéo bất đối xứng (~19°)
    const blackLacquerMat = new THREE.MeshPhysicalMaterial({
      color: '#0A0A0D',
      metalness: 0.14,
      roughness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.035,
      reflectivity: 0.95,
      envMapIntensity: 2.3
    });
    const capGroup = new THREE.Group();
    const closedCapY = collarBaseY + 0.445;
    capGroup.position.set(0, closedCapY, 0);
    const blackCapMesh = buildAsymmetricBlackCap(blackLacquerMat);
    capGroup.add(blackCapMesh);
    bottleGroup.add(capGroup);

    // 6. Bóng đổ mềm + vệt ánh vàng khúc xạ dưới đáy chai
    const shadowTex = createCausticShadowTexture();
    const shadowPlaneGeo = new THREE.PlaneGeometry(4.6, 4.6);
    const shadowPlaneMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false
    });
    const shadowPlane = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.set(0, -bottleH * 0.5 - 0.36, 0);
    scene.add(shadowPlane);

    // 7. OrbitControls tương tác xoay 360° mượt
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.065;
    controls.enablePan = false;
    controls.minDistance = 3.8;
    controls.maxDistance = 8.8;
    controls.minPolarAngle = Math.PI * 0.14;
    controls.maxPolarAngle = Math.PI * 0.62;
    controls.target.set(...CAMERA_PRESETS.hero.target);

    let activePresetKey = stateRef.current.cameraPreset;
    let isTransitioningCamera = false;
    const desiredCamPos = new THREE.Vector3(...CAMERA_PRESETS.hero.pos);
    const desiredTarget = new THREE.Vector3(...CAMERA_PRESETS.hero.target);

    const onControlStart = () => {
      stateRef.current.isUserInteracting = true;
      isTransitioningCamera = false;
    };
    const onControlEnd = () => {
      stateRef.current.isUserInteracting = false;
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('end', onControlEnd);

    // 8. Responsive ResizeObserver
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(100, entry.contentRect.width);
        const h = Math.max(100, entry.contentRect.height);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(container);

    // 9. Animation Loop 60 FPS
    let frameId = 0;
    const clock = new THREE.Clock();
    const edpColor = new THREE.Color('#E8B872');
    const leParfumColor = new THREE.Color('#C4752C');
    const edpAtten = new THREE.Color('#C88438');
    const leParfumAtten = new THREE.Color('#8F3E12');

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      // Đồng bộ sắc độ tinh chất & kích thước theo dung tích (30ml / 50ml / 90ml Le Parfum)
      const isLeParfum = stateRef.current.variantId === 'YSL-LIBRE-90ML';
      const targetScale =
        stateRef.current.variantId === 'YSL-LIBRE-30ML'
          ? 0.92
          : isLeParfum
            ? 1.07
            : 1.0;

      bottleGroup.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.08);
      liquidMat.color.lerp(isLeParfum ? leParfumColor : edpColor, 0.08);
      liquidMat.attenuationColor.lerp(isLeParfum ? leParfumAtten : edpAtten, 0.08);

      // Hiệu ứng mở / đóng nắp mượt
      const targetCapY = stateRef.current.capOpen ? closedCapY + 1.05 : closedCapY;
      const targetCapRotZ = stateRef.current.capOpen ? -0.1 : 0;
      capGroup.position.y += (targetCapY - capGroup.position.y) * Math.min(1, dt * 8.5);
      capGroup.rotation.z += (targetCapRotZ - capGroup.rotation.z) * Math.min(1, dt * 8.5);

      // Chuyển góc camera khi người dùng bấm preset
      if (activePresetKey !== stateRef.current.cameraPreset) {
        activePresetKey = stateRef.current.cameraPreset;
        const preset = CAMERA_PRESETS[activePresetKey] || CAMERA_PRESETS.hero;
        desiredCamPos.set(...preset.pos);
        desiredTarget.set(...preset.target);
        isTransitioningCamera = true;
      }

      if (isTransitioningCamera) {
        camera.position.lerp(desiredCamPos, Math.min(1, dt * 5.2));
        controls.target.lerp(desiredTarget, Math.min(1, dt * 5.2));
        if (camera.position.distanceTo(desiredCamPos) < 0.03) {
          isTransitioningCamera = false;
        }
      }

      // Xoay nhẹ toàn cảnh khi không tương tác
      controls.autoRotate = Boolean(stateRef.current.autoRotate) && !stateRef.current.isUserInteracting && !isTransitioningCamera;
      controls.autoRotateSpeed = 1.15;

      // Nhịp thở siêu nhẹ cho cảm giác sống động sang trọng
      bottleGroup.position.y = -0.35 + Math.sin(elapsed * 1.4) * 0.028;

      controls.update();
      renderer.render(scene, camera);
    };

    animate();

    // 10. Cleanup toàn diện tránh rò rỉ bộ nhớ GPU
    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('end', onControlEnd);
      controls.dispose();

      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });

      chainBumpMap.dispose();
      chainColorMap.dispose();
      shadowTex.dispose();
      envRT.dispose();
      renderer.dispose();
      if (renderer.domElement && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="w-full h-full cursor-grab active:cursor-grabbing"
      aria-label="Mô hình 3D tương tác 360 độ Nước Hoa Yves Saint Laurent Libre Eau De Parfum"
    />
  );
}
