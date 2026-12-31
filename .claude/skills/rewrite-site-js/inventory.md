# The site's scripts

Everything https://immersive-g.com/ runs that is the site's own code (libraries such as GSAP,
jQuery or Lenis and analytics are left out: use their npm packages, and don't
rebuild tracking). The readable copies are in `.livery-build/handoff/original/`; none of
them runs in this project. Rebuild what each one does, in this order: scripts that
touch the page first, smallest first; code nothing on the page refers to last.

Classes and ids are read from each script's code and kept only when the page's
markup has them, so they are what the rebuilt version has to find. "Switches"
are state classes the script adds or removes (`is-open`, `active`…): the CSS
for those states is still in the project, so adding the same class gives the
same look.

Keep the **Status** column up to date as you work: `todo`, `rebuilt in <file>`,
`not needed (<why>)`, or `stuck (<what differs>)`.

| # | Script | From | Lines | Libraries | Draws with | Used in | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `inline-1.js` | inline script 1 on the page | 20 | - | - | `page.tsx` | not needed (Nuxt config replaced by `content/site.json`) |
| 2 | `assets/ProjectBackstagePage.Bh_iOA_x.js` | a file of the site | 197 | jQuery | - | - | not needed (backstage route not exported) |
| 3 | `assets/PrevNextButton.B66t4y4U.js` | a file of the site | 225 | - | - | - | not needed (subpage navigation not exported) |
| 4 | `assets/HomePage.ClaPmn7U.js` | a file of the site | 368 | - | - | - | rebuilt in `components/interactions/ScrollCursor.tsx` & `app/(home)/page.tsx` |
| 5 | `assets/BasicButton.D91CLqAw.js` | a file of the site | 413 | - | - | `Footer.tsx` | rebuilt in `components/interactions/FooterInteractions.tsx` & `Header.tsx` |
| 6 | `assets/AboutPage.DgUWXiAT.js` | a file of the site | 450 | - | - | `CartierWatchesAndWonders24Section.tsx`, `GirardPerregauxCasquetteSection.tsx`, `HatomSection.tsx`, `LouisVuittonVIASection.tsx` +4 | not needed (about route not exported; IntersectionObserver pattern in `TextBlockReveal.tsx`) |
| 7 | `assets/HeroBlock.DoznkBHg.js` | a file of the site | 689 | - | - | `page.tsx` | rebuilt in `components/interactions/HeroReveal.tsx`, `TextBlockReveal.tsx` & `MediaBlockPlayer.tsx` |
| 8 | `assets/index.CeH_ahVV.js` | a file of the site | 719 | - | - | - | not needed (projects listing route not exported) |
| 9 | `assets/ProjectPage.Cv0OM6xq.js` | a file of the site | 830 | - | - | `page.tsx` | not needed (project detail route not exported) |
| 10 | `assets/default.CxpTjDRZ.js` | a file of the site | 1313 | jQuery, three.js | three.js, canvas 2D | `page.tsx` | rebuilt in `components/interactions/Header.tsx`, `CustomCursor.tsx` & `SoundButton.tsx` |
| 11 | `assets/AllProjectsButton.BJXpRcDM.js` | a file of the site | 1466 | jQuery | canvas 2D | - | rebuilt in `components/interactions/AllProjectsButton.tsx` & `FooterInteractions.tsx` |
| 12 | `assets/vue3-lottie.es.B1QeRuZw.js` | a file of the site | 11774 | - | canvas 2D | `page.tsx` | rebuilt in `components/interactions/Header.tsx` (`lottie-web`) |
| 13 | `assets/entry.DyxL_KXi.js` | a file of the site | 18557 | GSAP, ScrollTrigger, jQuery | three.js, WebGL2, WebGL, canvas 2D | `page.tsx`, `ArtisansDIdEsSection.tsx`, `Aten7Section.tsx`, `CartierEndOfYear23Section.tsx` +8 | rebuilt in `lib/scenes/home-relief/create.ts`, `lib/scenes/footer-scene/create.ts`, `lib/motion/smooth-scroll.ts` & `components/interactions/IntroLoader.tsx` |
| 14 | `assets/component-stub.FmFgRqLi.js` | a file of the site | 2 | - | - | - | not needed (Nuxt empty component stub) |
| 15 | `assets/proto.DuMH9e-J.js` | a file of the site | 2 | - | - | - | not needed (Nuxt proto layout stub) |
| 16 | `assets/useTimeRaf.CEtG5dZ4.js` | a file of the site | 2 | - | - | - | rebuilt in `requestAnimationFrame` loops inside interaction components |
| 17 | `assets/index.D4TZz6rT.js` | a file of the site | 37 | - | - | - | not needed (Nuxt home route wrapper replaced by `app/(home)/page.tsx`) |
| 18 | `assets/index.C0GRCNhC.js` | a file of the site | 40 | - | - | - | not needed (Nuxt backstage route wrapper not exported) |
| 19 | `assets/index.D7bwnB0L.js` | a file of the site | 45 | - | - | - | not needed (Nuxt detail route wrapper not exported) |
| 20 | `assets/sortGeometryVertices-CjfG_b7R.js` | a file of the site | 60 | - | - | - | not needed (about-detail vertex sorting worker not used on home) |
| 21 | `assets/preview.qrRKLGJD.js` | a file of the site | 75 | - | - | - | not needed (CMS draft preview route) |
| 22 | `assets/BlocksPage.Bs5C7G0C.js` | a file of the site | 128 | jQuery | - | - | not needed (Nuxt 404/fallback blocks page) |
| 23 | `assets/asyncData.B6IxwMmT.js` | a file of the site | 140 | - | - | - | not needed (Nuxt data fetching helper) |
| 24 | `webgl/libs/basis/basis_transcoder.js` | a file of the site | 2495 | - | - | - | not needed (home GLBs use Draco + WebP, no KTX2/Basis) |
| 25 | `webgl/libs/draco/draco_wasm_wrapper.js` | a file of the site | 2506 | - | - | - | rebuilt in `public/3d/decoders/draco/` (Three.js `DRACOLoader`) |

