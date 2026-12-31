"use client";

import { useEffect } from "react";
import { getLenis } from "@/lib/motion/smooth-scroll";

const SCROLL_KEYS = new Set([
  "ArrowUp",
  "ArrowDown",
  "PageUp",
  "PageDown",
  "Home",
  "End",
  " ",
  "Spacebar",
]);

/**
 * Locks scrolling across wheel, trackpad, touch, keyboard, and programmatic
 * scroll changes until `locked` transitions to false.
 */
export function useScrollLock(locked: boolean) {
  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;

    if (!locked) {
      html.classList.remove("ig-scroll-locked");
      body.classList.remove("ig-scroll-locked");
      const lenis = getLenis();
      lenis?.start();
      return;
    }

    html.classList.add("ig-scroll-locked");
    body.classList.add("ig-scroll-locked");
    window.scrollTo(0, 0);
    getLenis()?.stop();

    const preventWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();
    };

    const preventTouch = (e: TouchEvent) => {
      // Allow tapping inside inputs/buttons without initiating viewport scroll.
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "BUTTON")) {
        return;
      }
      e.preventDefault();
    };

    const preventKeys = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isField = target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA");
      if (SCROLL_KEYS.has(e.key)) {
        if (isField && (e.key === "ArrowLeft" || e.key === "ArrowRight" || e.key === "Home" || e.key === "End")) {
          return;
        }
        e.preventDefault();
        e.stopPropagation();
      }
    };

    const forceTop = () => {
      if (window.scrollY !== 0 || document.documentElement.scrollTop !== 0) {
        window.scrollTo(0, 0);
      }
    };

    window.addEventListener("wheel", preventWheel, { passive: false, capture: true });
    window.addEventListener("touchmove", preventTouch, { passive: false, capture: true });
    window.addEventListener("keydown", preventKeys, { capture: true });
    window.addEventListener("scroll", forceTop, { passive: true, capture: true });

    return () => {
      html.classList.remove("ig-scroll-locked");
      body.classList.remove("ig-scroll-locked");
      window.removeEventListener("wheel", preventWheel, { capture: true });
      window.removeEventListener("touchmove", preventTouch, { capture: true });
      window.removeEventListener("keydown", preventKeys, { capture: true });
      window.removeEventListener("scroll", forceTop, { capture: true });
    };
  }, [locked]);
}
