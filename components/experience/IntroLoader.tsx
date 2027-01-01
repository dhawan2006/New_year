"use client";

import { useEffect, useRef, useState, type MutableRefObject } from "react";
import { ensureGsap } from "@/lib/motion/gsap";

export interface IntroLoaderProps {
  progressRef: MutableRefObject<number>;
  sceneReady: boolean;
  reducedMotion: boolean;
  onDone: () => void;
}

export default function IntroLoader({
  progressRef,
  sceneReady,
  reducedMotion,
  onDone,
}: IntroLoaderProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const rowRef = useRef<HTMLDivElement | null>(null);
  const lineRef = useRef<HTMLSpanElement | null>(null);
  const [percent, setPercent] = useState(0);
  const finishedRef = useRef(false);
  const readyRef = useRef(sceneReady);
  readyRef.current = sceneReady;
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    const root = rootRef.current;
    const row = rowRef.current;
    const line = lineRef.current;
    if (!root) return;

    const gsap = ensureGsap();
    const startTime = performance.now();
    // Keep the count smooth and legible even when assets load instantly from cache.
    const minDurationMs = reducedMotion ? 180 : 1250;
    let displayProgress = 0;
    let rafId = 0;
    let lastShown = -1;
    let exitTimer: ReturnType<typeof setTimeout> | null = null;

    // Fallback safety so the loader can never stall if WebGL/assets take unusually long.
    const hardTimeout = setTimeout(() => {
      readyRef.current = true;
      progressRef.current = 1;
    }, 8000);

    const finishExit = () => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      if (reducedMotion) {
        onDoneRef.current();
        return;
      }
      const tl = gsap.timeline({
        onComplete: () => onDoneRef.current(),
      });
      if (row) {
        tl.to(row, { y: -14, autoAlpha: 0, duration: 0.45, ease: "power2.in" }, 0);
      }
      if (line) {
        tl.to(line, { opacity: 0, duration: 0.35, ease: "power2.in" }, 0);
      }
      tl.to(root, { autoAlpha: 0, duration: 0.65, ease: "power2.inOut" }, 0.14);
    };

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const real = Math.min(1, Math.max(0, progressRef.current));
      const pacedCap = Math.min(1, elapsed / minDurationMs);
      const target = readyRef.current ? pacedCap : Math.min(0.94, Math.min(real * 0.96 + 0.04, pacedCap));

      displayProgress += (target - displayProgress) * (reducedMotion ? 1 : 0.14);
      if (target === 1 && 1 - displayProgress < 0.004) {
        displayProgress = 1;
      }

      const shown = Math.min(100, Math.round(displayProgress * 100));
      if (shown !== lastShown) {
        lastShown = shown;
        setPercent(shown);
      }
      if (line) {
        line.style.transform = `scaleX(${displayProgress})`;
      }

      if (displayProgress >= 1 && readyRef.current) {
        exitTimer = setTimeout(finishExit, reducedMotion ? 40 : 220);
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(hardTimeout);
      if (exitTimer) clearTimeout(exitTimer);
      gsap.killTweensOf([root, row, line]);
    };
  }, [progressRef, reducedMotion]);

  return (
    <div
      ref={rootRef}
      className="ig-loader"
      role="status"
      aria-live="polite"
      aria-label={`Loading ${percent}%`}
    >
      <div ref={rowRef} className="ig-loader__row">
        <span className="ig-loader__mark">dhawan</span>
        <span className="ig-loader__baseline">A message meant for one</span>
        <span className="ig-loader__count" aria-hidden="true">
          {percent}
        </span>
      </div>
      <div className="ig-loader__track" aria-hidden="true">
        <span ref={lineRef} className="ig-loader__bar" />
      </div>
    </div>
  );
}
