"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ensureGsap } from "@/lib/motion/gsap";
import { formatCgpaInput, formatDobInput, unlockWithCredentials } from "@/lib/auth/verify";
import type { ExperienceContent, UnlockedContent } from "@/lib/types";

export interface PrivateEntryStageProps {
  copy: ExperienceContent["entry"];
  reducedMotion: boolean;
  onUnlocked: (content: UnlockedContent) => void;
}

type SubmitPhase = "idle" | "verifying" | "unlocked";

export default function PrivateEntryStage({
  copy,
  reducedMotion,
  onUnlocked,
}: PrivateEntryStageProps) {
  const rootRef = useRef<HTMLElement | null>(null);
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const supportingRef = useRef<HTMLParagraphElement | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);
  const fieldsRef = useRef<HTMLDivElement | null>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const buttonLineRef = useRef<HTMLSpanElement | null>(null);
  const errorRef = useRef<HTMLParagraphElement | null>(null);
  const dobInputRef = useRef<HTMLInputElement | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const attemptsRef = useRef(0);
  const mountedRef = useRef(true);

  const [dob, setDob] = useState("");
  const [cgpa, setCgpa] = useState("");
  const [focused, setFocused] = useState<"dob" | "cgpa" | null>(null);
  const [phase, setPhase] = useState<SubmitPhase>("idle");
  const [errorVisible, setErrorVisible] = useState(false);

  // Cinematic entrance choreography
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const gsap = ensureGsap();
    const maskLines = root.querySelectorAll<HTMLElement>("[data-entry-line]");
    const fadeEls = [supportingRef.current, fieldsRef.current, buttonRef.current].filter(Boolean);

    if (reducedMotion) {
      gsap.set(maskLines, { yPercent: 0, autoAlpha: 1 });
      gsap.set(fadeEls, { y: 0, autoAlpha: 1 });
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay: 0.15 });
      tl.fromTo(
        maskLines,
        { yPercent: 108, autoAlpha: 0 },
        { yPercent: 0, autoAlpha: 1, duration: 1.15, ease: "transitionOut", stagger: 0.08 },
        0,
      );
      tl.fromTo(
        supportingRef.current,
        { y: 18, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 1.0, ease: "transitionOut" },
        0.28,
      );
      tl.fromTo(
        fieldsRef.current,
        { y: 20, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 1.0, ease: "transitionOut" },
        0.42,
      );
      tl.fromTo(
        buttonRef.current,
        { y: 14, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.9, ease: "transitionOut" },
        0.54,
      );
    }, root);

    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      ctx.revert();
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [reducedMotion]);

  // Subtle button hover line sweep
  const handleButtonHover = (enter: boolean) => {
    if (phase !== "idle" || reducedMotion || !buttonLineRef.current) return;
    const gsap = ensureGsap();
    gsap.set(buttonLineRef.current, { transformOrigin: enter ? "right center" : "left center" });
    gsap.to(buttonLineRef.current, { scaleX: enter ? 0 : 1, duration: 0.45, ease: "transitionOut" });
  };

  const triggerErrorAnimation = () => {
    setErrorVisible(true);
    const gsap = ensureGsap();
    if (reducedMotion) return;

    if (formRef.current) {
      gsap.fromTo(
        formRef.current,
        { x: 0 },
        {
          keyframes: [
            { x: -6, duration: 0.06 },
            { x: 6, duration: 0.06 },
            { x: -4, duration: 0.055 },
            { x: 4, duration: 0.055 },
            { x: 0, duration: 0.06 },
          ],
          ease: "power1.inOut",
        },
      );
    }
    if (errorRef.current) {
      gsap.fromTo(
        errorRef.current,
        { autoAlpha: 0, y: 6 },
        { autoAlpha: 1, y: 0, duration: 0.45, ease: "transitionOut" },
      );
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (phase !== "idle") return;

    setErrorVisible(false);
    setPhase("verifying");

    const startedAt = performance.now();
    const result = await unlockWithCredentials(dob, cgpa);
    if (!mountedRef.current) return;

    // Preserve a refined minimum verification beat and gentle cooldown after repeated misses.
    const backoff = result.ok ? 0 : Math.min(2600, Math.max(0, (attemptsRef.current - 1) * 700));
    const minDuration = (reducedMotion ? 80 : 420) + backoff;
    const waitMs = Math.max(0, minDuration - (performance.now() - startedAt));

    if (waitMs > 0) {
      await new Promise<void>((resolve) => {
        timerRef.current = setTimeout(resolve, waitMs);
      });
      if (!mountedRef.current) return;
    }

    if (!result.ok) {
      attemptsRef.current += 1;
      setPhase("idle");
      triggerErrorAnimation();
      dobInputRef.current?.focus({ preventScroll: true });
      return;
    }

    // Clear credentials immediately once decrypted so they are not retained in memory.
    attemptsRef.current = 0;
    const decrypted = result.content;
    setDob("");
    setCgpa("");
    setPhase("unlocked");

    const exitDelay = reducedMotion ? 160 : 420;
    timerRef.current = setTimeout(() => {
      if (!mountedRef.current) return;
      const gsap = ensureGsap();
      const root = rootRef.current;
      if (!root || reducedMotion) {
        onUnlocked(decrypted);
        return;
      }

      const targets = [
        headingRef.current,
        supportingRef.current,
        fieldsRef.current,
        buttonRef.current,
        errorRef.current,
      ].filter(Boolean);

      gsap.to(targets, {
        y: -26,
        autoAlpha: 0,
        duration: 0.78,
        stagger: 0.05,
        ease: "transitionIn",
        onComplete: () => {
          onUnlocked(decrypted);
        },
      });
    }, exitDelay);
  };

  const buttonText =
    phase === "verifying"
      ? copy.verifyingLabel
      : phase === "unlocked"
        ? copy.unlockedLabel
        : copy.submitLabel;

  return (
    <section ref={rootRef} className="ig-entry" aria-label="Private Entry">
      <div className="ig-entry__inner">
        <h1 ref={headingRef} className="ig-entry__heading">
          <span className="ig-mask-line">
            <span data-entry-line="" className="ig-mask-line__inner">
              {copy.heading}
            </span>
          </span>
        </h1>

        <p ref={supportingRef} className="ig-entry__supporting">
          {copy.supporting}
        </p>

        <form ref={formRef} className="ig-entry__form" onSubmit={handleSubmit} noValidate>
          <div ref={fieldsRef} className="ig-entry__fields">
            <div className={`ig-field${focused === "dob" || dob ? " is-active" : ""}`}>
              <label htmlFor="entry-dob" className="ig-field__label">
                {copy.dobLabel}
              </label>
              <input
                ref={dobInputRef}
                id="entry-dob"
                name="dob"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                spellCheck={false}
                placeholder={copy.dobPlaceholder}
                value={dob}
                disabled={phase !== "idle"}
                aria-invalid={errorVisible}
                aria-describedby={errorVisible ? "entry-error" : undefined}
                onFocus={() => setFocused("dob")}
                onBlur={() => setFocused(null)}
                onKeyDown={(e) => {
                  // Allow seamless backspacing across auto-inserted hyphens.
                  if (e.key === "Backspace" && dob.endsWith("-")) {
                    e.preventDefault();
                    setDob(dob.slice(0, -2));
                  }
                }}
                onChange={(e) => {
                  setDob(formatDobInput(e.target.value));
                  if (errorVisible) setErrorVisible(false);
                }}
                className="ig-field__input"
              />
              <span className="ig-field__rule" aria-hidden="true">
                <span className="ig-field__rule-fill" />
              </span>
            </div>

            <div className={`ig-field${focused === "cgpa" || cgpa ? " is-active" : ""}`}>
              <label htmlFor="entry-cgpa" className="ig-field__label">
                {copy.cgpaLabel}
              </label>
              <input
                id="entry-cgpa"
                name="cgpa"
                type="text"
                inputMode="decimal"
                autoComplete="off"
                spellCheck={false}
                placeholder={copy.cgpaPlaceholder}
                value={cgpa}
                disabled={phase !== "idle"}
                aria-invalid={errorVisible}
                aria-describedby={errorVisible ? "entry-error" : undefined}
                onFocus={() => setFocused("cgpa")}
                onBlur={() => setFocused(null)}
                onChange={(e) => {
                  setCgpa(formatCgpaInput(e.target.value));
                  if (errorVisible) setErrorVisible(false);
                }}
                className="ig-field__input"
              />
              <span className="ig-field__rule" aria-hidden="true">
                <span className="ig-field__rule-fill" />
              </span>
            </div>
          </div>

          <div className="ig-entry__actions">
            <button
              ref={buttonRef}
              type="submit"
              disabled={phase !== "idle"}
              className={`ig-unlock-btn${phase === "verifying" ? " is-verifying" : ""}${phase === "unlocked" ? " is-unlocked" : ""}`}
              onMouseEnter={() => handleButtonHover(true)}
              onMouseLeave={() => handleButtonHover(false)}
            >
              <span className="ig-unlock-btn__label">{buttonText}</span>
              <span ref={buttonLineRef} className="ig-unlock-btn__line" aria-hidden="true" />
            </button>

            <p
              ref={errorRef}
              id="entry-error"
              role="alert"
              aria-live="polite"
              className={`ig-entry__error${errorVisible ? " is-visible" : ""}`}
            >
              {errorVisible ? copy.errorMessage : "\u00A0"}
            </p>
          </div>
        </form>
      </div>
    </section>
  );
}
