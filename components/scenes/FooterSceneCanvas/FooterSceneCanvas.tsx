"use client";

import { useEffect, useRef } from "react";
import { createFooterScene, type FooterSceneController } from "@/lib/scenes/footer-scene/create";
import { useSiteState } from "@/components/interactions/HomeProvider";

export default function FooterSceneCanvas() {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const pointerRef = useRef({ x: 0.5, y: 0.5 });
  const { isFooterInViewport } = useSiteState();
  const visibleRef = useRef(isFooterInViewport);
  visibleRef.current = isFooterInViewport;

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;

    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.position = "absolute";
    canvas.style.inset = "0";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.pointerEvents = "none";
    wrap.appendChild(canvas);

    let controller: FooterSceneController | null = null;
    try {
      controller = createFooterScene(canvas);
    } catch {
      if (canvas.parentNode === wrap) wrap.removeChild(canvas);
      return;
    }

    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current.x = e.clientX / Math.max(window.innerWidth, 1);
      pointerRef.current.y = e.clientY / Math.max(window.innerHeight, 1);
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        controller?.resize(width, height);
      }
    });
    ro.observe(wrap);

    let rafId = 0;
    let lastTime = performance.now();
    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      controller?.update(pointerRef.current.x, pointerRef.current.y, visibleRef.current, dt);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      controller?.dispose();
      if (canvas.parentNode === wrap) wrap.removeChild(canvas);
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        backgroundColor: "#030303",
        opacity: isFooterInViewport ? 1 : 0,
        transition: "opacity 0.9s ease",
      }}
    />
  );
}
