# How immersive-g.com is built

A short tour of https://immersive-g.com/, a site made with Nuxt and Vue, as this folder has it: how the layout is put together, the type and colour, what moves and what makes it move. Every link opens the file it's about, so you can read along.

## At a glance

- **Made with** Nuxt and Vue, with jQuery, three.js, GSAP and ScrollTrigger in its scripts.
- **23 sections**, top to bottom, each a component in [`components/`](<components/>).
- **The layout changes at** 432px, 1024px, 1440px and 1915px.
- **Set in** HelveticaNeueRegular, PSTimes and HelveticaNeueLight (12 font files in [`public/`](<public/>)).
- **25 scripts of its own** drive what moves; [`inventory.md`](<.claude/skills/rewrite-site-js/inventory.md>) lists them.
- **3D:** three.js, WebGL2 and WebGL, 3 scenes captured, 124 shaders.
- **It loads 333 files** (179.5 MB), 384 of which failed during the scan.

## The page, top to bottom

The page file is [`app/(home)/page.tsx`](<app/(home)/page.tsx>). It renders these sections in order:

1. **IntroloaderLogoSection** ([`components/home/IntroloaderLogoSection.tsx`](<components/home/IntroloaderLogoSection.tsx>)).
2. **IntroloaderProgresswrapper** ([`components/ui/IntroloaderProgresswrapper.tsx`](<components/ui/IntroloaderProgresswrapper.tsx>)).
3. **HeroSection** ([`components/home/HeroSection.tsx`](<components/home/HeroSection.tsx>)): opens with “Transcend anything seen”.
4. **LouisVuittonVIASection** ([`components/home/LouisVuittonVIASection.tsx`](<components/home/LouisVuittonVIASection.tsx>)). Moved by `AboutPage.DgUWXiAT.js`.
5. **DavidWhyteExperienceSection** ([`components/home/DavidWhyteExperienceSection.tsx`](<components/home/DavidWhyteExperienceSection.tsx>)). Moved by `entry.DyxL_KXi.js`.
6. **CartierEndOfYear23Section** ([`components/home/CartierEndOfYear23Section.tsx`](<components/home/CartierEndOfYear23Section.tsx>)). Moved by `entry.DyxL_KXi.js`.
7. **ChartogneTailletSection** ([`components/home/ChartogneTailletSection.tsx`](<components/home/ChartogneTailletSection.tsx>)). Moved by `entry.DyxL_KXi.js`.
8. **CartierInTimeSection** ([`components/home/CartierInTimeSection.tsx`](<components/home/CartierInTimeSection.tsx>)). Moved by `entry.DyxL_KXi.js`.
9. **Aten7Section** ([`components/home/Aten7Section.tsx`](<components/home/Aten7Section.tsx>)). Moved by `entry.DyxL_KXi.js`.
10. **GleecSection** ([`components/home/GleecSection.tsx`](<components/home/GleecSection.tsx>)). Moved by `entry.DyxL_KXi.js`.
11. **DiorivieraSection** ([`components/home/DiorivieraSection.tsx`](<components/home/DiorivieraSection.tsx>)). Moved by `entry.DyxL_KXi.js`.
12. **LonginesSpiritZuluTimeSection** ([`components/home/LonginesSpiritZuluTimeSection.tsx`](<components/home/LonginesSpiritZuluTimeSection.tsx>)).
13. **MasarDestinationSection** ([`components/home/MasarDestinationSection.tsx`](<components/home/MasarDestinationSection.tsx>)).
14. **MidwamSection** ([`components/home/MidwamSection.tsx`](<components/home/MidwamSection.tsx>)).
15. **OmegaSpaceSustainabilitySection** ([`components/home/OmegaSpaceSustainabilitySection.tsx`](<components/home/OmegaSpaceSustainabilitySection.tsx>)).
16. **OranoSection** ([`components/home/OranoSection.tsx`](<components/home/OranoSection.tsx>)).
17. **PriorHoldingSection** ([`components/home/PriorHoldingSection.tsx`](<components/home/PriorHoldingSection.tsx>)).
18. **ArtisansDIdEsSection** ([`components/home/ArtisansDIdEsSection.tsx`](<components/home/ArtisansDIdEsSection.tsx>)). Moved by `entry.DyxL_KXi.js`.
19. **CartierWatchesAndWonders24Section** ([`components/home/CartierWatchesAndWonders24Section.tsx`](<components/home/CartierWatchesAndWonders24Section.tsx>)). Moved by `AboutPage.DgUWXiAT.js` and `entry.DyxL_KXi.js`.
20. **GirardPerregauxCasquetteSection** ([`components/home/GirardPerregauxCasquetteSection.tsx`](<components/home/GirardPerregauxCasquetteSection.tsx>)). Moved by `AboutPage.DgUWXiAT.js` and `entry.DyxL_KXi.js`.
21. **HatomSection** ([`components/home/HatomSection.tsx`](<components/home/HatomSection.tsx>)). Moved by `AboutPage.DgUWXiAT.js` and `entry.DyxL_KXi.js`.
22. **Footer** ([`components/layout/Footer.tsx`](<components/layout/Footer.tsx>)). Moved by `BasicButton.D91CLqAw.js`.
23. **IntroloaderLogoSection2** ([`components/home/IntroloaderLogoSection2.tsx`](<components/home/IntroloaderLogoSection2.tsx>)).

## The layout

