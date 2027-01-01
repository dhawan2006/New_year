"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { acquireLenis, releaseLenis } from "@/lib/motion/smooth-scroll";
import { useScrollLock } from "@/lib/hooks/useScrollLock";
import { useReducedMotion } from "@/lib/hooks/useReducedMotion";
import HomeReliefCanvas from "@/components/scenes/HomeReliefCanvas";
import DhawanBadge from "./DhawanBadge";
import PrivateEntryStage from "./PrivateEntryStage";
import UnlockedMessageStage from "./UnlockedMessageStage";
import type { ExperienceContent } from "@/lib/types";

export default function RomanticExperience({ content }: { content: ExperienceContent }) {
  const reducedMotion = useReducedMotion();
  const [unlocked, setUnlocked] = useState(false);
  const [bloomSignal, setBloomSignal] = useState(0);

  const darkTransitionRef = useRef(0);
  const cameraZoomRef = useRef(1.04);
  const inkMaskRef = useRef(0);

  // Strictly lock scrolling until verification succeeds.
  useScrollLock(!unlocked);

  // Ensure initial top position and clean Lenis lifecycle on mount / refresh.
  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    window.scrollTo(0, 0);
    document.body.classList.add("bg--grey");
    document.body.classList.remove("bg--black");

    const lenis = acquireLenis();
    lenis.scrollTo(0, { immediate: true, force: true });
    lenis.stop();

    return () => {
      releaseLenis();
      document.body.classList.remove("bg--black", "bg--grey");
    };
  }, []);

  // Re-enable smooth scrolling only after Stage 2 is unlocked.
  useEffect(() => {
    if (!unlocked) return;
    const lenis = acquireLenis();
    lenis.start();
    return () => {
      releaseLenis();
    };
  }, [unlocked]);

  const handleCanvasReady = useCallback(() => {
    cameraZoomRef.current = 1.0;
  }, []);

  const handleUnlocked = useCallback(() => {
    // Gently bloom the WebGL sculpted plaster birds as Stage 2 opens and ensure ink mask clears.
    inkMaskRef.current = 0;
    cameraZoomRef.current = 1.0;
    setBloomSignal((n) => n + 1);
    setUnlocked(true);
  }, []);

  const handleDhawanHover = useCallback((hovering: boolean) => {
    inkMaskRef.current = hovering ? 0.86 : 0;
  }, []);

  return (
    <main className={`ig-experience${unlocked ? " is-unlocked" : " is-locked"}`}>
      <HomeReliefCanvas
        darkTransitionRef={darkTransitionRef}
        cameraZoomRef={cameraZoomRef}
        inkMaskRef={inkMaskRef}
        bloomSignal={bloomSignal}
        reducedMotion={reducedMotion}
        onReady={handleCanvasReady}
      />

      {!unlocked ? (
        <>
          <DhawanBadge onHoverChange={handleDhawanHover} />
          <PrivateEntryStage
            copy={content.entry}
            reducedMotion={reducedMotion}
            onUnlocked={handleUnlocked}
          />
        </>
      ) : (
        <UnlockedMessageStage
          copy={content.unlocked}
          reducedMotion={reducedMotion}
          darkTransitionRef={darkTransitionRef}
          cameraZoomRef={cameraZoomRef}
        />
      )}
    </main>
  );
}
