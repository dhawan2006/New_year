"use client";

import { useEffect, useRef } from "react";
import { ensureGsap } from "@/lib/motion/gsap";
import { useSiteState } from "./HomeProvider";

const DOT_COUNT = 120;
const SPACE = 2;

export default function ScrollCursor() {
  const { introComplete, isFooterInViewport, isFastMode, uiHovered } = useSiteState();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const fastDotsRef = useRef<(HTMLDivElement | null)[]>([]);
  const defaultDotsRef = useRef<(HTMLDivElement | null)[]>([]);
  const targetRef = useRef({ x: 0, y: 0 });
  const posRef = useRef({ x: 0, y: 0 });
  const mixRef = useRef({ value: 0 });
  const scrollPctRef = useRef(0);

  const showDefault = introComplete && !isFooterInViewport && !uiHovered;

  useEffect(() => {
    if (window.innerWidth < 1024) return;
    const gsap = ensureGsap();
    const tween = gsap.to(mixRef.current, {
      value: isFastMode ? 1 : 0,
      ease: isFastMode ? "power1.inOut" : "power1.in",
      duration: isFastMode ? 1 : 1.75,
    });
    return () => {
      tween.kill();
    };
  }, [isFastMode]);

  useEffect(() => {
    if (window.innerWidth < 1024) return;
    const onMove = (e: MouseEvent) => {
      targetRef.current.x = e.clientX + 15;
      targetRef.current.y = e.clientY;
    };
    const onScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollPctRef.current = window.scrollY / max;
    };
    document.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });

    let rafId = 0;
    let last = performance.now();
    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const k = 1 - Math.exp(dt * 60 * -0.1);
      posRef.current.x += (targetRef.current.x - posRef.current.x) * k;
      posRef.current.y += (targetRef.current.y - posRef.current.y) * k;
      if (rootRef.current) {
        rootRef.current.style.transform = `translate3d(${posRef.current.x}px, ${posRef.current.y}px, 0)`;
      }
      const mix = mixRef.current.value;
      const defaultScale = 1 - mix;
      for (let i = 0; i < 3; i++) {
        const dot = defaultDotsRef.current[i];
        if (dot) {
          dot.style.transform = `scale3d(${defaultScale}, ${defaultScale}, 1)`;
        }
      }
      if (mix > 0.005) {
        const spread = mix * 40 * SPACE;
        const offset = -scrollPctRef.current * 50 * mix;
        for (let i = 0; i < DOT_COUNT; i++) {
          const dot = fastDotsRef.current[i];
          if (!dot) continue;
          const y = (i % 2 ? spread * (i + 1) : spread * i * -1) + offset;
          dot.style.transform = `translate3d(0, ${y}px, 0)`;
        }
      }
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener("mousemove", onMove);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div ref={rootRef} className="scrollCursor" data-v-2bb8aacb="" data-v-0d66f0d6="">
      <div className="dots" style={{ display: showDefault ? undefined : "none" }} data-v-0d66f0d6="">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            ref={(el) => {
              defaultDotsRef.current[i] = el;
            }}
            className={`dot dot__default${isFastMode ? " dot__default--hide" : ""}`}
            data-v-0d66f0d6=""
          />
        ))}
      </div>
      <div className="dots dots__fast" data-v-0d66f0d6="">
        {Array.from({ length: DOT_COUNT }).map((_, i) => (
          <div
            key={i}
            ref={(el) => {
              fastDotsRef.current[i] = el;
            }}
            className={`dot${isFastMode ? " dot--active" : ""}`}
            data-v-0d66f0d6=""
          />
        ))}
      </div>
    </div>
  );
}
