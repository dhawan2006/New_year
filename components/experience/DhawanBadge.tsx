"use client";

import { useEffect, useRef, useState } from "react";
import lottie, { type AnimationItem } from "lottie-web";
import { withBasePath } from "@/lib/paths";

export interface DhawanBadgeProps {
  reducedMotion?: boolean;
}

export default function DhawanBadge({ reducedMotion = false }: DhawanBadgeProps) {
  const [isOver, setIsOver] = useState(false);

  const blackInRef = useRef<HTMLDivElement | null>(null);
  const blackOutRef = useRef<HTMLDivElement | null>(null);
  const blackClickRef = useRef<HTMLDivElement | null>(null);

  const animsRef = useRef<{
    bIn?: AnimationItem;
    bOut?: AnimationItem;
    bClick?: AnimationItem;
  }>({});
  const leaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const playingInRef = useRef(false);
  const playingOutRef = useRef(false);

  useEffect(() => {
    const base = withBasePath("/lotties/menu/home/");
    const create = (container: HTMLDivElement | null, path: string): AnimationItem | undefined => {
      if (!container) return undefined;
      return lottie.loadAnimation({
        container,
        renderer: "canvas",
        loop: false,
        autoplay: false,
        path,
      });
    };

    const bIn = create(blackInRef.current, base + "blackIn.json");
    const bOut = create(blackOutRef.current, base + "blackOut.json");
    const bClick = create(blackClickRef.current, base + "blackClick.json");

    bIn?.addEventListener("complete", () => {
      playingInRef.current = false;
    });
    bOut?.addEventListener("complete", () => {
      playingOutRef.current = false;
    });

    animsRef.current = { bIn, bOut, bClick };

    return () => {
      if (leaveTimerRef.current) clearTimeout(leaveTimerRef.current);
      bIn?.destroy();
      bOut?.destroy();
      bClick?.destroy();
      animsRef.current = {};
    };
  }, []);

  const handleEnter = () => {
    if (leaveTimerRef.current) clearTimeout(leaveTimerRef.current);
    setIsOver(true);

    if (reducedMotion) return;
    const { bIn, bOut, bClick } = animsRef.current;

    if (playingOutRef.current && bOut) {
      bOut.setDirection(-1);
      bOut.play();
      return;
    }

    playingInRef.current = true;
    if (blackInRef.current) blackInRef.current.style.opacity = "1";
    if (blackOutRef.current) blackOutRef.current.style.opacity = "0";
    if (blackClickRef.current) blackClickRef.current.style.opacity = "0";
    bClick?.stop();
    bOut?.stop();
    bIn?.setDirection(1);
    bIn?.setSpeed(2);
    bIn?.playSegments([0, 81], true);
  };

  const handleLeave = () => {
    if (leaveTimerRef.current) clearTimeout(leaveTimerRef.current);
    leaveTimerRef.current = setTimeout(() => {
      setIsOver(false);

      if (reducedMotion) return;
      const { bIn, bOut, bClick } = animsRef.current;

      if (playingInRef.current && bIn) {
        bIn.setDirection(-1);
        bIn.play();
        return;
      }

      playingOutRef.current = true;
      if (blackInRef.current) blackInRef.current.style.opacity = "0";
      if (blackOutRef.current) blackOutRef.current.style.opacity = "1";
      if (blackClickRef.current) blackClickRef.current.style.opacity = "0";
      bClick?.stop();
      bIn?.stop();
      bOut?.setDirection(1);
      bOut?.setSpeed(2);
      bOut?.playSegments([0, 81], true);
    }, 150);
  };

  const handleClick = () => {
    if (reducedMotion) return;
    const { bIn, bOut, bClick } = animsRef.current;
    playingInRef.current = false;
    playingOutRef.current = false;
    if (blackInRef.current) blackInRef.current.style.opacity = "0";
    if (blackOutRef.current) blackOutRef.current.style.opacity = "0";
    if (blackClickRef.current) blackClickRef.current.style.opacity = "1";
    bIn?.stop();
    bOut?.stop();
    bClick?.playSegments([0, 121], true);
  };

  return (
    <header className="headerBlock ig-dhawan-header" data-v-348c9389="">
      <nav className="headerBlock__menu" data-v-348c9389="">
        <button
          type="button"
          className={`ig-dhawan-btn${isOver ? " isOver" : ""}`}
          onMouseEnter={handleEnter}
          onMouseLeave={handleLeave}
          onClick={handleClick}
          aria-label="dhawan"
        >
          <span className="ig-dhawan-btn__label">dhawan</span>
          <span className="ig-dhawan-btn__logo" aria-hidden="true">
            <span className="ig-dhawan-btn__logo-wrap">
              <div ref={blackInRef} className="ig-dhawan-btn__anim" style={{ opacity: 0 }} />
              <div ref={blackOutRef} className="ig-dhawan-btn__anim" style={{ opacity: 0 }} />
              <div ref={blackClickRef} className="ig-dhawan-btn__anim" style={{ opacity: 0 }} />
            </span>
          </span>
        </button>
      </nav>
    </header>
  );
}
