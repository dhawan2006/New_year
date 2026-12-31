"use client";

import { useEffect, useRef } from "react";
import { ensureGsap } from "@/lib/motion/gsap";
import { useSiteState } from "./HomeProvider";
import { soundManager } from "@/lib/audio/sound";

const DRAW_DURATION = 0.6;
const ROTATE_DURATION = 35;

export default function SoundButton() {
  const { introComplete, isFooterInViewport, isFastMode, isMuted, toggleMute, setUiHovered, setCursor } =
    useSiteState();
  const visible = introComplete && !isFooterInViewport && !isFastMode;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const iconRef = useRef<HTMLDivElement | null>(null);
  const textWrapRef = useRef<HTMLDivElement | null>(null);
  const textOffRef = useRef<HTMLDivElement | null>(null);
  const textOnRef = useRef<HTMLDivElement | null>(null);
  const dotWrapRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);

  const animStateRef = useRef({ scale: 1, progress: 0, darkColor: isFooterInViewport ? 0 : 1 });
  const loopTlRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    const gsap = ensureGsap();
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    loopTlRef.current = gsap
      .timeline({ paused: true })
      .to(animStateRef.current, { progress: 4, repeat: -1, duration: ROTATE_DURATION, ease: "linear" }, DRAW_DURATION * 3)
      .to(iconRef.current, { rotation: 360, duration: ROTATE_DURATION, repeat: -1, ease: "linear" }, 0);

    const draw = () => {
      const s = animStateRef.current;
      const frac = s.progress - Math.floor(s.progress);
      const step = Math.floor(s.progress);
      const even = step % 2 === 0 ? 1 : 0;
      const odd = step % 2 === 1 ? 1 : 0;
      const start = Math.PI + odd * Math.PI * frac * 2;
      const end = Math.PI + even * Math.PI * frac * 2;
      const c = Math.round(232 * (1 - s.darkColor));
      ctx.clearRect(0, 0, 60, 60);
      ctx.strokeStyle = `rgb(${c}, ${c}, ${c})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(30, 30, Math.max(0, s.scale * 28), start, end);
      ctx.stroke();
    };
    gsap.ticker.add(draw);

    return () => {
      gsap.ticker.remove(draw);
      loopTlRef.current?.kill();
    };
  }, []);

  useEffect(() => {
    const gsap = ensureGsap();
    gsap.to(animStateRef.current, { darkColor: isFooterInViewport ? 0 : 1, duration: 1 });
  }, [isFooterInViewport]);

  useEffect(() => {
    const gsap = ensureGsap();
    const isPlaying = !isMuted;
    const tl = gsap.timeline();
    if (isPlaying) {
      loopTlRef.current?.restart();
      tl.fromTo(textOffRef.current, { opacity: 1 }, { opacity: 0, duration: DRAW_DURATION * 0.5, ease: "circleDraw" }, DRAW_DURATION * 0.25);
      tl.fromTo(textOnRef.current, { x: -2, opacity: 0 }, { x: -5, opacity: 1, duration: DRAW_DURATION, ease: "circleDraw" }, DRAW_DURATION * 0.5);
      tl.set(animStateRef.current, { scale: 1 }, 0);
      tl.fromTo(animStateRef.current, { progress: 0 }, { progress: 0.35, duration: DRAW_DURATION * 3, ease: "circleDraw" }, 0);
      tl.to(dotRef.current, { scale: 0, duration: DRAW_DURATION, ease: "circleDraw" }, 0);
    } else {
      loopTlRef.current?.pause();
      tl.fromTo(textOnRef.current, { opacity: 1 }, { opacity: 0, duration: DRAW_DURATION * 0.5, ease: "circleDraw" }, DRAW_DURATION * 0.25);
      tl.fromTo(textOffRef.current, { x: -3, opacity: 0 }, { x: 0, opacity: 1, duration: DRAW_DURATION, ease: "circleDraw" }, DRAW_DURATION * 0.5);
      tl.to(animStateRef.current, { progress: 1, duration: DRAW_DURATION * 0.5, ease: "power2.out" }, 0);
      tl.to(animStateRef.current, { scale: 0, duration: DRAW_DURATION, ease: "circleDraw" }, DRAW_DURATION * 0.2);
      const scaleFrom = window.innerWidth < 768 ? 7.5 : 13.25;
      tl.fromTo(dotRef.current, { scale: scaleFrom, opacity: 0 }, { scale: 1, opacity: 1, duration: DRAW_DURATION, ease: "circleDraw" }, DRAW_DURATION * 0.2);
    }
    return () => {
      tl.kill();
    };
  }, [isMuted]);

  const handleEnter = () => {
    const gsap = ensureGsap();
    setUiHovered(true);
    setCursor(null);
    soundManager.playSfx("hover");
    gsap.to(textWrapRef.current, { opacity: 1, duration: DRAW_DURATION, ease: "circleDraw" });
    gsap.to(dotWrapRef.current, { scale: 0.75, duration: DRAW_DURATION * 1.5, ease: "circleDraw" });
  };

  const handleLeave = () => {
    const gsap = ensureGsap();
    setUiHovered(false);
    gsap.to(textWrapRef.current, { opacity: 0, duration: DRAW_DURATION, ease: "circleDraw" });
    gsap.to(dotWrapRef.current, { scale: 1.15, duration: DRAW_DURATION * 1.5, ease: "circleDraw" });
  };

  return (
    <div
      className="soundWrapper"
      style={{ display: introComplete ? undefined : "none" }}
      data-v-41719f65=""
      data-v-60a425a2=""
    >
      <div
        className={`sound${isMuted ? " sound--muted" : ""}${isFooterInViewport ? " sound--dark-bg" : ""}`}
        style={{ display: visible ? undefined : "none" }}
        data-v-60a425a2=""
        onClick={toggleMute}
        onMouseEnter={handleEnter}
        onMouseLeave={handleLeave}
      >
        <div ref={textWrapRef} className="text" data-v-60a425a2="">
          <div className="wrapper" data-v-60a425a2="">
            <div ref={textOffRef} className="text__off" style={{ display: isMuted ? undefined : "none" }} data-v-60a425a2="">
              {" Off "}
            </div>
            <div ref={textOnRef} className="text__on" style={{ display: isMuted ? "none" : undefined }} data-v-60a425a2="">
              {" On "}
            </div>
          </div>
        </div>
        <div ref={iconRef} className="icon" data-v-60a425a2="">
          <canvas ref={canvasRef} width={60} height={60} className="circles" data-v-60a425a2="" />
          <div ref={dotWrapRef} className="dot" data-v-60a425a2="">
            <div ref={dotRef} className="dot__child" data-v-60a425a2="" />
          </div>
        </div>
      </div>
    </div>
  );
}
