"use client";

import { useEffect, useRef, useState } from "react";
import { ensureGsap } from "@/lib/motion/gsap";
import { useSiteState } from "./HomeProvider";

export default function CustomCursor() {
  const { cursor, isFastMode } = useSiteState();
  const followRef = useRef<HTMLDivElement | null>(null);
  const easeRef = useRef<HTMLDivElement | null>(null);
  const textRef = useRef<HTMLDivElement | null>(null);
  const [hasMoved, setHasMoved] = useState(false);
  const [isTouch, setIsTouch] = useState(false);

  const targetRef = useRef({ x: 0, y: 0 });
  const easedRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const touch = "ontouchstart" in window || navigator.maxTouchPoints > 0;
    setIsTouch(touch);
    if (touch) return;

    const onMove = (e: MouseEvent) => {
      targetRef.current.x = e.clientX;
      targetRef.current.y = e.clientY;
      setHasMoved(true);
    };
    window.addEventListener("mousemove", onMove, { passive: true });

    let rafId = 0;
    const tick = () => {
      rafId = requestAnimationFrame(tick);
      easedRef.current.x += (targetRef.current.x - easedRef.current.x) * 0.1;
      easedRef.current.y += (targetRef.current.y - easedRef.current.y) * 0.1;
      if (followRef.current) {
        followRef.current.style.transform = `translate3d(${targetRef.current.x}px, ${targetRef.current.y}px, 0)`;
      }
      if (easeRef.current) {
        easeRef.current.style.transform = `translate3d(${easedRef.current.x}px, ${easedRef.current.y}px, 0)`;
      }
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onMove);
    };
  }, []);

  useEffect(() => {
    const el = textRef.current;
    if (!el || !cursor.isOver || !cursor.text) return;
    const gsap = ensureGsap();
    const chars = el.querySelectorAll("span");
    const tween = gsap.fromTo(
      chars,
      { opacity: 0 },
      { opacity: 1, duration: 0.8, stagger: 0.4 / Math.max(1, chars.length) },
    );
    return () => {
      tween.kill();
    };
  }, [cursor.isOver, cursor.text]);

  const hidden = isFastMode || !hasMoved || !cursor.isOver;

  return (
    <div
      className={`cursor${cursor.isDark ? " isDark" : ""}${hidden ? " hidden" : ""}${cursor.isLowOpacity ? " isLowOpacity" : ""}${isTouch ? " importantHidden" : ""}`}
      data-v-41719f65=""
      data-v-3ce6a2fb=""
    >
      <div ref={followRef} className="cursor__follow" data-v-3ce6a2fb="" />
      <div ref={easeRef} className={`cursor__ease${isTouch ? " isTouch" : ""}`} data-v-3ce6a2fb="">
        {cursor.isOver && cursor.text && (
          <div ref={textRef} key={cursor.text} className="cursor__text" data-v-3ce6a2fb="">
            {cursor.text.split("").map((ch, idx) => (
              <span key={idx}>{ch === " " ? "\u00A0" : ch}</span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
