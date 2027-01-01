"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { ensureGsap } from "@/lib/motion/gsap";
import fullscreenVert from "@/shaders/home-relief/fullscreen.vert";
import flowmapFrag from "@/shaders/home-relief/flowmap.frag";
import videoHoverFrag from "@/shaders/video-hover/video-hover.frag";
import { withBasePath } from "@/lib/paths";

export interface VideoHoverFrameProps {
  src: string;
  width: number;
  height: number;
  reducedMotion: boolean;
  frameRef?: React.RefObject<HTMLButtonElement | null>;
  videoRef?: React.RefObject<HTMLVideoElement | null>;
}

export default function VideoHoverFrame({
  src,
  width,
  height,
  reducedMotion,
  frameRef: externalFrameRef,
  videoRef: externalVideoRef,
}: VideoHoverFrameProps) {
  const localFrameRef = useRef<HTMLButtonElement | null>(null);
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const frameRef = externalFrameRef ?? localFrameRef;
  const videoRef = externalVideoRef ?? localVideoRef;

  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const cursorTextRef = useRef<HTMLSpanElement | null>(null);

  const [soundOn, setSoundOn] = useState(false);
  const [isOver, setIsOver] = useState(false);
  const [webglReady, setWebglReady] = useState(false);
  const [isTouch, setIsTouch] = useState(false);

  const hoverTargetRef = useRef(0);
  const mouseTargetRef = useRef({ x: 0.5, y: 0.5 });
  const cursorPxRef = useRef({ x: 0, y: 0 });
  const cursorEasedRef = useRef({ x: 0, y: 0 });
  const reducedRef = useRef(reducedMotion);
  reducedRef.current = reducedMotion;

  useEffect(() => {
    setIsTouch("ontouchstart" in window || navigator.maxTouchPoints > 0);
  }, []);

  // Autoplay muted when scrolled into view and pause cleanly when off-screen.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            video.play().catch(() => {});
          } else {
            video.pause();
          }
        });
      },
      { threshold: 0.2, rootMargin: "160px 0px" },
    );
    io.observe(video);
    return () => io.disconnect();
  }, [videoRef]);

  // Letter-by-letter GSAP reveal for floating cursor text (exact CustomCursor.tsx motion).
  useEffect(() => {
    const el = cursorTextRef.current;
    if (!el || !isOver || isTouch) return;
    if (reducedMotion) {
      el.querySelectorAll("span").forEach((s) => {
        (s as HTMLElement).style.opacity = "1";
      });
      return;
    }
    const gsap = ensureGsap();
    const chars = el.querySelectorAll("span");
    const tween = gsap.fromTo(
      chars,
      { opacity: 0 },
      { opacity: 1, duration: 0.7, stagger: 0.35 / Math.max(1, chars.length), ease: "power2.out" },
    );
    return () => {
      tween.kill();
    };
  }, [isOver, soundOn, isTouch, reducedMotion]);

  // Dedicated Three.js fluid-ripple hover shader over the VideoTexture.
  useEffect(() => {
    const host = canvasHostRef.current;
    const video = videoRef.current;
    if (!host || !video || reducedMotion) return;

    const canvas = document.createElement("canvas");
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    canvas.style.position = "absolute";
    canvas.style.inset = "0";
    host.appendChild(canvas);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
      });
    } catch {
      if (canvas.parentNode === host) host.removeChild(canvas);
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = host.clientWidth || 560;
    const h = host.clientHeight || 560;
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const videoTex = new THREE.VideoTexture(video);
    videoTex.minFilter = THREE.LinearFilter;
    videoTex.magFilter = THREE.LinearFilter;
    videoTex.colorSpace = THREE.SRGBColorSpace;

    const fallbackNoise = new THREE.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1);
    fallbackNoise.needsUpdate = true;

    const tMaskNoise = { value: fallbackNoise as THREE.Texture };
    let loadedNoise: THREE.Texture | null = null;
    let disposed = false;

    const loader = new THREE.TextureLoader();
    loader.load(withBasePath("/webgl/global/noises/mask-noise.png"), (tex) => {
      if (disposed) {
        tex.dispose();
        return;
      }
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      loadedNoise = tex;
      tMaskNoise.value = tex;
    });

    // Ping-pong flowmap render targets
    const flowSize = 128;
    const rtOpts: THREE.RenderTargetOptions = {
      type: /iPad|iPhone|iPod/.test(navigator.userAgent) ? THREE.HalfFloatType : THREE.UnsignedByteType,
      depthBuffer: false,
      stencilBuffer: false,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
    };
    let flowRead = new THREE.WebGLRenderTarget(flowSize, flowSize, rtOpts);
    let flowWrite = new THREE.WebGLRenderTarget(flowSize, flowSize, rtOpts);

    const triGeo = new THREE.BufferGeometry();
    triGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3),
    );
    triGeo.setAttribute(
      "uv",
      new THREE.BufferAttribute(new Float32Array([0, 0, 2, 0, 0, 2]), 2),
    );

    const ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const uTime = { value: 0 };
    const uHover = { value: 0 };
    const uResolution = { value: new THREE.Vector2(w * dpr, h * dpr) };
    const flowMouse = new THREE.Vector2(-1, -1);
    const flowVelocity = new THREE.Vector2(0, 0);
    const prevMouse = new THREE.Vector2(-1, -1);
    const rawVel = new THREE.Vector2(0, 0);
    const idleMouse = new THREE.Vector2(-1, -1);
    const idleVel = new THREE.Vector2(0, 0);
    const displayMouse = new THREE.Vector2(0.5, 0.5);

    const flowScene = new THREE.Scene();
    const flowMat = new THREE.ShaderMaterial({
      vertexShader: fullscreenVert,
      fragmentShader: flowmapFrag,
      uniforms: {
        tMap: { value: flowRead.texture },
        uFalloff: { value: 0.24 },
        uAlpha: { value: 1.0 },
        uDissipation: { value: 0.94 },
        uDeltaMult: { value: 1.0 },
        uOffset: { value: 0 },
        uAspect: { value: 1.0 },
        uMouse: { value: flowMouse },
        uVelocity: { value: flowVelocity },
        uMouse2: { value: idleMouse },
        uVelocity2: { value: idleVel },
        tNoise: tMaskNoise,
        uTime,
      },
      depthTest: false,
      depthWrite: false,
    });
    flowScene.add(new THREE.Mesh(triGeo, flowMat));

    const mainScene = new THREE.Scene();
    const mainMat = new THREE.ShaderMaterial({
      vertexShader: fullscreenVert,
      fragmentShader: videoHoverFrag,
      uniforms: {
        uTexture: { value: videoTex },
        tMaskNoise,
        tFlow: { value: flowRead.texture },
        uTime,
        uHover,
        uMouse: { value: displayMouse },
        uResolution,
        uRandom: { value: new THREE.Vector2(0.31, 0.67) },
      },
      depthTest: false,
      depthWrite: false,
    });
    mainScene.add(new THREE.Mesh(triGeo, mainMat));

    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const nw = Math.max(1, Math.round(entry.contentRect.width));
        const nh = Math.max(1, Math.round(entry.contentRect.height));
        const ndpr = Math.min(window.devicePixelRatio || 1, 2);
        renderer.setPixelRatio(ndpr);
        renderer.setSize(nw, nh, false);
        uResolution.value.set(nw * ndpr, nh * ndpr);
      }
    });
    ro.observe(host);

    let rafId = 0;
    let last = performance.now();
    let markedReady = false;
    let inView = false;

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries.some((e) => e.isIntersecting);
      },
      { rootMargin: "200px 0px" },
    );
    io.observe(host);

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      if (disposed || document.hidden || !inView) {
        last = now;
        return;
      }

      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      uTime.value += dt;

      const hoverTarget = hoverTargetRef.current;
      uHover.value += (hoverTarget - uHover.value) * Math.min(1, dt * (hoverTarget > uHover.value ? 4.2 : 3.2));

      // Smoothly update floating cursor label coordinates
      cursorEasedRef.current.x += (cursorPxRef.current.x - cursorEasedRef.current.x) * 0.12;
      cursorEasedRef.current.y += (cursorPxRef.current.y - cursorEasedRef.current.y) * 0.12;
      if (cursorTextRef.current) {
        cursorTextRef.current.style.transform = `translate3d(${cursorEasedRef.current.x}px, ${cursorEasedRef.current.y}px, 0)`;
      }

      // Feed pointer velocity into flowmap ping-pong
      if (hoverTarget > 0.5) {
        const mx = mouseTargetRef.current.x;
        const my = mouseTargetRef.current.y;
        displayMouse.lerp(new THREE.Vector2(mx, my), Math.min(1, dt * 8));
        if (prevMouse.x < 0) prevMouse.set(mx, my);
        rawVel.set((mx - prevMouse.x) * 28, (my - prevMouse.y) * 28);
        prevMouse.set(mx, my);
        flowMouse.lerp(new THREE.Vector2(mx, my), 0.45);
      } else {
        prevMouse.set(-1, -1);
        flowMouse.set(-1, -1);
      }
      flowVelocity.lerp(rawVel, 0.22);
      rawVel.multiplyScalar(0.84);

      if (video.readyState >= 2) {
        flowMat.uniforms.uDeltaMult.value = Math.min(dt * 1000, 32) / 16;
        flowMat.uniforms.tMap.value = flowRead.texture;
        renderer.setRenderTarget(flowWrite);
        renderer.render(flowScene, ortho);
        renderer.setRenderTarget(null);
        const tmp = flowRead;
        flowRead = flowWrite;
        flowWrite = tmp;

        mainMat.uniforms.tFlow.value = flowRead.texture;
        renderer.render(mainScene, ortho);

        if (!markedReady) {
          markedReady = true;
          setWebglReady(true);
        }
      }
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      flowRead.dispose();
      flowWrite.dispose();
      triGeo.dispose();
      flowMat.dispose();
      mainMat.dispose();
      videoTex.dispose();
      fallbackNoise.dispose();
      loadedNoise?.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      if (canvas.parentNode === host) host.removeChild(canvas);
    };
  }, [reducedMotion, videoRef]);

  const updatePointer = (e: React.PointerEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    cursorPxRef.current = { x: px, y: py };
    mouseTargetRef.current = {
      x: Math.min(1, Math.max(0, px / Math.max(rect.width, 1))),
      y: Math.min(1, Math.max(0, 1 - py / Math.max(rect.height, 1))),
    };
  };

  const handleEnter = (e: React.PointerEvent<HTMLButtonElement>) => {
    updatePointer(e);
    cursorEasedRef.current = { ...cursorPxRef.current };
    hoverTargetRef.current = 1;
    setIsOver(true);
  };

  const handleMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    updatePointer(e);
    if (hoverTargetRef.current === 0) {
      hoverTargetRef.current = 1;
      setIsOver(true);
    }
  };

  const handleLeave = () => {
    hoverTargetRef.current = 0;
    setIsOver(false);
  };

  const toggleSound = () => {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !video.muted;
    video.muted = nextMuted;
    setSoundOn(!nextMuted);
    if (!nextMuted) {
      video.play().catch(() => {});
    }
  };

  const cursorLabel = soundOn ? "Mute" : "Unmute";

  return (
    <button
      ref={frameRef}
      type="button"
      className={`ig-video-frame${isOver ? " is-over" : ""}`}
      onPointerEnter={handleEnter}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      onClick={toggleSound}
      aria-label={soundOn ? "Mute video" : "Unmute video"}
    >
      <video
        ref={videoRef}
        src={src}
        width={width}
        height={height}
        muted
        loop
        playsInline
        preload="metadata"
        className="ig-video-frame__media"
        style={{ opacity: webglReady ? 0 : 1 }}
      />

      <div ref={canvasHostRef} className="ig-video-frame__canvas" aria-hidden="true" />

      {!isTouch && (
        <span
          ref={cursorTextRef}
          key={cursorLabel}
          className={`ig-video-frame__cursor${isOver ? " is-visible" : ""}`}
          aria-hidden="true"
        >
          {cursorLabel.split("").map((ch, idx) => (
            <span key={idx}>{ch === " " ? "\u00A0" : ch}</span>
          ))}
        </span>
      )}

      <span className="ig-video-frame__sound" aria-hidden="true">
        ▸ {soundOn ? "Sound on" : "Sound off"}
      </span>
    </button>
  );
}
