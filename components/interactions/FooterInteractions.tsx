"use client";

import { useEffect, useRef, useState } from "react";
import { ensureGsap } from "@/lib/motion/gsap";
import { useSiteState } from "./HomeProvider";
import { soundManager } from "@/lib/audio/sound";
import FooterSceneCanvas from "@/components/scenes/FooterSceneCanvas";
import type { SiteContent } from "@/lib/types";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function FooterInteractions({ footer }: { footer: SiteContent["footer"] }) {
  const { isFooterInViewport, setFooterInViewport, newsletterOpen, setNewsletterOpen, setCursor } = useSiteState();

  const rootRef = useRef<HTMLDivElement | null>(null);
  const contactsRef = useRef<HTMLDivElement | null>(null);
  const emailRef = useRef<HTMLDivElement | null>(null);
  const addressRef = useRef<HTMLDivElement | null>(null);
  const nlOpenRef = useRef<HTMLDivElement | null>(null);
  const nlCloseRef = useRef<HTMLDivElement | null>(null);
  const nlFormRef = useRef<HTMLFormElement | null>(null);
  const networksRef = useRef<HTMLDivElement | null>(null);
  const lineRef = useRef<HTMLSpanElement | null>(null);

  const [emailInput, setEmailInput] = useState("");
  const [formState, setFormState] = useState<"idle" | "done" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [inputFocus, setInputFocus] = useState(false);
  const [inputHover, setInputHover] = useState(false);
  const copiedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const el = contactsRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          setFooterInViewport(entry.isIntersecting);
        });
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current);
      setFooterInViewport(false);
    };
  }, [setFooterInViewport]);

  useEffect(() => {
    const gsap = ensureGsap();
    const ctx = gsap.context(() => {
      if (isFooterInViewport) {
        if (emailRef.current) {
          gsap.fromTo(emailRef.current, { y: 60, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1.4, ease: "expo.out" });
        }
        gsap.to([addressRef.current, nlOpenRef.current, nlCloseRef.current, nlFormRef.current, networksRef.current].filter(Boolean), {
          autoAlpha: 1,
          duration: 1.2,
          delay: 0.25,
          ease: "sine.inOut",
        });
      } else {
        gsap.to([emailRef.current, addressRef.current, nlOpenRef.current, nlCloseRef.current, nlFormRef.current, networksRef.current].filter(Boolean), {
          autoAlpha: 0,
          duration: 0.5,
          ease: "sine.inOut",
        });
        setNewsletterOpen(false);
      }
    }, rootRef);

    return () => ctx.revert();
  }, [isFooterInViewport, setNewsletterOpen]);

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText(footer.email).catch(() => {});
    setCursor("Copied", true, false);
    if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current);
    copiedTimerRef.current = setTimeout(() => {
      setCursor(null, true, false);
    }, 3000);
  };

  const handleCtaHover = (enter: boolean) => {
    const gsap = ensureGsap();
    if (!lineRef.current) return;
    if (enter) soundManager.playSfx("hover");
    gsap.set(lineRef.current, { transformOrigin: enter ? "right center" : "left center" });
    gsap.to(lineRef.current, { scaleX: enter ? 0 : 1, duration: 0.5, ease: "power2.inOut" });
  };

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!EMAIL_RE.test(emailInput.trim())) {
      setFormState("error");
      setErrorMsg("Invalid email format");
      return;
    }
    setFormState("done");
    setErrorMsg("");
  };

  const isEmailValid = EMAIL_RE.test(emailInput.trim());

  return (
    <div
      ref={rootRef}
      className={`gridWrapper footer${isFooterInViewport ? " darkBg" : ""}`}
      data-v-2bb8aacb=""
      data-v-aa8f9b4c=""
      data-v-ad74c4db=""
    >
      <div className="footer__webgl" style={{ position: "relative" }} data-v-aa8f9b4c="">
        <FooterSceneCanvas />
        <div className="gridWrapper footer__projects" style={{ position: "relative", zIndex: 1 }} data-v-aa8f9b4c="" data-v-ad74c4db="">
          <div className="footer__projectsCtaWrapper" data-v-aa8f9b4c="">
            <a
              href={footer.projectsUrl}
              className="underlinedButton underlinedButton--largeFooterBg footer__projectsCta"
              data-after={footer.projectsCount}
              data-v-aa8f9b4c=""
              data-v-2e8dc707=""
              onMouseEnter={() => handleCtaHover(true)}
              onMouseLeave={() => handleCtaHover(false)}
              onClick={(e) => {
                soundManager.playSfx("click");
                e.preventDefault();
              }}
            >
              <span className="underlinedButton__text" data-v-2e8dc707="">
                {footer.projectsCta}
              </span>
              <span
                ref={lineRef}
                className={`underlinedButton__line${isFooterInViewport ? " lineIsWhite" : ""}`}
                data-v-2e8dc707=""
              />
            </a>
          </div>
        </div>
        <div
          ref={contactsRef}
          className={`gridWrapper footer__contacts${!isFooterInViewport ? " disabled" : ""}`}
          style={{ position: "relative", zIndex: 1, pointerEvents: isFooterInViewport ? "auto" : "none" }}
          data-v-aa8f9b4c=""
          data-v-ad74c4db=""
        >
          <div ref={emailRef} className="footer__email" style={{ opacity: 0 }} data-v-aa8f9b4c="">
            {!newsletterOpen && (
              <div data-v-aa8f9b4c="">
                <button
                  type="button"
                  data-v-aa8f9b4c=""
                  onClick={handleCopyEmail}
                  onMouseEnter={() => setCursor("Copy to clipboard", true, false)}
                  onMouseLeave={() => setCursor(null, true, false)}
                >
                  {footer.email}
                </button>
              </div>
            )}
          </div>
          <div ref={addressRef} className="footer__address" style={{ opacity: 0 }} data-v-aa8f9b4c="">
            <div data-v-aa8f9b4c="">
              <p data-v-aa8f9b4c="">
                {footer.addressLines.map((line, i) => (
                  <span key={i}>
                    {line}
                    {i < footer.addressLines.length - 1 && <br />}
                  </span>
                ))}
              </p>
            </div>
          </div>
          <div ref={nlOpenRef} className="footer__newsletterOpen" style={{ opacity: 0 }} data-v-aa8f9b4c="">
            {!newsletterOpen && (
              <div data-v-aa8f9b4c="">
                <button
                  type="button"
                  className="basicButton color--grey"
                  data-v-aa8f9b4c=""
                  data-v-13ca49d5=""
                  onClick={() => {
                    soundManager.playSfx("click");
                    setFormState("idle");
                    setErrorMsg("");
                    setNewsletterOpen(true);
                  }}
                >
                  {` ${footer.newsletterLabel} `}
                </button>
              </div>
            )}
          </div>
          <div ref={nlCloseRef} className="footer__newsletterClose" style={{ opacity: 0 }} data-v-aa8f9b4c="">
            {newsletterOpen && (
              <div data-v-aa8f9b4c="">
                <button
                  type="button"
                  className="basicButton color--grey"
                  data-v-aa8f9b4c=""
                  data-v-13ca49d5=""
                  onClick={() => setNewsletterOpen(false)}
                >
                  {` ${footer.newsletterCloseLabel} `}
                </button>
              </div>
            )}
          </div>
          <form
            ref={nlFormRef}
            className="footer__newsletterWrapper"
            style={{ opacity: 0 }}
            data-v-aa8f9b4c=""
            onSubmit={handleNewsletterSubmit}
            onMouseEnter={() => setInputHover(true)}
            onMouseLeave={() => setInputHover(false)}
          >
            <div className="footer__inputWrapper" data-v-aa8f9b4c="">
              {newsletterOpen && formState !== "done" && (
                <>
                  <input
                    className={`footer__newsletterInput${inputHover || inputFocus ? " footer__newsletterInput--hover" : ""}`}
                    placeholder="Newsletter"
                    inputMode="email"
                    name="email"
                    value={emailInput}
                    onChange={(e) => {
                      setEmailInput(e.target.value);
                      if (formState === "error") setFormState("idle");
                    }}
                    onFocus={() => setInputFocus(true)}
                    onBlur={() => setInputFocus(false)}
                    data-v-aa8f9b4c=""
                  />
                  <button
                    className={`footer__newsletterValidation${!isEmailValid ? " footer__newsletterValidation--disabled" : ""}`}
                    type="submit"
                    data-v-aa8f9b4c=""
                  >
                    Ok
                  </button>
                </>
              )}
            </div>
            {newsletterOpen && formState !== "done" && (
              <div
                className={`footer__newsletterLine${isEmailValid || inputHover || inputFocus ? " footer__newsletterLine--opaque" : ""}`}
                data-v-aa8f9b4c=""
              />
            )}
            {newsletterOpen && formState === "error" && errorMsg && (
              <div className="footer__newsletterError" data-v-aa8f9b4c="">
                {errorMsg}
              </div>
            )}
            {newsletterOpen && formState === "done" && (
              <div className="footer__newsletterDone" data-v-aa8f9b4c="">
                {footer.newsletterDone}
              </div>
            )}
          </form>
          <div ref={networksRef} className="footer__networks" style={{ opacity: 0 }} data-v-aa8f9b4c="">
            {footer.socials.map((s) => (
              <a
                key={s.label}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="basicButton"
                data-v-aa8f9b4c=""
                data-v-13ca49d5=""
              >
                {` ${s.label} `}
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
