# Jafer Sathik B · Portfolio

**Live site: https://jafersathikb48.github.io/portfolio/**

My portfolio: experience, selected projects, open-source contributions and a one-page résumé.

It is a static site with no build step and no third-party requests or trackers:

| Path | What it is |
|---|---|
| `index.html` | The portfolio page |
| `resume.html`, `resume.pdf` | The résumé, as a web page and as the PDF printed from it |
| `assets/site.css`, `assets/site.js` | Styles (light and dark themes) and a small script: theme toggle and the hero's WebGL shape |
| `assets/work/` | Project screenshots as WebP, in 640 and 1200 px widths |
| `og-image.png`, `favicon.svg`, `sitemap.xml` | Link preview image, icon and sitemap |

The hero shape is drawn with plain WebGL (no library). A static SVG shows first; the 3D starts on the first interaction, pauses when off screen, and stays still when the visitor prefers reduced motion.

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
