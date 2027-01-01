"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { acquireLenis, releaseLenis } from "@/lib/motion/smooth-scroll";
import { useScrollLock } from "@/lib/hooks/useScrollLock";
import { useReducedMotion } from "@/lib/hooks/useReducedMotion";
import HomeReliefCanvas from "@/components/scenes/HomeReliefCanvas";
import DhawanBadge from "./DhawanBadge";
import IntroLoader from "./IntroLoader";
import PrivateEntryStage from "./PrivateEntryStage";
import UnlockedMessageStage from "./UnlockedMessageStage";
import type { ExperienceContent, UnlockedContent } from "@/lib/types";

export default function RomanticExperience({ content }: { content: ExperienceContent }) {
  const reducedMotion = useReducedMotion();
  const [sceneReady, setSceneReady] = useState(false);
  const [loaderDone, setLoaderDone] = useState(false);
  const [unlockedContent, setUnlockedContent] = useState<UnlockedContent | null>(null);
  const [bloomSignal, setBloomSignal] = useState(0);
  const unlocked = unlockedContent !== null;

  const darkTransitionRef = useRef(0);
  const cameraZoomRef = useRef(1.04);
  const inkMaskRef = useRef(0);
  const loadProgressRef = useRef(0);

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

  const handleLoadProgress = useCallback((p: number) => {
    if (p > loadProgressRef.current) loadProgressRef.current = p;
  }, []);

  const handleCanvasReady = useCallback(() => {
    loadProgressRef.current = 1;
    setSceneReady(true);
    cameraZoomRef.current = 1.0;
  }, []);

  const handleLoaderDone = useCallback(() => {
    setLoaderDone(true);
  }, []);

  const handleUnlocked = useCallback((decrypted: UnlockedContent) => {
    // Gently bloom the WebGL sculpted plaster birds as Stage 2 opens and ensure ink mask clears.
    inkMaskRef.current = 0;
    cameraZoomRef.current = 1.0;
    setBloomSignal((n) => n + 1);
    setUnlockedContent(decrypted);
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
        onProgress={handleLoadProgress}
        onReady={handleCanvasReady}
      />

      {!loaderDone && (
        <IntroLoader
          progressRef={loadProgressRef}
          sceneReady={sceneReady}
          reducedMotion={reducedMotion}
          onDone={handleLoaderDone}
        />
      )}

      {loaderDone && !unlockedContent ? (
        <>
          <DhawanBadge onHoverChange={handleDhawanHover} />
          <PrivateEntryStage
            copy={content.entry}
            reducedMotion={reducedMotion}
            onUnlocked={handleUnlocked}
          />
        </>
      ) : unlockedContent ? (
        <UnlockedMessageStage
          copy={unlockedContent}
          reducedMotion={reducedMotion}
          darkTransitionRef={darkTransitionRef}
          cameraZoomRef={cameraZoomRef}
        />
      ) : null}
    </main>
  );
}
