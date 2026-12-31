"use client";

import { useEffect, useRef } from "react";
import { ensureGsap } from "@/lib/motion/gsap";

export interface TextBlockRevealProps {
  id: string;
  label: string;
  body: string;
}

export default function TextBlockReveal({ id, label, body }: TextBlockRevealProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const labelRef = useRef<HTMLDivElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    const labelEl = labelRef.current;
    const bodyEl = bodyRef.current;
    if (!root || !labelEl || !bodyEl) return;

    const gsap = ensureGsap();
    const ctx = gsap.context(() => {
      gsap.set([labelEl, bodyEl], { autoAlpha: 0, y: 50 });
    }, root);

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            gsap.to(labelEl, { autoAlpha: 1, y: 0, duration: 1.8, ease: "power2.out" });
            gsap.to(bodyEl, { autoAlpha: 1, y: 0, duration: 2.0, delay: 0.1, ease: "power2.out" });
          } else if (entry.boundingClientRect.top > window.innerHeight) {
            gsap.set([labelEl, bodyEl], { autoAlpha: 0, y: 50 });
          }
        });
      },
      { threshold: 0.1 },
    );
    io.observe(root);

    return () => {
      io.disconnect();
      ctx.revert();
    };
  }, []);

  return (
    <div
      ref={rootRef}
      className="gridWrapper padding textBlock align--center"
      id={id}
      data-v-2bb8aacb=""
      data-v-6a93ec76=""
      data-v-ad74c4db=""
    >
      <div ref={labelRef} className="textBlock__text textBlock__text--1 fontSize--small" data-v-6a93ec76="">
        {label}
      </div>
      <div ref={bodyRef} className="textBlock__text textBlock__text--2 fontSize--large" data-v-6a93ec76="">
        {body}
      </div>
    </div>
  );
}
