"use client";

import { useEffect, useRef, type MutableRefObject } from "react";
import { ensureGsap, ScrollTrigger } from "@/lib/motion/gsap";
import { withBasePath } from "@/lib/paths";
import type { UnlockedContent } from "@/lib/types";
import VideoHoverFrame from "./VideoHoverFrame";

export interface UnlockedMessageStageProps {
  copy: UnlockedContent;
  reducedMotion: boolean;
  darkTransitionRef: MutableRefObject<number>;
  cameraZoomRef: MutableRefObject<number>;
}

// Matches AnimatedParagraph from the original site (HeroBlock.DoznkBHg.js):
// container drifts y: 50 -> 0 (2.0s, power2.out) while lines fade autoAlpha: 0 -> 1 (1.8s, stagger 0.1s, power1.out).
const OFFSET_CONFIG = { value: 50, duration: 2.0, ease: "power2.out" };
const OPACITY_CONFIG = { duration: 1.8, stagger: 0.1, ease: "power1.out" };

export default function UnlockedMessageStage({
  copy,
  reducedMotion,
  darkTransitionRef,
  cameraZoomRef,
}: UnlockedMessageStageProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const senderRef = useRef<HTMLDivElement | null>(null);
  const indicatorRef = useRef<HTMLDivElement | null>(null);
  const arrowLineRef = useRef<HTMLSpanElement | null>(null);
  const messageWrapRef = useRef<HTMLDivElement | null>(null);
  const messageRef = useRef<HTMLParagraphElement | null>(null);
  const videoStageRef = useRef<HTMLElement | null>(null);
  const videoFrameRef = useRef<HTMLButtonElement | null>(null);
  const videoElRef = useRef<HTMLVideoElement | null>(null);
  const wishWrapRef = useRef<HTMLDivElement | null>(null);
  const wishRef = useRef<HTMLParagraphElement | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    const sender = senderRef.current;
    const indicator = indicatorRef.current;
    const msgWrap = messageWrapRef.current;
    const msg = messageRef.current;
    const videoStage = videoStageRef.current;
    const videoFrame = videoFrameRef.current;
    const videoEl = videoElRef.current;
    const wishWrap = wishWrapRef.current;
    const wish = wishRef.current;
    if (!root || !sender || !indicator || !msgWrap || !msg || !wishWrap || !wish) return;

    const gsap = ensureGsap();
    const ambientState = { idleArrow: null as gsap.core.Tween | null };
    const timelines: gsap.core.Timeline[] = [];

    const setupParagraphReveal = (
      triggerEl: HTMLElement,
      textEl: HTMLElement,
      extraSelector?: string,
    ) => {
      const lines = Array.from(textEl.querySelectorAll<HTMLElement>("[data-reveal-line]"));
      const extras = extraSelector
        ? Array.from(triggerEl.querySelectorAll<HTMLElement>(extraSelector))
        : [];
      let activeTl: gsap.core.Timeline | null = null;
      let isRevealed = false;

      if (reducedMotion) {
        gsap.set([textEl, ...extras], { y: 0 });
        gsap.set([...lines, ...extras], { autoAlpha: 1 });
        return;
      }

      const playEnter = () => {
        if (isRevealed) return;
        isRevealed = true;
        activeTl?.kill();
        activeTl = gsap.timeline();
        timelines.push(activeTl);
        textEl.style.willChange = "transform";
        lines.forEach((line) => {
          line.style.willChange = "opacity";
        });
        activeTl.fromTo(
          textEl,
          { y: OFFSET_CONFIG.value },
          { y: 0, duration: OFFSET_CONFIG.duration, ease: OFFSET_CONFIG.ease },
          0,
        );
        activeTl.fromTo(
          lines,
          { autoAlpha: 0 },
          {
            autoAlpha: 1,
            duration: OPACITY_CONFIG.duration,
            stagger: OPACITY_CONFIG.stagger,
            ease: OPACITY_CONFIG.ease,
          },
          0,
        );
        if (extras.length > 0) {
          activeTl.fromTo(
            extras,
            { autoAlpha: 0, y: 24 },
            {
              autoAlpha: 1,
              y: 0,
              duration: 1.5,
              stagger: 0.28,
              ease: "power2.out",
            },
            0.45,
          );
        }
      };

      const resetReveal = () => {
        isRevealed = false;
        activeTl?.kill();
        gsap.set(textEl, { y: OFFSET_CONFIG.value });
        gsap.set(lines, { autoAlpha: 0 });
        if (extras.length > 0) {
          gsap.set(extras, { autoAlpha: 0, y: 24 });
        }
      };

      resetReveal();

      ScrollTrigger.create({
        trigger: triggerEl,
        start: "top 86%",
        onEnter: playEnter,
        onEnterBack: playEnter,
        onLeaveBack: resetReveal,
      });
    };

    const ctx = gsap.context(() => {
      darkTransitionRef.current = 0;

      setupParagraphReveal(msgWrap, msg);
      setupParagraphReveal(wishWrap, wish, "[data-closing-line]");

      // Cinematic clip-path + gentle parallax reveal for video1.mp4 (Immersive Garden style).
      if (videoStage && videoFrame && videoEl) {
        if (reducedMotion) {
          gsap.set(videoFrame, {
            autoAlpha: 1,
            clipPath: "inset(0% 0% 0% 0%)",
            y: 0,
          });
          gsap.set(videoEl, { scale: 1 });
        } else {
          let videoTl: gsap.core.Timeline | null = null;
          let videoRevealed = false;

          const playVideoEnter = () => {
            if (videoRevealed) return;
            videoRevealed = true;
            videoTl?.kill();
            videoTl = gsap.timeline();
            timelines.push(videoTl);
            videoTl.fromTo(
              videoFrame,
              {
                autoAlpha: 0,
                clipPath: "inset(8% 0% 8% 0%)",
              },
              {
                autoAlpha: 1,
                clipPath: "inset(0% 0% 0% 0%)",
                duration: 1.35,
                ease: "power3.out",
              },
              0,
            );
            videoTl.fromTo(
              videoEl,
              { scale: 1.07 },
              { scale: 1, duration: 1.6, ease: "power3.out" },
              0,
            );
          };

          const resetVideoReveal = () => {
            videoRevealed = false;
            videoTl?.kill();
            gsap.set(videoFrame, {
              autoAlpha: 0,
              clipPath: "inset(8% 0% 8% 0%)",
            });
            gsap.set(videoEl, { scale: 1.07 });
          };

          resetVideoReveal();

          ScrollTrigger.create({
            trigger: videoStage,
            start: "top 82%",
            onEnter: playVideoEnter,
            onEnterBack: playVideoEnter,
            onLeaveBack: resetVideoReveal,
          });

          gsap.fromTo(
            videoFrame,
            { y: 38 },
            {
              y: -38,
              ease: "none",
              scrollTrigger: {
                trigger: videoStage,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.7,
              },
            },
          );
        }
      }

      if (reducedMotion) {
        gsap.set(sender, { autoAlpha: 1, y: 0 });
        gsap.set(indicator, { autoAlpha: 1, y: 0 });
        cameraZoomRef.current = 1;
        return;
      }

      // Editorial entrance for the centered sender attribution as Stage 2 opens.
      const senderItems = Array.from(sender.querySelectorAll<HTMLElement>("[data-sender-line]"));
      gsap.fromTo(
        sender,
        { y: 30 },
        { y: 0, duration: 1.8, ease: "power2.out", delay: 0.12 },
      );
      gsap.fromTo(
        senderItems,
        { autoAlpha: 0 },
        { autoAlpha: 1, duration: 1.5, stagger: 0.14, ease: "power1.out", delay: 0.12 },
      );

      // Fade in minimal scroll cue cleanly once unlocked.
      gsap.fromTo(
        indicator,
        { autoAlpha: 0, y: 18 },
        { autoAlpha: 1, y: 0, duration: 1.1, ease: "transitionOut", delay: 0.4 },
      );

      // Gentle ambient hairline pulse on the scroll indicator.
      if (arrowLineRef.current) {
        ambientState.idleArrow = gsap.fromTo(
          arrowLineRef.current,
          { scaleY: 0.35, transformOrigin: "top center", opacity: 0.45 },
          {
            scaleY: 1,
            opacity: 1,
            duration: 1.45,
            ease: "sine.inOut",
            repeat: -1,
            yoyo: true,
          },
        );
      }

      // Scroll-linked sender drift, cue fade, and subtle WebGL camera breath in light plaster theme.
      ScrollTrigger.create({
        trigger: root,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.65,
        onUpdate: (self) => {
          const p = self.progress;
          const senderAlpha = 1 - Math.min(1, p / 0.16);
          const indicatorAlpha = 1 - Math.min(1, p / 0.12);
          gsap.set(sender, {
            opacity: senderAlpha,
            y: p * -110,
          });
          gsap.set(indicator, {
            opacity: indicatorAlpha,
            y: p * 40,
          });
          darkTransitionRef.current = 0;
          cameraZoomRef.current = 1 + Math.sin(p * Math.PI) * 0.055;
        },
      });
    }, root);

    const refreshId = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      cancelAnimationFrame(refreshId);
      timelines.forEach((tl) => tl.kill());
      ambientState.idleArrow?.kill();
      ctx.revert();
      darkTransitionRef.current = 0;
      cameraZoomRef.current = 1;
      document.body.classList.add("bg--grey");
      document.body.classList.remove("bg--black");
    };
  }, [cameraZoomRef, darkTransitionRef, reducedMotion]);

  return (
    <div ref={rootRef} className={`ig-unlocked${reducedMotion ? " is-reduced" : ""}`}>
      {/* Opening unlocked viewport with centered sender attribution and scroll cue */}
      <section className="ig-unlocked__opening" aria-label="Scroll to reveal">
        <div ref={senderRef} className="ig-unlocked__sender">
          <span
            data-sender-line=""
            className="ig-unlocked__sender-label"
            style={{ opacity: reducedMotion ? 1 : 0 }}
          >
            {copy.senderLabel}
          </span>
          <p
            data-sender-line=""
            className="ig-unlocked__sender-name"
            style={{ opacity: reducedMotion ? 1 : 0 }}
          >
            {copy.senderName}
          </p>
        </div>

        <div ref={indicatorRef} className="ig-scroll-cue" style={{ opacity: reducedMotion ? 1 : 0 }}>
          <span className="ig-scroll-cue__text">{copy.scrollIndicator}</span>
          <span className="ig-scroll-cue__track" aria-hidden="true">
            <span ref={arrowLineRef} className="ig-scroll-cue__line" />
          </span>
        </div>
      </section>

      {/* Main romantic sentence */}
      <section ref={messageWrapRef} className="ig-unlocked__message-stage" aria-label="Message">
        <p ref={messageRef} className="ig-final-message" aria-label={copy.message}>
          {copy.messageLines.map((line, idx) => (
            <span key={idx} data-reveal-line="" className="ig-final-message__line">
              {line}
            </span>
          ))}
        </p>
      </section>

      {/* Featured video block with original Immersive Garden WebGL fluid-ripple hover */}
      <section ref={videoStageRef} className="ig-unlocked__video-stage" aria-label="Video">
        <VideoHoverFrame
          src={withBasePath("/videos/video1.mp4")}
          width={720}
          height={720}
          reducedMotion={reducedMotion}
          frameRef={videoFrameRef}
          videoRef={videoElRef}
        />
      </section>

      {/* Closing New Year wish & quiet personal note */}
      <section ref={wishWrapRef} className="ig-unlocked__wish-stage" aria-label="New Year wish">
        <div className="ig-unlocked__wish-inner">
          <p ref={wishRef} className="ig-final-wish" aria-label={copy.wish}>
            {copy.wishLines.map((line, idx) => (
              <span key={idx} data-reveal-line="" className="ig-final-message__line">
                {line}
              </span>
            ))}
          </p>

          <div className="ig-closing-notes">
            <span data-closing-line="" className="ig-closing-notes__rule" aria-hidden="true" />
            <p data-closing-line="" className="ig-closing-note">
              {copy.closingNote}
            </p>
            <p data-closing-line="" className="ig-closing-final">
              {copy.finalLine}
            </p>
            <span data-closing-line="" className="ig-closing-notes__rule ig-closing-notes__rule--soft" aria-hidden="true" />
            <p data-closing-line="" className="ig-closing-reply">
              {copy.replyNote}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
