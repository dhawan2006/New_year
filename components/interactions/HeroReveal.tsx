"use client";

import { useEffect, useRef } from "react";
import { ensureGsap } from "@/lib/motion/gsap";
import { useSiteState } from "./HomeProvider";

export interface HeroRevealProps {
  lines: string[];
}

export default function HeroReveal({ lines }: HeroRevealProps) {
  const { introComplete, introLoaderVisible } = useSiteState();
  const titleRef = useRef<HTMLHeadingElement | null>(null);

  useEffect(() => {
    const el = titleRef.current;
    if (!el) return;
    const gsap = ensureGsap();
    const show = introComplete && !introLoaderVisible;

    const tween = gsap.to(el, {
      opacity: show ? 1 : 0,
      duration: show ? 1.4 : 0.45,
      ease: "sine.inOut",
    });
    return () => {
      tween.kill();
    };
  }, [introComplete, introLoaderVisible]);

  useEffect(() => {
    const el = titleRef.current;
    if (!el) return;
    const onScroll = () => {
      el.style.transform = `translate3d(0, ${window.scrollY * -0.4}px, 0)`;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="hero hasFitHeight left" data-v-2bb8aacb="" data-v-42a3f0a4="">
      <div className="gridWrapper padding wrapper" data-v-42a3f0a4="" data-v-ad74c4db="">
        <h1
          ref={titleRef}
          className="hero__text1 left"
          data-webgl-title=""
          style={{ opacity: 0, transition: "none" }}
          data-v-42a3f0a4=""
        >
          {lines.map((line, i) => (
            <span key={i}>
              {line}
              {i < lines.length - 1 && <br />}
            </span>
          ))}
        </h1>
      </div>
    </div>
  );
}
