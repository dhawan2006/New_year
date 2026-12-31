"use client";

import { useEffect, useRef } from "react";
import { ensureGsap } from "@/lib/motion/gsap";
import { useSiteState } from "./HomeProvider";
import { soundManager } from "@/lib/audio/sound";

class SpriteAnimator {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D | null;
  private img: HTMLImageElement;
  private w: number;
  private h: number;
  private frames: number;
  private cols = 0;
  private current = 0;
  private rafId = 0;
  private startTime: number | null = null;
  private lastStep = -1;
  private destroyed = false;
  private readonly scale = 4;

  constructor(canvas: HTMLCanvasElement, src: string, width: number, height: number, frames: number) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.w = width;
    this.h = height;
    this.frames = frames;
    canvas.width = width * this.scale;
    canvas.height = height * this.scale;
    canvas.style.width = `${width / this.scale}px`;
    canvas.style.height = `${height / this.scale}px`;

    this.img = new Image();
    this.img.src = src;
    this.img.onload = () => {
      if (this.destroyed || !this.ctx) return;
      this.cols = Math.max(1, Math.floor(this.img.width / this.w));
      this.drawFrame(this.current);
    };
  }

  private drawFrame(index: number) {
    if (!this.ctx || !this.cols) return;
    const clamped = Math.max(0, Math.min(this.frames - 1, index));
    const sx = (clamped % this.cols) * this.w;
    const sy = Math.floor(clamped / this.cols) * this.h;
    this.ctx.clearRect(0, 0, this.w * this.scale, this.h * this.scale);
    this.ctx.drawImage(this.img, sx, sy, this.w, this.h, 0, 0, this.w * this.scale, this.h * this.scale);
  }

  play(from: number, to: number, loop = false, fps = 60) {
    this.pause();
    const frameMs = 1000 / fps;
    const start = Math.max(0, from - 1);
    const end = Math.max(0, to - 1);
    this.current = start;
    this.startTime = null;
    this.lastStep = -1;

    const tick = (now: number) => {
      if (this.destroyed) return;
      this.rafId = requestAnimationFrame(tick);
      if (!this.cols) return;
      if (this.startTime === null) this.startTime = now;
      const step = Math.floor((now - this.startTime) / frameMs);
      if (step <= this.lastStep) return;
      this.lastStep = step;
      this.drawFrame(this.current);
      if (this.current >= end) {
        if (loop) {
          this.current = start;
        } else {
          this.pause();
        }
      } else {
        this.current += 1;
      }
    };
    this.rafId = requestAnimationFrame(tick);
  }

  pause() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
  }

  reset(frame = 0) {
    this.pause();
    this.current = Math.max(0, frame);
    this.drawFrame(this.current);
  }

  destroy() {
    this.destroyed = true;
    this.pause();
    this.img.onload = null;
  }
}

export interface AllProjectsButtonProps {
  label: string;
  url: string;
}

