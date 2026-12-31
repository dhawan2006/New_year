"use client";

import { useEffect, useRef, useState } from "react";
import lottie, { type AnimationItem } from "lottie-web";
import { useSiteState } from "./HomeProvider";
import { soundManager } from "@/lib/audio/sound";

export interface HeaderProps {
  menuLabel: string;
  menuUrl: string;
}

export default function Header({ menuLabel, menuUrl }: HeaderProps) {
  const { introComplete, isFooterInViewport, isFastMode, introLoaderVisible, setUiHovered } = useSiteState();
  const [isOver, setIsOver] = useState(false);

  const blackInRef = useRef<HTMLDivElement | null>(null);
  const blackOutRef = useRef<HTMLDivElement | null>(null);
  const blackClickRef = useRef<HTMLDivElement | null>(null);
  const whiteInRef = useRef<HTMLDivElement | null>(null);
  const whiteOutRef = useRef<HTMLDivElement | null>(null);
  const whiteClickRef = useRef<HTMLDivElement | null>(null);

  const animsRef = useRef<{
    bIn?: AnimationItem;
    bOut?: AnimationItem;
    bClick?: AnimationItem;
    wIn?: AnimationItem;
    wOut?: AnimationItem;
    wClick?: AnimationItem;
  }>({});
  const leaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const base = "/lotties/menu/home/";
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

    const a = {
      bIn: create(blackInRef.current, base + "blackIn.json"),
      bOut: create(blackOutRef.current, base + "blackOut.json"),
      bClick: create(blackClickRef.current, base + "blackClick.json"),
      wIn: create(whiteInRef.current, base + "whiteIn.json"),
      wOut: create(whiteOutRef.current, base + "whiteOut.json"),
      wClick: create(whiteClickRef.current, base + "whiteClick.json"),
    };
    animsRef.current = a;

    return () => {
      if (leaveTimerRef.current) clearTimeout(leaveTimerRef.current);
      Object.values(a).forEach((item) => item?.destroy());
      animsRef.current = {};
    };
  }, []);

  const handleEnter = () => {
    if (leaveTimerRef.current) clearTimeout(leaveTimerRef.current);
    setIsOver(true);
    setUiHovered(true);
    soundManager.playSfx("hover");

    const { bIn, bOut, wIn, wOut } = animsRef.current;
    if (blackInRef.current) blackInRef.current.style.opacity = "1";
    if (whiteInRef.current) whiteInRef.current.style.opacity = "1";
    if (blackOutRef.current) blackOutRef.current.style.opacity = "0";
    if (whiteOutRef.current) whiteOutRef.current.style.opacity = "0";
    bIn?.setDirection(1);
    wIn?.setDirection(1);
    bIn?.setSpeed(2);
    wIn?.setSpeed(2);
    bIn?.playSegments([0, 81], true);
    wIn?.playSegments([0, 81], true);
    bOut?.stop();
    wOut?.stop();
  };

  const handleLeave = () => {
    setUiHovered(false);
    if (leaveTimerRef.current) clearTimeout(leaveTimerRef.current);
    leaveTimerRef.current = setTimeout(() => {
      setIsOver(false);
      const { bIn, bOut, wIn, wOut } = animsRef.current;
      if (blackInRef.current) blackInRef.current.style.opacity = "0";
      if (whiteInRef.current) whiteInRef.current.style.opacity = "0";
      if (blackOutRef.current) blackOutRef.current.style.opacity = "1";
      if (whiteOutRef.current) whiteOutRef.current.style.opacity = "1";
      bOut?.setDirection(1);
      wOut?.setDirection(1);
      bOut?.setSpeed(2);
      wOut?.setSpeed(2);
      bOut?.playSegments([0, 81], true);
      wOut?.playSegments([0, 81], true);
      bIn?.stop();
      wIn?.stop();
    }, 150);
  };

  const handleClick = (e: React.MouseEvent) => {
    soundManager.playSfx("click");
    const { bClick, wClick } = animsRef.current;
    if (blackInRef.current) blackInRef.current.style.opacity = "0";
    if (whiteInRef.current) whiteInRef.current.style.opacity = "0";
    if (blackOutRef.current) blackOutRef.current.style.opacity = "0";
    if (whiteOutRef.current) whiteOutRef.current.style.opacity = "0";
    if (blackClickRef.current) blackClickRef.current.style.opacity = "1";
    if (whiteClickRef.current) whiteClickRef.current.style.opacity = "1";
    bClick?.playSegments([0, 121], true);
    wClick?.playSegments([0, 121], true);
    // Keep user on home page since /the-studio is not exported in this app
    e.preventDefault();
  };

  const darkBg = isFooterInViewport;

  return (
    <header
      className={`headerBlock${darkBg ? " darkBg" : ""}${!introComplete ? " hidden" : ""}`}
      data-v-41719f65=""
      data-v-348c9389=""
    >
      <nav
        className="headerBlock__menu"
        style={{ display: isFastMode ? "none" : undefined }}
        data-v-348c9389=""
      >
        <a
          href={menuUrl}
          className={`basicButton navButton${darkBg ? " navButton--white" : ""}${introLoaderVisible ? " navButton--noLogo" : ""}${isOver ? " isOver" : ""}`}
          data-v-348c9389=""
          data-v-8efc4e59=""
          data-v-13ca49d5=""
          onMouseEnter={handleEnter}
          onMouseLeave={handleLeave}
          onClick={handleClick}
        >
          <div className="navButton__label" data-v-8efc4e59="">
            {menuLabel}
          </div>
          <div className="logo" data-v-8efc4e59="">
            <div className="logo__wrapper logo__wrapper--black" data-v-8efc4e59="">
              <div ref={blackInRef} className="logo__anim logo__anim--in" style={{ opacity: 0 }} data-v-8efc4e59="" />
              <div ref={blackOutRef} className="logo__anim logo__anim--out" style={{ opacity: 0 }} data-v-8efc4e59="" />
              <div ref={blackClickRef} className="logo__anim logo__anim--click" style={{ opacity: 0 }} data-v-8efc4e59="" />
            </div>
            <div className="logo__wrapper logo__wrapper--white" data-v-8efc4e59="">
              <div ref={whiteInRef} className="logo__anim logo__anim--in" style={{ opacity: 0 }} data-v-8efc4e59="" />
              <div ref={whiteOutRef} className="logo__anim logo__anim--out" style={{ opacity: 0 }} data-v-8efc4e59="" />
              <div ref={whiteClickRef} className="logo__anim logo__anim--click" style={{ opacity: 0 }} data-v-8efc4e59="" />
            </div>
          </div>
        </a>
      </nav>
    </header>
  );
}