## 1. inline-1.js

- Code: `.livery-build/handoff/original/inline-1.js` (inline script 1 on the page, 20 lines)
- Classes it looks up: `app`
- Classes it switches: none
- Ids: none
- Events and timing: none
- Libraries: none
- Elements in: `app/(home)/page.tsx`
- Measured on the live site (`.livery-build/recordings/`): nothing on its classes

## 2. assets/ProjectBackstagePage.Bh_iOA_x.js

- Code: `.livery-build/handoff/original/assets/ProjectBackstagePage.Bh_iOA_x.js` (a file of the site, 197 lines)
- Classes it looks up: none
- Classes it switches: `timeline--wrapper`, `timeline--sections__wrapper`, `timeline--progress__wrapper`, `text--wrapper`, `timeline--section`, `timeline--progress`, `text--container`
- Ids: none
- Events and timing: `backstage:end`
- Libraries: jQuery
- Elements in: nothing on the page (a helper, or code for other pages): check before rebuilding it
- Measured on the live site (`.livery-build/recordings/`): nothing on its classes

## 3. assets/PrevNextButton.B66t4y4U.js

- Code: `.livery-build/handoff/original/assets/PrevNextButton.B66t4y4U.js` (a file of the site, 225 lines)
- Classes it looks up: none
- Classes it switches: `--offset-width`, `ctaButton--white`
- Ids: none
- Events and timing: none
- Libraries: none
- Elements in: nothing on the page (a helper, or code for other pages): check before rebuilding it
- Measured on the live site (`.livery-build/recordings/`): nothing on its classes

## 4. assets/HomePage.ClaPmn7U.js

- Code: `.livery-build/handoff/original/assets/HomePage.ClaPmn7U.js` (a file of the site, 368 lines)
- Classes it looks up: none
- Classes it switches: `dot__default--hide`, `dot--active`, `has-home-scroll-indication`, `has-fit-height`, `visible`
- Ids: none
- Events and timing: `mousemove`, `scrollSmooth`
- Libraries: none
- Elements in: nothing on the page (a helper, or code for other pages): check before rebuilding it
- Measured on the live site (`.livery-build/recordings/`): nothing on its classes

