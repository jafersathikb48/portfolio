# Jafer Sathik B · Portfolio

**Live site: https://jafersathikb48.github.io/portfolio/**

My portfolio: experience, selected projects, open-source work, skills and how to reach me.

It's a static site with no build step, no frameworks, no third-party requests and no trackers.

- `index.html` is the whole page.
- `assets/site.css` holds the styles. Layouts for phones, tablets and laptops are written separately.
- `assets/site.js` runs the scroll-linked parts: the section nav and progress bar, the hero stages, the experience timeline, metric bars, counters and a few small interactions.
- `assets/hero.js` draws the hero scene with plain WebGL, no library.

## The hero scene

A few thousand points move between five forms that follow how I work. **Understand** is a sphere being scanned, with orbit rings. **Design** is a blueprint of connected boxes on a grid. **Build** is a stack of three layers. **Test** is a shield with a check mark. **Deploy** is a paper plane with a trail. The scene moves through them on a loop, tapping a stage name jumps to it and scrolls to a project that shows that step, and the points react to the cursor (or a tap on phones).

The first paint is a pre-rendered image of the same scene (`assets/hero-poster*.webp`), so the page looks complete straight away. The live scene takes over on the first scroll, pointer move or tap, or a few seconds after load. It uses fewer points and a lower pixel ratio on phones, pauses when it's off screen or the tab is hidden, and is replaced by a still image if you prefer reduced motion.

## Fonts and images

Headings use [Sora](https://github.com/sora-xor/sora-font) and body text uses [Plus Jakarta Sans](https://github.com/tokotype/PlusJakartaSans), both self-hosted in `assets/fonts/` under the SIL Open Font License. Project screenshots are in `assets/work/` as WebP at 640 and 1200 px.

## Run locally

    python -m http.server 8000

Then visit http://localhost:8000.

## Deployment

GitHub Pages serves the `main` branch from the repository root.

## Contact

[Email](mailto:jafersathikb48@gmail.com) · [LinkedIn](https://www.linkedin.com/in/jafersathikb48) · [GitHub](https://github.com/jafersathikb48)
