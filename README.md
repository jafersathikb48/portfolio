# Jafer Sathik B · Portfolio

**Live site: https://jafersathikb48.github.io/portfolio/**

My portfolio site: experience, a few projects, open-source contributions and a one-page résumé.

It's a static site with no build step, no third-party requests and no trackers. `index.html` is the page, `resume.html` is the résumé and `resume.pdf` is printed from it. `assets/site.css` holds the styles (light and dark themes) and `assets/site.js` handles the theme toggle and the WebGL shape in the hero. Project screenshots live in `assets/work/` as WebP at 640 and 1200 px.

The hero shape is plain WebGL, no library. A static SVG shows first; the 3D version starts on the first interaction, pauses when it's off screen, and stays still if you prefer reduced motion.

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
