"use client";

import { Canvas } from "@react-three/fiber";
import { OrbitControls, useGLTF } from "@react-three/drei";
import { useMemo } from "react";
import * as THREE from "three";
import { MATERIALS, type CapturedUniform } from "./Scene3Materials";

// One of the site's three.js scenes, exported from the running page: 3 meshes
// in public/models/scene3.glb, with the site's shader materials put back.
// The camera starts where the site's did; the motion and interaction were the
// site's own code, so OrbitControls lets you look around instead.

const textures = new THREE.TextureLoader();

function uniformValue(v: CapturedUniform): unknown {
  if (Array.isArray(v)) return v.map(uniformValue);
  if (v && typeof v === "object") {
    if ("color" in v) return new THREE.Color(v.color);
    if ("texture" in v) return v.texture ? textures.load(v.texture) : null;
    if ("array" in v) {
      const a = v.array;
      return a.length === 2
        ? new THREE.Vector2(...a)
        : a.length === 3
          ? new THREE.Vector3(...a)
          : a.length === 4
            ? new THREE.Vector4(...a)
            : a.length === 9
              ? new THREE.Matrix3().fromArray(a)
              : a.length === 16
                ? new THREE.Matrix4().fromArray(a)
                : a;
    }
  }
  return v;
}

function Model() {
  const { scene } = useGLTF("/scene3/scene3.glb");
  useMemo(() => {
    scene.traverse((o) => {
      const m = MATERIALS[o.name];
      if (!m || !(o as THREE.Mesh).isMesh) return;
      (o as THREE.Mesh).material = new THREE.ShaderMaterial({
        vertexShader: m.vertexShader,
        fragmentShader: m.fragmentShader,
        uniforms: Object.fromEntries(Object.entries(m.uniforms).map(([k, v]) => [k, { value: uniformValue(v) }])),
        transparent: m.transparent,
        side: m.side as THREE.Side,
        depthWrite: m.depthWrite,
        blending: m.blending as THREE.Blending,
      });
    });
  }, [scene]);
  return <primitive object={scene} />;
}

export default function Scene3() {
  return (
    <Canvas camera={{ fov: 100, position: [0, 0, 0] as [number, number, number], near: 0.1, far: 1000 }}>
      <color attach="background" args={["#000000"]} />
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 5, 4]} intensity={1.2} />
      <Model />
      <OrbitControls />
    </Canvas>
  );
}

useGLTF.preload("/scene3/scene3.glb");
