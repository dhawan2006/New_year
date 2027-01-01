import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import fullscreenVert from "@/shaders/home-relief/fullscreen.vert";
import flowmapFrag from "@/shaders/home-relief/flowmap.frag";
import bgFrag from "@/shaders/home-relief/bg.frag";
import reliefVert from "@/shaders/home-relief/relief.vert";
import reliefFrag from "@/shaders/home-relief/relief.frag";
import loaderLineVert from "@/shaders/home-relief/loader-line.vert";
import loaderLineFrag from "@/shaders/home-relief/loader-line.frag";
import inkMaskFrag from "@/shaders/home-relief/ink-mask.frag";
import { withBasePath } from "@/lib/paths";

export interface HomeReliefOptions {
  onProgress?: (progress: number) => void;
  onReady?: () => void;
  onError?: (err: unknown) => void;
  isMobile?: boolean;
}

export interface HomeReliefState {
  scrollY: number;
  pointerX: number; // normalized [0, 1]
  pointerY: number; // normalized [0, 1] (bottom-left origin)
  fastScroll: number;
  darkTransition: number;
  opacity: number;
  cameraZoom: number;
  inkMask?: number;
  loadProgress: number;
  fadeProgress: number;
  loaderLineRect?: { x: number; y: number; width: number } | null;
}

export interface HomeReliefController {
  resize: (width: number, height: number) => void;
  update: (state: HomeReliefState, dt: number) => void;
  triggerBloom: () => void;
  dispose: () => void;
}

const SECTION_HEIGHT = 9.995;
const ASPECT_MULTIPLIER = 1.33;
const CAMERA_DISTANCE = 15;
const BASE_FOV = 30;
const SLOW_ZOOM = 1.0;
const FAST_ZOOM = 0.6;
const SCROLL_SPEED = 0.25;

function createFullscreenTriangle(): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute(
    "position",
    new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3),
  );
  geo.setAttribute(
    "uv",
    new THREE.BufferAttribute(new Float32Array([0, 0, 2, 0, 0, 2]), 2),
  );
  return geo;
}

