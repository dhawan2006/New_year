"use client";

import { useEffect, useRef, type MutableRefObject } from "react";
import { createHomeReliefScene, type HomeReliefController } from "@/lib/scenes/home-relief/create";

export interface HomeReliefCanvasProps {
  darkTransitionRef: MutableRefObject<number>;
  cameraZoomRef: MutableRefObject<number>;
  inkMaskRef?: MutableRefObject<number>;
  bloomSignal: number;
  reducedMotion?: boolean;
  onProgress?: (progress: number) => void;
  onReady?: () => void;
}

export default function HomeReliefCanvas({
  darkTransitionRef,
  cameraZoomRef,
  inkMaskRef,
  bloomSignal,
  reducedMotion = false,
  onProgress,
  onReady,
}: HomeReliefCanvasProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<HomeReliefController | null>(null);
  const stateRef = useRef({
    scrollY: 0,
    pointerX: -1,
    pointerY: -1,
    fastScroll: 0,
    darkTransition: 0,
    opacity: 1,
    cameraZoom: 1,
    inkMask: 0,
    loadProgress: 1,
    fadeProgress: 1,
  });
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;
  const onProgressRef = useRef(onProgress);
  onProgressRef.current = onProgress;
  const reducedRef = useRef(reducedMotion);
  reducedRef.current = reducedMotion;

  useEffect(() => {
    if (bloomSignal > 0 && !reducedRef.current) {
      controllerRef.current?.triggerBloom();
    }
  }, [bloomSignal]);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;

    // Create canvas imperatively so React Strict Mode remounts never inherit a lost WebGL context.
    const canvas = document.createElement("canvas");
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    canvas.style.position = "absolute";
    canvas.style.inset = "0";
    wrap.appendChild(canvas);

    let controller: HomeReliefController | null = null;
    try {
      controller = createHomeReliefScene(canvas, {
        isMobile: window.innerWidth < 768,
        onProgress: (p) => onProgressRef.current?.(p),
        onReady: () => onReadyRef.current?.(),
        onError: () => onReadyRef.current?.(),
      });
      controllerRef.current = controller;
    } catch {
      onReadyRef.current?.();
      if (canvas.parentNode === wrap) wrap.removeChild(canvas);
      return;
    }

    const onPointerMove = (e: PointerEvent) => {
      if (reducedRef.current) return;
      stateRef.current.pointerX = e.clientX / Math.max(window.innerWidth, 1);
      stateRef.current.pointerY = 1 - e.clientY / Math.max(window.innerHeight, 1);
    };
    const onScroll = () => {
      stateRef.current.scrollY = window.scrollY || document.documentElement.scrollTop || 0;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });

    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        controller?.resize(width, height);
      }
    });
    ro.observe(wrap);

    let rafId = 0;
    let lastTime = performance.now();
    let hidden = document.hidden;

    const onVisibility = () => {
      hidden = document.hidden;
      lastTime = performance.now();
    };
    document.addEventListener("visibilitychange", onVisibility);

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      if (hidden || !controller) return;

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const s = stateRef.current;
      const damp = reducedRef.current ? 1 : Math.min(1, dt * 4.5);
      const inkTarget = inkMaskRef?.current ?? 0;
      const inkDamp = reducedRef.current ? 1 : Math.min(1, dt * (inkTarget > s.inkMask ? 3.2 : 2.6));
      s.darkTransition += (darkTransitionRef.current - s.darkTransition) * damp;
      s.cameraZoom += (cameraZoomRef.current - s.cameraZoom) * damp;
      s.inkMask += (inkTarget - s.inkMask) * inkDamp;

      controller.update(s, reducedRef.current ? 0.001 : dt);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
      controller?.dispose();
      controllerRef.current = null;
      if (canvas.parentNode === wrap) wrap.removeChild(canvas);
    };
  }, [cameraZoomRef, darkTransitionRef, inkMaskRef]);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      style={{ position: "fixed", inset: 0, width: "100vw", height: "100vh", zIndex: 0, pointerEvents: "none" }}
    />
  );
}