The page is laid out mostly with flexbox: 31 flex containers and 4 grids. Content sits in a column up to 1440px wide.

The grids it uses most:

- `grid-template-columns: 1fr 1fr 1fr 1fr 1fr 1fr 1fr 1fr 1fr 1fr 1fr 1fr`
- `grid-template-columns: 50% 50%`

It changes shape at 432px, 1024px, 1440px and 1915px: in the components these are the `min-[…]:` and `max-[…]:` prefixes (or `sm:`, `md:`, `lg:`), in the CSS the `@media` rules. Resize the browser across them to watch it happen.

## Type and colour

The type is **HelveticaNeueRegular**, **PSTimes** and **HelveticaNeueLight**, declared in [`app/globals.css`](<app/globals.css>), with the font files themselves in [`public/`](<public/>).

The colours used most, in order: `#030303`, `#e8e8e8`, `#000`, `#ff0`, `#90ee90`, `#a6a6a6`.

## What moves, and what moves it

In CSS alone: 90 transitions (hover states, fades, the small things).

The rest is JavaScript. Here the site's own scripts still run, loaded by `components/engine/SiteEngine.tsx`.

- [`AboutPage.DgUWXiAT.js`](<.livery-build/handoff/original/assets/AboutPage.DgUWXiAT.js>) (450 lines, from a file of the site): watches elements scroll into view (IntersectionObserver); runs every frame (requestAnimationFrame); uses timers; switches `.isInViewport`, `.aboutSectionBttn__wrapper--legend` and `.aboutSectionBttn__wrapper--mobileNumber`; touches [`CartierWatchesAndWonders24Section.tsx`](<components/home/CartierWatchesAndWonders24Section.tsx>), [`GirardPerregauxCasquetteSection.tsx`](<components/home/GirardPerregauxCasquetteSection.tsx>) and [`HatomSection.tsx`](<components/home/HatomSection.tsx>).
- [`AllProjectsButton.BJXpRcDM.js`](<.livery-build/handoff/original/assets/AllProjectsButton.BJXpRcDM.js>) (1466 lines, from a file of the site): uses jQuery; listens for `resize` and `scrollSmooth`; runs every frame (requestAnimationFrame); uses timers; switches `.footer__newsletterInput--hide`, `.footer__newsletterInput--hover` and `.footer__newsletterValidation--disabled`.
- [`BasicButton.D91CLqAw.js`](<.livery-build/handoff/original/assets/BasicButton.D91CLqAw.js>) (413 lines, from a file of the site): watches elements scroll into view (IntersectionObserver); switches `.color--grey`; touches [`Footer.tsx`](<components/layout/Footer.tsx>).
- [`BlocksPage.Bs5C7G0C.js`](<.livery-build/handoff/original/assets/BlocksPage.Bs5C7G0C.js>) (128 lines, from a file of the site): uses jQuery.
- [`HeroBlock.DoznkBHg.js`](<.livery-build/handoff/original/assets/HeroBlock.DoznkBHg.js>) (689 lines, from a file of the site): switches `.textBlock__text--1` and `.textBlock__text--2`; touches [`page.tsx`](<app/(home)/page.tsx>).
- [`HomePage.ClaPmn7U.js`](<.livery-build/handoff/original/assets/HomePage.ClaPmn7U.js>) (368 lines, from a file of the site): listens for `mousemove` and `scrollSmooth`; switches `.dot__default--hide`, `.dot--active` and `.has-home-scroll-indication`.
- [`PrevNextButton.B66t4y4U.js`](<.livery-build/handoff/original/assets/PrevNextButton.B66t4y4U.js>) (225 lines, from a file of the site): switches `.--offset-width` and `.ctaButton--white`.
- [`ProjectBackstagePage.Bh_iOA_x.js`](<.livery-build/handoff/original/assets/ProjectBackstagePage.Bh_iOA_x.js>) (197 lines, from a file of the site): uses jQuery; listens for `backstage:end`; switches `.timeline--wrapper`, `.timeline--sections__wrapper` and `.timeline--progress__wrapper`.
- …and 17 more in [`inventory.md`](<.claude/skills/rewrite-site-js/inventory.md>).

What those scripts actually do on the live page (durations, easings, start and end values) was measured in Chrome: [`.livery-build/recordings/`](<.livery-build/recordings/>).

## How the menu opens

[`default.CxpTjDRZ.js`](<.livery-build/handoff/original/assets/default.CxpTjDRZ.js>) opens it on `keyup`, `mousemove` and `mouseup`: it adds or removes `.logo__wrapper--black`, `.logo__wrapper--white` and `.navButton--white` on the elements in [`app/(home)/page.tsx`](<app/(home)/page.tsx>), and the CSS does the rest.

## The 3D

The page draws with three.js, WebGL2 and WebGL. It writes 124 shaders of its own, each kept in [`.livery-build/handoff/shaders/`](<.livery-build/handoff/shaders/>). The live scenes were captured while running, in [`.livery-build/scenes/`](<.livery-build/scenes/>): scene1 (7 meshes), scene2 (1 mesh) and scene3 (3 meshes).

## Read next

- [`.livery-build/handoff/`](<.livery-build/handoff/>): the site's own scripts made readable, and its HTML as the server sends it.
- [`.livery-build/site/assets.json`](<.livery-build/site/assets.json>): every file the page loads, with its size.
- [`AGENTS.md`](<AGENTS.md>): how to finish the project with Claude Code (or any coding agent).
