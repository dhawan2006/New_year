"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CustomEase } from "gsap/CustomEase";

let registered = false;

export function ensureGsap() {
  if (registered || typeof window === "undefined") return gsap;
  gsap.registerPlugin(ScrollTrigger, CustomEase);
  CustomEase.create("transitionIn", ".2,0,0,1");
  CustomEase.create("transitionOut", ".4,0,0,1");
  CustomEase.create("circleDraw", "0.4, 0, 0, 1");
  registered = true;
  return gsap;
}

export { gsap, ScrollTrigger, CustomEase };
