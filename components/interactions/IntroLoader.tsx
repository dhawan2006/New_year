"use client";

import { useEffect, useRef, useState } from "react";
import { ensureGsap } from "@/lib/motion/gsap";
import { useSiteState } from "./HomeProvider";
import GraphicIcon from "@/components/icons/GraphicIcon";
import GraphicIcon2 from "@/components/icons/GraphicIcon2";

export interface IntroLoaderProps {
  baseline: string;
  scrollDown: string;
}

export function SecondaryIntroOverlay({ baseline, scrollDown }: IntroLoaderProps) {
  const { introComplete, introLoaderVisible } = useSiteState();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const logoRef = useRef<HTMLDivElement | null>(null);
  const baselineRef = useRef<HTMLDivElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const words = baseline.split(" ");

  useEffect(() => {
    const gsap = ensureGsap();
    const el = rootRef.current;
    const logo = logoRef.current;
    const base = baselineRef.current;
    const scroll = scrollRef.current;
    if (!el || !logo || !base || !scroll) return;

    const show = introComplete && introLoaderVisible;
    const wordEls = base.querySelectorAll("div");

    const ctx = gsap.context(() => {
      gsap.to(logo, {
        autoAlpha: show ? 1 : 0,
        duration: show ? 0.6 : 0.3,
        ease: "sine.inOut",
      });
      gsap.to(wordEls, {
        opacity: show ? 1 : 0,
        duration: show ? 1.25 : 0.3,
        ease: "sine.inOut",
        stagger: show ? 0.1 : 0,
      });
      gsap.to(scroll, {
        autoAlpha: show ? 1 : 0,
        duration: show ? 1.25 : 0.3,
        ease: "sine.inOut",
        delay: show ? 0.25 : 0,
      });
    }, el);

    return () => ctx.revert();
  }, [introComplete, introLoaderVisible]);

  useEffect(() => {
    const onScroll = () => {
      if (window.innerWidth < 1024) return;
      const offset = -Math.max(0, window.scrollY) * 0.2;
      if (logoRef.current) logoRef.current.style.transform = `translateY(${offset}px)`;
      if (baselineRef.current) baselineRef.current.style.transform = `translateY(${offset}px)`;
      if (scrollRef.current) scrollRef.current.style.transform = `translateY(${offset}px)`;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      ref={rootRef}
      className={`introLoader${!introComplete ? " hidden" : ""}`}
      data-v-2bb8aacb=""
      data-v-0b3c665a=""
    >
      <div className="introLoader__bg" style={{ opacity: 0, pointerEvents: "none" }} data-v-0b3c665a="" />
      <div
        className="gridWrapper padding rowGap introLoader__wrapper"
        style={{ opacity: introComplete ? 1 : 0, pointerEvents: "none" }}
        data-v-0b3c665a=""
        data-v-ad74c4db=""
      >
        <div ref={logoRef} className="introLoader__logo" style={{ opacity: 0 }} data-v-0b3c665a="">
          <GraphicIcon />
        </div>
        <div className="introLoader__progressWrapper" data-v-0b3c665a="">
          <div className="introLoader__progressBar" data-v-0b3c665a="" />
          <div ref={baselineRef} className="introLoader__baseline" data-v-0b3c665a="">
            {words.map((w, i) => (
              <div key={i} style={{ opacity: 0 }} data-v-0b3c665a="">
                {w + (i < words.length - 1 ? "\u00A0" : "")}
              </div>
            ))}
          </div>
        </div>
        <div ref={scrollRef} className="introLoader__scrollDown" style={{ opacity: 0 }} data-v-0b3c665a="">
          <div data-v-0b3c665a="">
            <div data-v-0b3c665a="">{scrollDown}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function MainIntroLoader({ baseline }: { baseline: string }) {
  const { loadProgress, assetsReady, introComplete, setIntroComplete } = useSiteState();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const bgRef = useRef<HTMLDivElement | null>(null);
  const logoRef = useRef<HTMLDivElement | null>(null);
  const baselineRef = useRef<HTMLDivElement | null>(null);
  const countRef = useRef<HTMLDivElement | null>(null);
  const [displayPct, setDisplayPct] = useState(0);
  const [lockScroll, setLockScroll] = useState(true);
  const [dismissed, setDismissed] = useState(false);

  const smoothPctRef = useRef(0);
  const targetPctRef = useRef(0);
  const finishingRef = useRef(false);
  const words = baseline.split(" ");

  targetPctRef.current = assetsReady ? 1 : Math.max(0.08, loadProgress);

  useEffect(() => {
    const gsap = ensureGsap();
    const root = rootRef.current;
    const logoWrap = logoRef.current;
    const base = baselineRef.current;
    const count = countRef.current;
    if (!root || !logoWrap || !base || !count) return;

    const svgMaskRect = logoWrap.querySelector("defs > mask > rect");
    const wordEls = base.querySelectorAll("div");

    const ctx = gsap.context(() => {
      if (svgMaskRect) {
        gsap.fromTo(
          svgMaskRect,
          { x: "-66%" },
          { x: "0%", duration: 2.0, ease: "quart.out" },
        );
      }
      gsap.fromTo(
        wordEls,
        { opacity: 0 },
        { opacity: 1, duration: 0.9, ease: "sine.inOut", stagger: 0.1, delay: 0.2 },
      );
      gsap.fromTo(
        count,
        { opacity: 0 },
        { opacity: 1, duration: 0.7, ease: "sine.inOut", delay: 0.35 },
      );
    }, root);

    let rafId = 0;
    let lastTime = performance.now();
    const step = (now: number) => {
      rafId = requestAnimationFrame(step);
      const dt = Math.min(Math.max((now - lastTime) / 1000, 0.001), 0.1);
      lastTime = now;
      const k = 1 - Math.exp(-dt * 4.5);
      smoothPctRef.current += (targetPctRef.current - smoothPctRef.current) * k;
      const pct = Math.min(100, Math.round(smoothPctRef.current * 100));
      setDisplayPct(pct);

      if (!finishingRef.current && targetPctRef.current >= 1 && smoothPctRef.current > 0.96) {
        finishingRef.current = true;
        setDisplayPct(100);
        setIntroComplete(true);

        const tl = gsap.timeline({
          onComplete: () => {
            setLockScroll(false);
            setDismissed(true);
          },
        });
        if (bgRef.current) {
          tl.to(bgRef.current, { opacity: 0, duration: 0.9, ease: "sine.inOut" }, 0);
        }
        tl.to(logoWrap, { opacity: 0, duration: 0.45, ease: "sine.inOut" }, 0.25);
        tl.to(wordEls, { opacity: 0, duration: 0.5, ease: "sine.inOut", stagger: 0.05 }, 0.25);
        tl.to(count, { opacity: 0, duration: 0.45, ease: "sine.inOut" }, 0.25);
      }
    };
    rafId = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(rafId);
      ctx.revert();
    };
  }, [setIntroComplete]);

  if (dismissed) return null;

  return (
    <div
      ref={rootRef}
      className={`introLoader main${introComplete ? " hidden" : ""}${lockScroll ? " lockScroll" : ""}`}
      style={{ pointerEvents: introComplete ? "none" : "auto" }}
      data-v-41719f65=""
      data-v-0b3c665a=""
    >
      <div ref={bgRef} className="introLoader__bg" data-v-0b3c665a="" />
      <div className="gridWrapper padding rowGap introLoader__wrapper" style={{ opacity: 1 }} data-v-0b3c665a="" data-v-ad74c4db="">
        <div ref={logoRef} className="introLoader__logo" data-v-0b3c665a="">
          <GraphicIcon2 />
        </div>
        <div className="introLoader__progressWrapper" data-v-0b3c665a="">
          <div className="introLoader__progressBar" data-v-0b3c665a="" />
          <div ref={baselineRef} className="introLoader__baseline" data-v-0b3c665a="">
            {words.map((w, i) => (
              <div key={i} data-v-0b3c665a="">
                {w + (i < words.length - 1 ? "\u00A0" : "")}
              </div>
            ))}
          </div>
        </div>
        <div ref={countRef} className="introLoader__scrollDown" data-v-0b3c665a="">
          <div data-v-0b3c665a="">
            <div data-v-0b3c665a="">{displayPct}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
