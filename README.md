# Jafer Sathik B · Portfolio

**Live site: https://jafersathikb48.github.io/portfolio/**

My portfolio: what I'm working on, the systems I've shipped, projects, open-source contributions and how to reach me.

It's a static site with no build step, no third-party requests and no trackers. `index.html` is the page, `assets/site.css` holds the styles and `assets/site.js` handles the mobile menu, section highlighting, scroll reveals, counters and the 3D knot in the hero. Text uses [Plus Jakarta Sans](https://github.com/tokotype/PlusJakartaSans), self-hosted in `assets/fonts/` under the SIL Open Font License (`OFL.txt`). Project screenshots live in `assets/work/` as WebP at 640 and 1200 px.

The knot is a (2,3) torus knot drawn with plain WebGL, no library, with colour that shifts between violet, pink and sky blue as the surface turns. A soft CSS glow is always there behind it; the WebGL part starts on the first interaction (or after a few seconds), pauses when it's off screen, and never runs if you prefer reduced motion.

## Run locally

    python -m http.server 8000

Then visit http://localhost:8000.

## Deployment

GitHub Pages serves the `main` branch from the repository root.

## Contact

[Email](mailto:jafersathikb48@gmail.com) · [LinkedIn](https://www.linkedin.com/in/jafersathikb48) · [GitHub](https://github.com/jafersathikb48)