export default function AllProjectsButton({ label, url }: AllProjectsButtonProps) {
  const { introComplete, isFooterInViewport, isFastMode, setUiHovered, setCursor } = useSiteState();
  const visible = introComplete && !isFooterInViewport && !isFastMode;

  const textRef = useRef<HTMLDivElement | null>(null);
  const blackHoverRef = useRef<HTMLCanvasElement | null>(null);
  const whiteHoverRef = useRef<HTMLCanvasElement | null>(null);
  const blackLoopRef = useRef<HTMLCanvasElement | null>(null);
  const whiteLoopRef = useRef<HTMLCanvasElement | null>(null);

  const animsRef = useRef<{
    bHover?: SpriteAnimator;
    wHover?: SpriteAnimator;
    bLoop?: SpriteAnimator;
    wLoop?: SpriteAnimator;
  }>({});
  const enterTlRef = useRef<gsap.core.Timeline | null>(null);
  const leaveTlRef = useRef<gsap.core.Timeline | null>(null);

  const words = label.split(" ");

  useEffect(() => {
    ensureGsap();
    if (!blackHoverRef.current || !whiteHoverRef.current || !blackLoopRef.current || !whiteLoopRef.current) return;

    const bHover = new SpriteAnimator(blackHoverRef.current, "/images/allProjects/blackHover.png", 90, 90, 60);
    const wHover = new SpriteAnimator(whiteHoverRef.current, "/images/allProjects/whiteHover.png", 90, 90, 60);
    const bLoop = new SpriteAnimator(blackLoopRef.current, "/images/allProjects/blackLoop.png", 90, 90, 246);
    const wLoop = new SpriteAnimator(whiteLoopRef.current, "/images/allProjects/whiteLoop.png", 90, 90, 246);

    bLoop.play(1, 246, true);
    wLoop.play(1, 246, true);
    animsRef.current = { bHover, wHover, bLoop, wLoop };

    return () => {
      enterTlRef.current?.kill();
      leaveTlRef.current?.kill();
      bHover.destroy();
      wHover.destroy();
      bLoop.destroy();
      wLoop.destroy();
      animsRef.current = {};
    };
  }, []);

  const handleEnter = () => {
    const gsap = ensureGsap();
    soundManager.playSfx("hover");
    setCursor(null);
    setUiHovered(true);
    leaveTlRef.current?.kill();

    const wordEls = textRef.current?.querySelectorAll("span") ?? [];
    const tl = gsap.timeline();
    enterTlRef.current = tl;
    tl.call(() => {
      animsRef.current.bLoop?.reset(0);
      animsRef.current.wLoop?.reset(0);
    }, undefined, 0);
    tl.to(wordEls, {
      x: 25,
      duration: 1.1,
      stagger: { each: 0.02, from: "end" },
      ease: "transitionOut",
    }, 0);
    tl.call(() => {
      animsRef.current.bHover?.play(1, 60, false);
      animsRef.current.wHover?.play(1, 60, false);
    }, undefined, 0.25);
  };

  const handleLeave = () => {
    const gsap = ensureGsap();
    setUiHovered(false);
    enterTlRef.current?.kill();

    const wordEls = textRef.current?.querySelectorAll("span") ?? [];
    const tl = gsap.timeline();
    leaveTlRef.current = tl;
    tl.call(() => {
      animsRef.current.bHover?.reset(0);
      animsRef.current.wHover?.reset(0);
    }, undefined, 0);
    tl.to(wordEls, {
      x: 0,
      duration: 1.1,
      stagger: { each: 0.02, from: "start" },
      ease: "transitionOut",
    }, 0);
    tl.call(() => {
      animsRef.current.bLoop?.play(169, 246, false);
      animsRef.current.wLoop?.play(169, 246, false);
    }, undefined, 0.2);
    tl.call(() => {
      animsRef.current.bLoop?.play(1, 246, true);
      animsRef.current.wLoop?.play(1, 246, true);
    }, undefined, 2.2);
  };

  const handleClick = (e: React.MouseEvent) => {
    soundManager.playSfx("click");
    // Only the home page is exported in this project
    e.preventDefault();
  };

  return (
    <div className={`projectsBttnWrapper${visible ? "" : " hidden"}`} data-v-2bb8aacb="" data-v-823fbba4="">
      <a
        href={url}
        className="projectsBttn"
        data-v-823fbba4=""
        onMouseEnter={handleEnter}
        onMouseLeave={handleLeave}
        onClick={handleClick}
      >
        <div className="wrapper" data-v-823fbba4="">
          <div className="wrapper__hover" data-v-823fbba4="">
            <canvas ref={blackHoverRef} className="icon__black" data-v-823fbba4="" />
            <canvas ref={whiteHoverRef} className="icon__white" data-v-823fbba4="" />
          </div>
          <div ref={textRef} className="wrapper__text" data-v-823fbba4="">
            {words.map((word, i) => (
              <span key={i} style={{ display: "inline-block" }}>
                {word}
                {i < words.length - 1 ? "\u00A0" : ""}
              </span>
            ))}
          </div>
          <div className="wrapper__loop" data-v-823fbba4="">
            <canvas ref={blackLoopRef} className="icon__black" data-v-823fbba4="" />
            <canvas ref={whiteLoopRef} className="icon__white" data-v-823fbba4="" />
          </div>
        </div>
      </a>
    </div>
  );
}
