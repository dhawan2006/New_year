import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";

export interface FooterSceneController {
  resize: (width: number, height: number) => void;
  update: (pointerX: number, pointerY: number, visible: boolean, dt: number) => void;
  dispose: () => void;
}

export function createFooterScene(canvas: HTMLCanvasElement): FooterSceneController {
  let disposed = false;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const width = canvas.clientWidth || window.innerWidth;
  const height = canvas.clientHeight || window.innerHeight;
  renderer.setSize(width, height, false);

  const scene = new THREE.Scene();
  let camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 100);
  camera.position.set(0, 1.5, 6);
  const baseCamPos = camera.position.clone();
  const baseCamRot = camera.rotation.clone();

  // Moody dark studio lighting for the sculpted flowers in the footer
  const ambient = new THREE.AmbientLight(0xd8d8dc, 0.55);
  scene.add(ambient);
  const key = new THREE.DirectionalLight(0xffffff, 1.6);
  key.position.set(3, 5, 4);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x9fb4c7, 0.9);
  rim.position.set(-4, 2, -3);
  scene.add(rim);

  const flowerGroup = new THREE.Group();
  scene.add(flowerGroup);

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const dracoLoader = new DRACOLoader();
  dracoLoader.setDecoderPath("/3d/decoders/draco/");
  const gltfLoader = new GLTFLoader();
  gltfLoader.setDRACOLoader(dracoLoader);

  gltfLoader.load("/webgl/footer/footer_compressed.glb", (gltf) => {
    if (disposed) return;

    const root = gltf.scene;
    root.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh) return;
      const name = (mesh.name || "").toLowerCase();
      if (name.includes("proxy") || (mesh.userData && mesh.userData.type === "proxy")) {
        mesh.visible = false;
        return;
      }
      if (mesh.geometry) geometries.push(mesh.geometry);
      const srcMat = mesh.material as THREE.MeshStandardMaterial;
      if (srcMat?.map) textures.push(srcMat.map);
      if (srcMat?.normalMap) textures.push(srcMat.normalMap);
      if (srcMat?.alphaMap) textures.push(srcMat.alphaMap);
      if (srcMat) {
        srcMat.side = THREE.DoubleSide;
        materials.push(srcMat);
      }
    });

    if (gltf.cameras && gltf.cameras.length > 0) {
      const cam = gltf.cameras[0] as THREE.PerspectiveCamera;
      if (cam.isPerspectiveCamera) {
        camera = cam.clone();
        camera.aspect = (canvas.clientWidth || window.innerWidth) / Math.max(canvas.clientHeight || window.innerHeight, 1);
        camera.updateProjectionMatrix();
        baseCamPos.copy(camera.position);
        baseCamRot.copy(camera.rotation);
      }
    }

    flowerGroup.add(root);
  });

  let smoothX = 0;
  let smoothY = 0;
  let elapsed = 0;

  function resize(w: number, h: number) {
    if (disposed || w <= 0 || h <= 0) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  function update(pointerX: number, pointerY: number, visible: boolean, dt: number) {
    if (disposed || !visible) return;
    const clamped = Math.min(Math.max(dt, 0.001), 0.05);
    elapsed += clamped;
    smoothX += (pointerX - 0.5 - smoothX) * Math.min(1, clamped * 3);
    smoothY += (pointerY - 0.5 - smoothY) * Math.min(1, clamped * 3);

    camera.position.x = baseCamPos.x + smoothX * 0.28 + Math.sin(elapsed * 0.35) * 0.06;
    camera.position.y = baseCamPos.y - smoothY * 0.16 + Math.cos(elapsed * 0.28) * 0.04;
    camera.rotation.x = baseCamRot.x - smoothY * 0.03;
    camera.rotation.y = baseCamRot.y - smoothX * 0.05;

    flowerGroup.rotation.z = Math.sin(elapsed * 0.25) * 0.01;
    renderer.render(scene, camera);
  }

  function dispose() {
    disposed = true;
    dracoLoader.dispose();
    textures.forEach((t) => t.dispose());
    materials.forEach((m) => m.dispose());
    geometries.forEach((g) => g.dispose());
    renderer.dispose();
    renderer.forceContextLoss();
  }

  return { resize, update, dispose };
}
