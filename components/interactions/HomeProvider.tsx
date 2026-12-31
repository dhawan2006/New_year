"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { acquireLenis, releaseLenis } from "@/lib/motion/smooth-scroll";
import { soundManager } from "@/lib/audio/sound";

export interface CursorState {
  text: string | null;
  isOver: boolean;
  isDark: boolean;
  isLowOpacity: boolean;
}

interface SiteStateContextValue {
  loadProgress: number;
  setLoadProgress: (p: number) => void;
  assetsReady: boolean;
  setAssetsReady: (ready: boolean) => void;
  introComplete: boolean;
  setIntroComplete: (done: boolean) => void;
  introLoaderVisible: boolean;
  isFastMode: boolean;
  isFooterInViewport: boolean;
  setFooterInViewport: (v: boolean) => void;
  uiHovered: boolean;
  setUiHovered: (v: boolean) => void;
  newsletterOpen: boolean;
  setNewsletterOpen: (v: boolean) => void;
  isMuted: boolean;
  toggleMute: () => void;
  cursor: CursorState;
  setCursor: (text: string | null, isDark?: boolean, isLowOpacity?: boolean) => void;
}

const SiteStateContext = createContext<SiteStateContextValue | null>(null);

export function useSiteState() {
  const ctx = useContext(SiteStateContext);
  if (!ctx) throw new Error("useSiteState must be used inside <HomeProvider>");
  return ctx;
}

export default function HomeProvider({ children }: { children: ReactNode }) {
  const [loadProgress, setLoadProgress] = useState(0);
  const [assetsReady, setAssetsReady] = useState(false);
  const [introComplete, setIntroComplete] = useState(false);
  const [introLoaderVisible, setIntroLoaderVisible] = useState(true);
  const [isFastMode, setIsFastMode] = useState(false);
  const [isFooterInViewport, setFooterInViewport] = useState(false);
  const [uiHovered, setUiHovered] = useState(false);
  const [newsletterOpen, setNewsletterOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [cursor, setCursorState] = useState<CursorState>({
    text: null,
    isOver: false,
    isDark: false,
    isLowOpacity: false,
  });

  const fastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const setCursor = useCallback((text: string | null, isDark = false, isLowOpacity = false) => {
    setCursorState({
      text,
      isOver: Boolean(text),
      isDark,
      isLowOpacity,
    });
  }, []);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      soundManager.setMuted(next);
      return next;
    });
  }, []);

  useEffect(() => {
    const isTouch = "ontouchstart" in window || navigator.maxTouchPoints > 0;
    document.documentElement.classList.toggle("touch", isTouch);
    document.documentElement.classList.toggle("no-touch", !isTouch);
    document.body.classList.add("bg--grey");

    const lenis = acquireLenis();

    const onScroll = ({ scroll, velocity }: { scroll: number; velocity: number }) => {
      setIntroLoaderVisible(scroll < 30);
      if (Math.abs(velocity) > 38) {
        setIsFastMode(true);
        if (fastTimerRef.current) clearTimeout(fastTimerRef.current);
        fastTimerRef.current = setTimeout(() => setIsFastMode(false), 450);
      }
    };

    const onNativeScroll = () => {
      const y = window.scrollY || document.documentElement.scrollTop || 0;
      setIntroLoaderVisible(y < 30);
    };

    lenis.on("scroll", onScroll);
    window.addEventListener("scroll", onNativeScroll, { passive: true });

    // Safety fallback: ensure loader finishes even if a GLB request stalls in offline/slow env
    const fallbackTimer = setTimeout(() => {
      setLoadProgress(1);
      setAssetsReady(true);
    }, 3200);

    return () => {
      clearTimeout(fallbackTimer);
      if (fastTimerRef.current) clearTimeout(fastTimerRef.current);
      lenis.off("scroll", onScroll);
      window.removeEventListener("scroll", onNativeScroll);
      releaseLenis();
      document.body.classList.remove("bg--grey", "bg--black");
      soundManager.dispose();
    };
  }, []);

  useEffect(() => {
    document.body.classList.toggle("bg--black", isFooterInViewport);
    document.body.classList.toggle("bg--grey", !isFooterInViewport);
  }, [isFooterInViewport]);

  const value = useMemo<SiteStateContextValue>(
    () => ({
      loadProgress,
      setLoadProgress,
      assetsReady,
      setAssetsReady,
      introComplete,
      setIntroComplete,
      introLoaderVisible,
      isFastMode,
      isFooterInViewport,
      setFooterInViewport,
      uiHovered,
      setUiHovered,
      newsletterOpen,
      setNewsletterOpen,
      isMuted,
      toggleMute,
      cursor,
      setCursor,
    }),
    [
      assetsReady,
      cursor,
      introComplete,
      introLoaderVisible,
      isFastMode,
      isFooterInViewport,
      isMuted,
      loadProgress,
      newsletterOpen,
      setCursor,
      toggleMute,
      uiHovered,
    ],
  );

  return <SiteStateContext.Provider value={value}>{children}</SiteStateContext.Provider>;
}