## 5. assets/BasicButton.D91CLqAw.js

- Code: `.livery-build/handoff/original/assets/BasicButton.D91CLqAw.js` (a file of the site, 413 lines)
- Classes it looks up: none
- Classes it switches: `color--grey`
- Ids: none
- Events and timing: `(IntersectionObserver)`
- Libraries: none
- Elements in: `components/layout/Footer.tsx`
- Measured on the live site (`.livery-build/recordings/`): nothing on its classes

## 6. assets/AboutPage.DgUWXiAT.js

- Code: `.livery-build/handoff/original/assets/AboutPage.DgUWXiAT.js` (a file of the site, 450 lines)
- Classes it looks up: `title`
- Classes it switches: `isInViewport`, `aboutSectionBttn__wrapper--legend`, `aboutSectionBttn__wrapper--mobileNumber`
- Ids: none
- Events and timing: `(IntersectionObserver)`, `(animation frames)`, `(timers)`
- Libraries: none
- Elements in: `components/home/CartierWatchesAndWonders24Section.tsx`, `components/home/GirardPerregauxCasquetteSection.tsx`, `components/home/HatomSection.tsx`, `components/home/LouisVuittonVIASection.tsx`, `components/ui/Mediablock.tsx`, `components/ui/Mediablock2.tsx`, `components/ui/Mediablock3.tsx`, `components/ui/Mediablock4.tsx`
- Measured on the live site (`.livery-build/recordings/`): nothing on its classes

## 7. assets/HeroBlock.DoznkBHg.js

- Code: `.livery-build/handoff/original/assets/HeroBlock.DoznkBHg.js` (a file of the site, 689 lines)
- Classes it looks up: none
- Classes it switches: `textBlock__text--1`, `textBlock__text--2`
- Ids: none
- Events and timing: none
- Libraries: none
- Elements in: `app/(home)/page.tsx`
- Measured on the live site (`.livery-build/recordings/`): nothing on its classes

## 8. assets/index.CeH_ahVV.js

- Code: `.livery-build/handoff/original/assets/index.CeH_ahVV.js` (a file of the site, 719 lines)
- Classes it looks up: none
- Classes it switches: `show`, `visible`, `listing__content--default`, `is-listing-projects`
- Ids: none
- Events and timing: `scrollSmooth`, `(timers)`
- Libraries: none
- Elements in: nothing on the page (a helper, or code for other pages): check before rebuilding it
- Measured on the live site (`.livery-build/recordings/`): nothing on its classes

## 9. assets/ProjectPage.Cv0OM6xq.js

- Code: `.livery-build/handoff/original/assets/ProjectPage.Cv0OM6xq.js` (a file of the site, 830 lines)
- Classes it looks up: none
- Classes it switches: `textBlock--smallSpace`, `textBlock--last`, `textBlock--first`, `textBlock__text--1`, `textBlock--wider`, `--padding-top`, `visible`, `is-last`, `is-project-page`
- Ids: none
- Events and timing: `scrollSmooth`, `(timers)`
- Libraries: none
- Elements in: `app/(home)/page.tsx`
- Measured on the live site (`.livery-build/recordings/`): nothing on its classes

## 10. assets/default.CxpTjDRZ.js

- Code: `.livery-build/handoff/original/assets/default.CxpTjDRZ.js` (a file of the site, 1313 lines)
- Draws with: three.js, canvas 2D (see "3D and canvas" in SKILL.md)
- Classes it looks up: none
- Classes it switches: `logo__wrapper--black`, `logo__wrapper--white`, `navButton--white`, `navButton--noLogo`, `logo__anim--in`, `logo__anim--out`, `logo__anim--click`, `is-home`, `sound--muted`, `sound--dark-bg`, `--`
- Ids: none
- Events and timing: `keyup`, `mousemove`, `mouseup`, `click`, `(timers)`
- Libraries: jQuery, three.js
- Elements in: `app/(home)/page.tsx`
- Measured on the live site (`.livery-build/recordings/`): nothing on its classes

## 11. assets/AllProjectsButton.BJXpRcDM.js

