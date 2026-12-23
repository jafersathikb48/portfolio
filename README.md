# Jafer Sathik B · Portfolio

**Live site: https://jafersathikb48.github.io/portfolio/**

My portfolio site: experience, a few projects, open-source contributions and a one-page résumé.

The page follows how I work: **Understand** (background, education, leadership), **Build** (four featured projects with their headline numbers, plus a shorter list and my toolbox) and **Ship** (the two apps that ran in production and my upstream pull requests).

It's a static site with no build step, no third-party requests and no trackers. `index.html` is the page, `resume.html` is the résumé and `resume.pdf` is printed from it. `assets/site.css` holds the styles and `assets/site.js` handles the scroll reveals, counters, tilt and the particle field. Headings use [Unbounded](https://github.com/googlefonts/unbounded), self-hosted in `assets/fonts/` under the SIL Open Font License (`OFL.txt`). Project screenshots live in `assets/work/` as WebP at 640 and 1200 px.

The background is a field of a few thousand points drawn with plain WebGL, no library. As you scroll it morphs between four shapes, one per section: a spiral galaxy, a sphere, a cube lattice and a ring, and it turns with the pointer. A static gradient shows first; the WebGL version starts on the first interaction (or after a few seconds) and stays still if you prefer reduced motion.

## Run locally

    python -m http.server 8000

Then visit http://localhost:8000.

## Update the résumé PDF

Edit `resume.html`, then print it to PDF with Chrome:

    chrome --headless=new --no-pdf-header-footer --print-to-pdf=resume.pdf resume.html

## Deployment

GitHub Pages serves the `main` branch from the repository root.

## Contact

[Email](mailto:jafersathikb48@gmail.com) · [LinkedIn](https://www.linkedin.com/in/jafersathikb48) · [GitHub](https://github.com/jafersathikb48)
