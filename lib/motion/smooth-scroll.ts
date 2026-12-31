"use client";

import Lenis from "lenis";
import { ensureGsap, ScrollTrigger } from "./gsap";

let lenisInstance: Lenis | null = null;
let tickerCallback: ((time: number) => void) | null = null;
let refCount = 0;

export function acquireLenis(): Lenis {
  refCount += 1;
  if (lenisInstance) return lenisInstance;

  const gsap = ensureGsap();
  const lenis = new Lenis({
    duration: 1.15,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 1,
    touchMultiplier: 1.5,
  });

  lenis.on("scroll", ScrollTrigger.update);

  tickerCallback = (time: number) => {
    lenis.raf(time * 1000);
  };
  gsap.ticker.add(tickerCallback);
  gsap.ticker.lagSmoothing(0);

  lenisInstance = lenis;
  (window as unknown as { lenis?: Lenis }).lenis = lenis;
  return lenis;
}

export function releaseLenis() {
  refCount = Math.max(0, refCount - 1);
  if (refCount > 0 || !lenisInstance) return;

  const gsap = ensureGsap();
  if (tickerCallback) {
    gsap.ticker.remove(tickerCallback);
    tickerCallback = null;
  }
  lenisInstance.destroy();
  lenisInstance = null;
  delete (window as unknown as { lenis?: Lenis }).lenis;
}

export function getLenis(): Lenis | null {
  return lenisInstance;
}