- Code: `.livery-build/handoff/original/assets/AllProjectsButton.BJXpRcDM.js` (a file of the site, 1466 lines)
- Draws with: canvas 2D (see "3D and canvas" in SKILL.md)
- Classes it looks up: none
- Classes it switches: `footer__newsletterInput--hide`, `footer__newsletterInput--hover`, `footer__newsletterValidation--disabled`, `footer__newsletterLine--opaque`, `projectsBttn--white`
- Ids: none
- Events and timing: `resize`, `scrollSmooth`, `(animation frames)`, `(timers)`
- Libraries: jQuery
- Elements in: nothing on the page (a helper, or code for other pages): check before rebuilding it
- Measured on the live site (`.livery-build/recordings/`): nothing on its classes

## 12. assets/vue3-lottie.es.B1QeRuZw.js

- Code: `.livery-build/handoff/original/assets/vue3-lottie.es.B1QeRuZw.js` (a file of the site, 11774 lines)
- Draws with: canvas 2D (see "3D and canvas" in SKILL.md)
- Classes it looks up: none
- Classes it switches: `visible`, `aria-hidden`, `hidden`, `--lottie-animation-container-width`, `--lottie-animation-container-height`, `--lottie-animation-container-background-color`, `--lottie-animation-margin`, `--lottie-animation-scale`
- Ids: none
- Events and timing: `load`, `error`, `destroy`, `_active`, `_idle`, `(animation frames)`, `(timers)`
- Libraries: none
- Elements in: `app/(home)/page.tsx`
- Measured on the live site (`.livery-build/recordings/`): nothing on its classes

## 13. assets/entry.DyxL_KXi.js