function getViewportSize(camera: THREE.PerspectiveCamera) {
  const fovRad = (camera.fov * Math.PI) / 180;
  const height = 2 * Math.tan(fovRad / 2) * camera.position.z;
  const width = height * camera.aspect;
  return { width, height };
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

export function createHomeReliefScene(
  canvas: HTMLCanvasElement,
  options: HomeReliefOptions = {},
): HomeReliefController {
  const isMobile = options.isMobile ?? window.innerWidth < 768;
  let disposed = false;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.autoClear = true;

  const width = canvas.clientWidth || window.innerWidth;
  const height = canvas.clientHeight || window.innerHeight;
  renderer.setSize(width, height, false);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(BASE_FOV, width / height, 5, 20);
  camera.position.z = CAMERA_DISTANCE;

  // Flowmap ping-pong buffers
  const flowSize = 256;
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
  const rtOptions: THREE.RenderTargetOptions = {
    type: isIOS ? THREE.HalfFloatType : THREE.UnsignedByteType,
    depthBuffer: false,
    stencilBuffer: false,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
  };
  let flowRead = new THREE.WebGLRenderTarget(flowSize, flowSize, rtOptions);
  let flowWrite = new THREE.WebGLRenderTarget(flowSize, flowSize, rtOptions);

  const fallbackTex = new THREE.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1);
  fallbackTex.needsUpdate = true;

  const flowUniform = { value: flowRead.texture as THREE.Texture };
  const tMaskNoise = { value: fallbackTex as THREE.Texture };
  const tPlaster = { value: fallbackTex as THREE.Texture };
  const uTime = { value: 0 };
  const uResolution = { value: new THREE.Vector2(width * renderer.getPixelRatio(), height * renderer.getPixelRatio()) };
  const uAspect = { value: width / height };
  const uDPR = { value: renderer.getPixelRatio() };
  const uScreenScroll = { value: 0 };
  const uScrollSpeed = { value: 0 };
  const uFastScroll = { value: 0 };
  const uOpacity = { value: 1 };
  const uSwitchColorTransition = { value: 0 };
  const uTextureStrength = { value: 1 };
  const uGradientStrength = { value: 0.17 };

  const flowMouse = new THREE.Vector2(-1, -1);
  const flowVelocity = new THREE.Vector2(0, 0);
  const targetPointer = new THREE.Vector2(-1, -1);
  const prevPointer = new THREE.Vector2(-1, -1);
  const rawVelocity = new THREE.Vector2(0, 0);
  const ambientMouse = new THREE.Vector2(0.35, 0.52);
  const ambientTarget = new THREE.Vector2(0.65, 0.48);
  const ambientVelocity = new THREE.Vector2(0.25, 0.15);
  let ambientTimer = 0;

  const fullscreenGeo = createFullscreenTriangle();
  const flowScene = new THREE.Scene();
  const flowCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const flowMat = new THREE.ShaderMaterial({
    vertexShader: fullscreenVert,
    fragmentShader: flowmapFrag,
    uniforms: {
      tMap: flowUniform,
      uFalloff: { value: 0.38 * 0.5 },
      uAlpha: { value: 1.0 },
      uDissipation: { value: 0.953 },
      uDeltaMult: { value: 1.0 },
      uOffset: { value: 0 },
      uAspect,
      uMouse: { value: flowMouse },
      uVelocity: { value: flowVelocity },
      uMouse2: { value: ambientMouse },
      uVelocity2: { value: ambientVelocity },
      tNoise: tMaskNoise,
      uTime,
    },
    depthTest: false,
    depthWrite: false,
  });
  const flowMesh = new THREE.Mesh(fullscreenGeo, flowMat);
  flowScene.add(flowMesh);

  // Background plaster gradient plane
  const bgMat = new THREE.ShaderMaterial({
    vertexShader: fullscreenVert,
    fragmentShader: bgFrag,
    uniforms: {
      uGradientStrength,
      tPlaster,
      uTextureStrength,
      uSwitchColorTransition,
    },
    depthWrite: false,
    depthTest: false,
  });
  const bgMesh = new THREE.Mesh(fullscreenGeo, bgMat);
  bgMesh.frustumCulled = false;
  bgMesh.renderOrder = -1;
  scene.add(bgMesh);

  // Loader line overlay scene
  const loaderScene = new THREE.Scene();
  const loaderGeo = new THREE.PlaneGeometry(2, 2);
  const loaderMat = new THREE.ShaderMaterial({
    vertexShader: loaderLineVert,
    fragmentShader: loaderLineFrag,
    uniforms: {
      uDpr: uDPR,
      uResolution,
      uColor: { value: new THREE.Color(0x000000) },
      uLoadProgress: { value: 0 },
      uFadeProgress: { value: 0 },
      uTime,
      uMeshSize: { value: new THREE.Vector4(-0.9, -0.1, 0.9, 0.5) },
      uPosition: { value: new THREE.Vector2(0.05, 0.5) },
      uWidth: { value: 0.9 },
    },
    depthTest: false,
    depthWrite: false,
    transparent: true,
  });
  const loaderMesh = new THREE.Mesh(loaderGeo, loaderMat);
  loaderScene.add(loaderMesh);

  // Smoky ink-bloom overlay scene (exact original Menu hover mask from immersive-g.com)
  const inkScene = new THREE.Scene();
  const inkMat = new THREE.ShaderMaterial({
    vertexShader: fullscreenVert,
    fragmentShader: inkMaskFrag,
    uniforms: {
      uTime,
      uResolution,
      tMaskNoise,
      uMaskTransition: { value: 0 },
      uNoiseScale: { value: 0.63 },
      uNoiseOffset: { value: new THREE.Vector2(-2.3, 0) },
    },
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });
  const inkMesh = new THREE.Mesh(fullscreenGeo, inkMat);
  inkMesh.frustumCulled = false;
  inkScene.add(inkMesh);

  const reliefSections: THREE.Mesh[] = [];
  const loadedTextures: THREE.Texture[] = [];
  const loadedMaterials: THREE.Material[] = [];
  const loadedGeometries: THREE.BufferGeometry[] = [];
  let sectionsPerLine = 1;
  let scrollLast = 0;
  let scrollDelta = 0;
  let ready = false;
  let viewH = height;

  // Texture + GLB loading
  const textureLoader = new THREE.TextureLoader();
  const dracoLoader = new DRACOLoader();
  dracoLoader.setDecoderPath(withBasePath("/3d/decoders/draco/"));
  const gltfLoader = new GLTFLoader();
  gltfLoader.setDRACOLoader(dracoLoader);

  const glbPath = withBasePath(
    isMobile
      ? "/webgl/home/reliefs_low_compressed.glb"
      : "/webgl/home/reliefs_high_compressed.glb",
  );

  let progressParts = { noise: 0, atten: 0, plaster: 0, glb: 0 };
  const emitProgress = () => {
    const total = progressParts.noise * 0.1 + progressParts.atten * 0.1 + progressParts.plaster * 0.1 + progressParts.glb * 0.7;
    options.onProgress?.(Math.min(1, total));
  };

  function loadTex(url: string, wrap: THREE.Wrapping, key: "noise" | "atten" | "plaster"): Promise<THREE.Texture> {
    return new Promise((resolve) => {
      textureLoader.load(
        url,
        (tex) => {
          if (disposed) {
            tex.dispose();
            resolve(fallbackTex);
            return;
          }
          tex.wrapS = tex.wrapT = wrap;
          loadedTextures.push(tex);
          progressParts[key] = 1;
          emitProgress();
          resolve(tex);
        },
        undefined,
        () => {
          progressParts[key] = 1;
          emitProgress();
          resolve(fallbackTex);
        },
      );
    });
  }

  // Start loading all resources in parallel
  Promise.all([
    loadTex(withBasePath("/webgl/global/noises/mask-noise.png"), THREE.RepeatWrapping, "noise"),
    loadTex(withBasePath("/webgl/global/noises/rgb-attenuation-0,9.png"), THREE.MirroredRepeatWrapping, "atten"),
    loadTex(withBasePath("/webgl/home/plaster.jpg"), THREE.RepeatWrapping, "plaster"),
    new Promise<THREE.Group | null>((resolve) => {
      gltfLoader.load(
        glbPath,
        (gltf) => {
          progressParts.glb = 1;
          emitProgress();
          resolve(gltf.scene);
        },
        (evt) => {
          if (evt.total > 0) {
            progressParts.glb = evt.loaded / evt.total;
            emitProgress();
          }
        },
        (err) => {
          options.onError?.(err);
          progressParts.glb = 1;
          emitProgress();
          resolve(null);
        },
      );
    }),
  ]).then(([maskNoiseTex, attenNoiseTex, plasterTex, gltfScene]) => {
    if (disposed) return;

    tMaskNoise.value = maskNoiseTex;
    tPlaster.value = plasterTex;

    if (gltfScene) {
      const rowCounts: Record<number, number> = {};
      const rows: number[] = [];

      gltfScene.children.forEach((child) => {
        const mesh = child as THREE.Mesh;
        if (!mesh.isMesh || !mesh.geometry) return;

        const stdMat = mesh.material as THREE.MeshStandardMaterial;
        const bake1 = stdMat?.map ?? fallbackTex;
        const bake2 = stdMat?.emissiveMap ?? fallbackTex;
        if (stdMat?.map) loadedTextures.push(stdMat.map);
        if (stdMat?.emissiveMap) loadedTextures.push(stdMat.emissiveMap);

        const rowKey = Math.round(mesh.position.y);
        rowCounts[rowKey] = (rowCounts[rowKey] || 0) + 1;
        if (rowCounts[rowKey] > sectionsPerLine) sectionsPerLine = rowCounts[rowKey];
        if (!rows.includes(rowKey)) rows.push(rowKey);
        const renderOrder = rows.indexOf(rowKey);

        const mat = new THREE.ShaderMaterial({
          vertexShader: reliefVert,
          fragmentShader: reliefFrag,
          uniforms: {
            uResolution,
            uAspect,
            uDPR,
            uTime,
            uScrollSpeed,
            uScreenScroll,
            uOpacity,
            uSwitchColorTransition,
            tMaskNoise: { value: attenNoiseTex },
            tFlow: flowUniform,
            tPlaster,
            uTextureStrength,
            uGradientStrength,
            tFluidFlowmap: flowUniform,
            uFastScroll,
            uBrightnessFactor: { value: isMobile ? 0.5 : 0.6 },
            uBrightnessOffset: { value: isMobile ? 0.6 : 0.4 },
            tBake1: { value: bake1 },
            tBake2: { value: bake2 },
          },
        });

        loadedGeometries.push(mesh.geometry);
        loadedMaterials.push(mat);

        const reliefMesh = new THREE.Mesh(mesh.geometry, mat);
        reliefMesh.position.copy(mesh.position);
        reliefMesh.scale.copy(mesh.scale);
        reliefMesh.renderOrder = renderOrder;
        reliefSections.push(reliefMesh);
        scene.add(reliefMesh);
      });
    }

    // Seed ambient ripple so the hero birds emerge softly right on first frame
    for (let i = 0; i < 8; i++) {
      ambientMouse.set(0.5 + (Math.random() - 0.5) * 0.45, 0.5 + (Math.random() - 0.5) * 0.25);
      ambientVelocity.set(0.8, 0.6);
      renderer.setRenderTarget(flowWrite);
      renderer.render(flowScene, flowCamera);
      renderer.setRenderTarget(null);
      const tmp = flowRead;
      flowRead = flowWrite;
      flowWrite = tmp;
      flowUniform.value = flowRead.texture;
    }

    ready = true;
    options.onReady?.();
  });

  function updateCamera(aspect: number, fastScroll: number, cameraZoom: number) {
    camera.aspect = aspect;
    const h = (ASPECT_MULTIPLIER * (SECTION_HEIGHT - 0.1)) / Math.max(aspect, 0.1);
    const fovCalc = Math.atan(h / (CAMERA_DISTANCE * 2)) * 2 * (180 / Math.PI);
    camera.fov = Math.min(BASE_FOV, fovCalc);
    camera.zoom = lerp(SLOW_ZOOM, FAST_ZOOM, fastScroll) * cameraZoom;
    camera.updateProjectionMatrix();
  }

  function resize(w: number, h: number) {
    if (disposed || w <= 0 || h <= 0) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    viewH = h;
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    uDPR.value = dpr;
    uResolution.value.set(w * dpr, h * dpr);
    uAspect.value = w / h;
    updateCamera(w / h, uFastScroll.value, 1);
  }

  function update(state: HomeReliefState, dt: number) {
    if (disposed) return;
    const clampedDt = Math.min(Math.max(dt, 0.001), 0.05);
    uTime.value += clampedDt;
    uFastScroll.value = state.fastScroll;
    uOpacity.value = state.opacity;
    uSwitchColorTransition.value = state.darkTransition;

    // Smooth ambient bird reveal movement
    ambientTimer += clampedDt;
    if (ambientTimer > 1.8) {
      ambientTimer = 0;
      const angle = Math.random() * Math.PI * 2;
      ambientTarget.set(
        Math.min(0.88, Math.max(0.12, 0.5 + Math.cos(angle) * (0.2 + Math.random() * 0.2))),
        Math.min(0.75, Math.max(0.25, 0.5 + Math.sin(angle) * (0.12 + Math.random() * 0.15))),
      );
    }
    ambientMouse.lerp(ambientTarget, clampedDt * 0.65);
    ambientVelocity.set(0.55, 0.45);

    // Pointer flow input
    if (state.pointerX >= 0 && state.pointerY >= 0) {
      if (prevPointer.x < 0) prevPointer.set(state.pointerX, state.pointerY);
      rawVelocity.set(
        (state.pointerX - prevPointer.x) * 2.5,
        (state.pointerY - prevPointer.y) * 2.5,
      );
      prevPointer.set(state.pointerX, state.pointerY);
      targetPointer.set(state.pointerX, state.pointerY);
    }
    flowMouse.lerp(targetPointer, 0.4);
    flowVelocity.lerp(rawVelocity, rawVelocity.length() > 0.0001 ? 0.12 : 0.04);
    rawVelocity.multiplyScalar(0.88);

    // Scroll wrapping of the sculpted relief sections
    const scrollNorm = (-state.scrollY / Math.max(viewH, 1)) * SCROLL_SPEED;
    scene.position.y = scrollNorm * -SECTION_HEIGHT;
    const viewport = getViewportSize(camera);
    uScreenScroll.value = (scene.position.y * FAST_ZOOM) / Math.max(viewport.height, 0.001);

    if (reliefSections.length > 0) {
      const totalHeight = (reliefSections.length / Math.max(sectionsPerLine, 1)) * SECTION_HEIGHT;
      const half = totalHeight * 0.5;
      for (const sec of reliefSections) {
        const worldY = sec.position.y + scene.position.y;
        if (worldY < -half) sec.position.y += totalHeight;
        if (worldY > half) sec.position.y -= totalHeight;
      }
    }

    scrollDelta = uScreenScroll.value - scrollLast;
    scrollDelta = Math.min(0.2, Math.abs(scrollDelta)) * Math.sign(scrollDelta);
    scrollLast = uScreenScroll.value;
    uScrollSpeed.value += (scrollDelta * 5 - uScrollSpeed.value) * 0.04;

    // Step flowmap ping-pong
    flowMat.uniforms.uDeltaMult.value = Math.min(clampedDt * 1000, 32) / 16;
    flowMat.uniforms.uOffset.value = -scrollDelta;
    renderer.setRenderTarget(flowWrite);
    renderer.render(flowScene, flowCamera);
    renderer.setRenderTarget(null);
    const tmp = flowRead;
    flowRead = flowWrite;
    flowWrite = tmp;
    flowUniform.value = flowRead.texture;

    // Update camera and render main relief scene
    updateCamera(uAspect.value, state.fastScroll, state.cameraZoom);
    renderer.render(scene, camera);

    // Optional loader line pass while loading/fading out
    if (state.fadeProgress < 0.999 && state.loaderLineRect) {
      const w = canvas.clientWidth || window.innerWidth;
      const h = canvas.clientHeight || window.innerHeight;
      loaderMat.uniforms.uLoadProgress.value = state.loadProgress;
      loaderMat.uniforms.uFadeProgress.value = state.fadeProgress;
      loaderMat.uniforms.uPosition.value.set(
        state.loaderLineRect.x / Math.max(w, 1),
        1 - state.loaderLineRect.y / Math.max(h, 1),
      );
      loaderMat.uniforms.uWidth.value = state.loaderLineRect.width / Math.max(w, 1);
      const prevAuto = renderer.autoClear;
      renderer.autoClear = false;
      renderer.render(loaderScene, flowCamera);
      renderer.autoClear = prevAuto;
    }

    // Smoky ink-bloom pass when hovering "dhawan"
    const inkTransition = state.inkMask ?? 0;
    if (inkTransition > 0.005) {
      inkMat.uniforms.uMaskTransition.value = inkTransition;
      const prevAuto = renderer.autoClear;
      renderer.autoClear = false;
      renderer.render(inkScene, flowCamera);
      renderer.autoClear = prevAuto;
    }

    if (!ready) {
      // Keep clearing smoothly even before GLB finishes
      return;
    }
  }

  function triggerBloom() {
    if (disposed) return;
    // Sweep a soft sequence of ripples across the center so the bas-relief birds breathe open on unlock.
    for (let i = 0; i < 6; i++) {
      const t = i / 5;
      ambientMouse.set(0.32 + t * 0.36, 0.5 + Math.sin(t * Math.PI) * 0.08);
      ambientVelocity.set(1.1, 0.85);
      renderer.setRenderTarget(flowWrite);
      renderer.render(flowScene, flowCamera);
      renderer.setRenderTarget(null);
      const tmp = flowRead;
      flowRead = flowWrite;
      flowWrite = tmp;
      flowUniform.value = flowRead.texture;
    }
  }

  function dispose() {
    disposed = true;
    dracoLoader.dispose();
    flowRead.dispose();
    flowWrite.dispose();
    fullscreenGeo.dispose();
    loaderGeo.dispose();
    flowMat.dispose();
    bgMat.dispose();
    loaderMat.dispose();
    inkMat.dispose();
    fallbackTex.dispose();
    loadedTextures.forEach((t) => t.dispose());
    loadedMaterials.forEach((m) => m.dispose());
    loadedGeometries.forEach((g) => g.dispose());
    renderer.dispose();
    renderer.forceContextLoss();
  }

  return { resize, update, triggerBloom, dispose };
}