- Code: `.livery-build/handoff/original/assets/entry.DyxL_KXi.js` (a file of the site, 18557 lines)
- Draws with: three.js, WebGL2, WebGL, canvas 2D (see "3D and canvas" in SKILL.md)
- Shaders: `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-1.vert.glsl`; `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-2.frag.glsl`; `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-3.frag.glsl` (uniforms tEquirect); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-4.vert.glsl` (uniforms uvTransform); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-5.frag.glsl` (uniforms t2D, backgroundIntensity); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-6.frag.glsl` (uniforms tCube, tFlip, opacity); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-7.frag.glsl` (uniforms envMap, samples, weights, latitudinal, dTheta, mipInt, poleAxis); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-8.frag.glsl` (uniforms envMap); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-9.frag.glsl` (uniforms flipEnvMap, envMap); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-10.vert.glsl`; `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-11.vert.glsl`; `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-12.frag.glsl` (uniforms shadow_pass, resolution, radius); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-13.vert.glsl`; `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-14.frag.glsl`; `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-15.vert.glsl` (uniforms projectionMatrix, modelViewMatrix, modelMatrix, cameraPosition); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-16.frag.glsl` (uniforms tMatCap, tFluid, uTime, uViewProjectionMatrix, uModelViewProjectionMatrix, modelViewMatrix, modelMatrix, normalMatrix, cameraPosition, uNoiseParams, uLight, uDt); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-17.vert.glsl`; `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-18.frag.glsl` (uniforms tMap, tDepth); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-19.vert.glsl` (uniforms texelSize); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-20.frag.glsl` (uniforms uTexture, value); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-21.frag.glsl` (uniforms uTarget, aspectRatio, color, point, radius); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-22.frag.glsl` (uniforms uVelocity, uSource, texelSize, dt, dissipation); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-23.frag.glsl` (uniforms uVelocity); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-24.frag.glsl` (uniforms uVelocity); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-25.frag.glsl` (uniforms uVelocity, uCurl, curl, dt); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-26.frag.glsl` (uniforms uPressure, uDivergence); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-27.frag.glsl` (uniforms uPressure, uVelocity); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-28.vert.glsl`; `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-29.frag.glsl` (uniforms uTime, uResolution, uBaseColor, tPrevViewBg, tPrevViewUi, uPrevViewAlpha, tView1Bg, tView1Ui, uView1Alpha, tView2Bg, tView2Ui, uView2Alpha); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-30.frag.glsl` (uniforms uLoadProgress, uFadeProgress, uTime, uResolution, uPosition, uColor, uWidth, uDpr); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-31.vert.glsl` (uniforms uMeshSize); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-32.vert.glsl` (uniforms uBgColor, uIsTexture, uTexture, uTextureAspect, uPlaneAspect, uPlaneSize, uZoomOffset, uMaskParallax, uHover, tMaskNoise, uRandom, uTime); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-33.frag.glsl` (uniforms uBgColor, uIsTexture, uTexture, uTextureAspect, uPreviewTexture, uTextureNeedFlipY, uPlaneAspect, uPlaneSize, uZoomOffset, uMaskParallax, uMaskParallaxFactor, uMaskProgress); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-34.vert.glsl` (uniforms uBgColor, uIsTexture, uTexture, uTextureAspect, uPlaneAspect, uZoomOffset, uMaskParallax, uHover, tMaskNoise, uRandom, uTime, uResolution); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-35.frag.glsl` (uniforms uBgColor, uIsTexture, uTexture, uTextureAspect, uPlaneAspect, uGlobalScale, uZoomOffset, uMaskParallax, uHover, tMaskNoise, uRandom, uTime); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-36.vert.glsl` (uniforms uStretchFactor, uDragScaleProgress, uDeformationProgress, uDeformationAmount); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-37.frag.glsl` (uniforms uBgColor, uIsTexture, uTexture, uTextureAspect, uPlaneAspect, uZoomOffset, uMaskParallax, uMaskParallaxFactor, uMaskProgress, uTime, uResolution, tFlow); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-38.vert.glsl`; `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-39.frag.glsl` (uniforms uAtlas, uColorAlpha, uAlpha, uColor); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-40.vert.glsl`; `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-41.frag.glsl` (uniforms uAlpha); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-42.vert.glsl`; `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-43.frag.glsl` (uniforms uAlpha); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-44.frag.glsl` (uniforms uProgress, uFastDetection); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-45.vert.glsl` (uniforms uProgress); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-46.frag.glsl` (uniforms uProgress, uRevealProgress, tFont, uColor); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-47.vert.glsl` (uniforms uProgress); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-48.frag.glsl` (uniforms uTime, uOpacity, uResolution, tParticle, tPosition, tVelocity, tFlow); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-49.vert.glsl` (uniforms modelMatrix, viewMatrix, modelViewMatrix, projectionMatrix, uTime, uDPR, tPosition, tVelocity, tFlow); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-50.frag.glsl` (uniforms tMap, uFalloff, uAlpha, uDissipation, uDeltaMult, uOffset, uAspect, uMouse, uVelocity, uMouse2, uVelocity2, tNoise); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-51.vert.glsl`; `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-52.frag.glsl` (uniforms uTime, uResolution, tMaskNoise, tFlow, tBake1, tBake2, tPlaster, uScreenScroll, uTextureStrength, uGradientStrength, uOpacity, uSwitchColorTransition); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-53.vert.glsl` (uniforms tFlow, tMaskNoise, uTime, uAspect, uScreenScroll, uScrollSpeed, uFastScroll, uOpacity); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-54.frag.glsl` (uniforms uGradientStrength, tPlaster, uTextureStrength); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-55.vert.glsl`; `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-56.frag.glsl` (uniforms uDisabledColorTransition, uDisabledColor, uAtlas, uNoise, uThicknessProgress, uFadeProgress, uMaskProgress, uOpacity); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-57.vert.glsl` (uniforms uRatio, uScale); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-58.frag.glsl` (uniforms uAlpha, uResolution, uTexture); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-59.vert.glsl`; `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-60.vert.glsl`; `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-61.frag.glsl` (uniforms opacity, tDiffuse); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-62.vert.glsl`; `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-63.frag.glsl` (uniforms tDiffuse, defaultColor, defaultOpacity, luminosityThreshold, smoothWidth); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-64.vert.glsl`; `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-65.frag.glsl` (uniforms tDiffuse, defaultColor, defaultOpacity, colorFilter, colorThreshold, smoothWidth); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-66.frag.glsl` (uniforms colorTexture, texSize, direction); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-67.vert.glsl`; `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-68.frag.glsl` (uniforms blurTexture1, blurTexture2, blurTexture3, blurTexture4, blurTexture5, bloomStrength, bloomRadius, bloomFactors, bloomTintColors); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-69.vert.glsl`; `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-70.frag.glsl`; `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-71.vert.glsl` (uniforms modelViewMatrix, projectionMatrix); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-72.frag.glsl` (uniforms uTexture); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-73.vert.glsl`; `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-74.frag.glsl` (uniforms opacity, rgbSplitStrength, tDiffuse); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-75.frag.glsl` (uniforms uFade, uColor); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-76.vert.glsl`; `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-77.frag.glsl` (uniforms uDisabledColorTransition, uDisabledColor, uRatio, uAtlas, uNoise, uEffectProgress, uOpacity, uGlobalOpacity, uHighlightRange, uHighlightOnly); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-78.vert.glsl` (uniforms uRatio, uScale); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-79.frag.glsl` (uniforms uMap, uNoise, uNormalMap, uLightMap, uAlphaMap, uIlluminationRange, uCursorPoint, uCursorIntensity, uBakedLightIntensity, uXBounds, tFluidFlowmap, uTime); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-80.vert.glsl` (uniforms uWindMatrix); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-81.vert.glsl` (uniforms uWindMatrix, bindMatrix, bindMatrixInverse, sampler2D); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-82.frag.glsl` (uniforms uTexture); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-83.vert.glsl`; `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-84.frag.glsl`; `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-85.vert.glsl` (uniforms uTime, uDpr, uOpacity); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-86.frag.glsl` (uniforms uNumberIntensity, uCursorIntensity, uCursorPoint, uTexture); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-87.vert.glsl` (uniforms uOscillationAmplitude, uOscillationTime, uNibblingOscillation); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-88.frag.glsl` (uniforms uMap, uAlphaMap); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-89.vert.glsl` (uniforms uMouseWindMatrix); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-90.vert.glsl` (uniforms uTime, uWindSpeed, uWindStrength, uWindDirection, uWindAmplitudeSharpness, uWindMatrix, uMouseWindMatrix, uBranchMovement); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-91.frag.glsl` (uniforms uTexture, uDepthTexture, uResolution, uCameraNear, uCameraFar); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-92.vert.glsl` (uniforms uTime, uTimeOffset, uRange); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-93.frag.glsl` (uniforms uIntensity, uAtlas); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-94.vert.glsl`; `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-95.frag.glsl` (uniforms uTexture, uOpacity, uTime, uNoise); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-96.vert.glsl`; `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-97.frag.glsl` (uniforms uOpacity); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-98.vert.glsl`; `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-99.vert.glsl` (uniforms textureMatrix); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-100.frag.glsl` (uniforms color, tDiffuse); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-101.frag.glsl` (uniforms uTexture); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-102.vert.glsl`; `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-103.frag.glsl` (uniforms uFbo, uDelta); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-104.vert.glsl`; `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-105.frag.glsl` (uniforms velocity, accumulation); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-106.vert.glsl` (uniforms attenuation); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-107.frag.glsl`; `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-108.vert.glsl` (uniforms active); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-109.frag.glsl` (uniforms velocity, noise, randomDirection, firstNoiseScale, secondNoiseScale, velocityThreshold, gapVelocityBoost, gapAmount, intensityDim); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-110.vert.glsl` (uniforms fboSize, deceleration, dt); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-111.frag.glsl` (uniforms velocity); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-112.vert.glsl` (uniforms dt, px); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-113.frag.glsl` (uniforms force, center, lastCenter, scale, lastScale, intensity, circular, src); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-114.vert.glsl` (uniforms fboSize); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-115.frag.glsl` (uniforms pressure, divergence); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-116.vert.glsl` (uniforms px); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-117.frag.glsl` (uniforms pressure, velocity); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-118.vert.glsl` (uniforms dt, px); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-119.frag.glsl` (uniforms uRatio, uTime, uShockwaveProgress, uPaintingRatio, uResolution, uMouse, uColor, uRandomColor, uRandomColor2, uRandomColor3, uRandomColor4, tPainting); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-120.vert.glsl`; `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-121.frag.glsl` (uniforms uNumberIntensity, uFogColor, uCursorIntensity, uCursorPoint, tBaseColor, tMatcap); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-122.vert.glsl` (uniforms uOscillationAmplitude, uOscillationTime, uNibblingOscillation); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-123.frag.glsl` (uniforms uTexture, uTextureAlpha, uZoomProgress, uResolution); `.livery-build/handoff/shaders/assets-entry-DyxL_KXi-124.vert.glsl` (uniforms uTime, uDeformationProgress, uDragScaleProgress, uDeformationAmount)
- 3D files it loads: `/webgl/home/reliefs_high_compressed.glb`, `/webgl/home/reliefs_low_compressed.glb`, `/webgl/about/rocks_normal.ktx2`, `/webgl/about/model/bg_low_draco.glb`, `/webgl/about/model/bg_ultralow_draco.glb`, `/webgl/about-detail/global_compressed.glb`, `/webgl/about-detail/scene_1_compressed.glb`, `/webgl/about-detail/scene_2_compressed.glb`, `/webgl/about-detail/scene_3_compressed.glb`, `/webgl/about-detail/scene_4_compressed.glb`, `/webgl/about-detail/scene_5_compressed.glb`, `/webgl/about-detail/scene_6_compressed.glb`, `/webgl/projects/fish.glb`, `/webgl/footer/footer_compressed.glb`
- Classes it looks up: `title`, `type`, `introLoader`, `main`, `introLoader__progressBar`, `mediaBlock__image`, `projectBlock`, `textBlock`, `footer`, `footer__webgl`
- Classes it switches: `_`, `touch`, `no-touch`, `config`, `b`, `t`, `l`, `nol`, `v`, `not`, `i`, `m`, `c`, `r`, `sel`, `s`, `k`, `g`, `gb`, `gh`, `tt`, `drg`, `w`, `h`, `p`
- Ids: none
- Events and timing: `load`, `error`, `popstate`, `beforeunload`, `change`, `(animation frames)`, `(timers)`
- Libraries: GSAP, ScrollTrigger, jQuery
- Elements in: `app/(home)/page.tsx`, `components/home/ArtisansDIdEsSection.tsx`, `components/home/Aten7Section.tsx`, `components/home/CartierEndOfYear23Section.tsx`, `components/home/CartierInTimeSection.tsx`, `components/home/CartierWatchesAndWonders24Section.tsx`, `components/home/ChartogneTailletSection.tsx`, `components/home/DavidWhyteExperienceSection.tsx`, `components/home/DiorivieraSection.tsx`, `components/home/GirardPerregauxCasquetteSection.tsx`, `components/home/GleecSection.tsx`, `components/home/HatomSection.tsx`
- Measured on the live site (`.livery-build/recordings/`): nothing on its classes

## 14. assets/component-stub.FmFgRqLi.js

- Code: `.livery-build/handoff/original/assets/component-stub.FmFgRqLi.js` (a file of the site, 2 lines)
- Classes it looks up: none
- Classes it switches: none
- Ids: none
- Events and timing: none
- Libraries: none
- Elements in: nothing on the page (a helper, or code for other pages): check before rebuilding it
- Measured on the live site (`.livery-build/recordings/`): nothing on its classes

## 15. assets/proto.DuMH9e-J.js

- Code: `.livery-build/handoff/original/assets/proto.DuMH9e-J.js` (a file of the site, 2 lines)
- Classes it looks up: none
- Classes it switches: none
- Ids: none
- Events and timing: none
- Libraries: none
- Elements in: nothing on the page (a helper, or code for other pages): check before rebuilding it
- Measured on the live site (`.livery-build/recordings/`): nothing on its classes

## 16. assets/useTimeRaf.CEtG5dZ4.js

- Code: `.livery-build/handoff/original/assets/useTimeRaf.CEtG5dZ4.js` (a file of the site, 2 lines)
- Classes it looks up: none
- Classes it switches: none
- Ids: none
- Events and timing: none
- Libraries: none
- Elements in: nothing on the page (a helper, or code for other pages): check before rebuilding it
- Measured on the live site (`.livery-build/recordings/`): nothing on its classes

## 17. assets/index.D4TZz6rT.js

- Code: `.livery-build/handoff/original/assets/index.D4TZz6rT.js` (a file of the site, 37 lines)
- Classes it looks up: none
- Classes it switches: none
- Ids: none
- Events and timing: none
- Libraries: none
- Elements in: nothing on the page (a helper, or code for other pages): check before rebuilding it
- Measured on the live site (`.livery-build/recordings/`): nothing on its classes

## 18. assets/index.C0GRCNhC.js

- Code: `.livery-build/handoff/original/assets/index.C0GRCNhC.js` (a file of the site, 40 lines)
- Classes it looks up: none
- Classes it switches: none
- Ids: none
- Events and timing: none
- Libraries: none
- Elements in: nothing on the page (a helper, or code for other pages): check before rebuilding it
- Measured on the live site (`.livery-build/recordings/`): nothing on its classes

## 19. assets/index.D7bwnB0L.js

- Code: `.livery-build/handoff/original/assets/index.D7bwnB0L.js` (a file of the site, 45 lines)
- Classes it looks up: none
- Classes it switches: none
- Ids: none
- Events and timing: none
- Libraries: none
- Elements in: nothing on the page (a helper, or code for other pages): check before rebuilding it
- Measured on the live site (`.livery-build/recordings/`): nothing on its classes

## 20. assets/sortGeometryVertices-CjfG_b7R.js

- Code: `.livery-build/handoff/original/assets/sortGeometryVertices-CjfG_b7R.js` (a file of the site, 60 lines)
- Classes it looks up: none
- Classes it switches: none
- Ids: none
- Events and timing: `message`
- Libraries: none
- Elements in: nothing on the page (a helper, or code for other pages): check before rebuilding it
- Measured on the live site (`.livery-build/recordings/`): nothing on its classes

## 21. assets/preview.qrRKLGJD.js

- Code: `.livery-build/handoff/original/assets/preview.qrRKLGJD.js` (a file of the site, 75 lines)
- Classes it looks up: none
- Classes it switches: none
- Ids: none
- Events and timing: none
- Libraries: none
- Elements in: nothing on the page (a helper, or code for other pages): check before rebuilding it
- Measured on the live site (`.livery-build/recordings/`): nothing on its classes

## 22. assets/BlocksPage.Bs5C7G0C.js

- Code: `.livery-build/handoff/original/assets/BlocksPage.Bs5C7G0C.js` (a file of the site, 128 lines)
- Classes it looks up: none
- Classes it switches: none
- Ids: none
- Events and timing: none
- Libraries: jQuery
- Elements in: nothing on the page (a helper, or code for other pages): check before rebuilding it
- Measured on the live site (`.livery-build/recordings/`): nothing on its classes

## 23. assets/asyncData.B6IxwMmT.js

- Code: `.livery-build/handoff/original/assets/asyncData.B6IxwMmT.js` (a file of the site, 140 lines)
- Classes it looks up: none
- Classes it switches: none
- Ids: none
- Events and timing: none
- Libraries: none
- Elements in: nothing on the page (a helper, or code for other pages): check before rebuilding it
- Measured on the live site (`.livery-build/recordings/`): nothing on its classes

## 24. webgl/libs/basis/basis_transcoder.js

- Code: `.livery-build/handoff/original/webgl/libs/basis/basis_transcoder.js` (a file of the site, 2495 lines)
- Classes it looks up: none
- Classes it switches: none
- Ids: none
- Events and timing: `uncaughtException`, `unhandledRejection`, `(timers)`
- Libraries: none
- Elements in: nothing on the page (a helper, or code for other pages): check before rebuilding it
- Measured on the live site (`.livery-build/recordings/`): nothing on its classes

## 25. webgl/libs/draco/draco_wasm_wrapper.js

- Code: `.livery-build/handoff/original/webgl/libs/draco/draco_wasm_wrapper.js` (a file of the site, 2506 lines)
- Classes it looks up: none
- Classes it switches: none
- Ids: none
- Events and timing: `(timers)`
- Libraries: none
- Elements in: nothing on the page (a helper, or code for other pages): check before rebuilding it
- Measured on the live site (`.livery-build/recordings/`): nothing on its classes
