# Kazi Israrul Karim — Portfolio

**Live website:** https://israr-karim.github.io/

This portfolio covers research on uncertainty in AI, an undergraduate thesis and engineering work.

## Stack

Static HTML, responsive CSS and JavaScript. The site includes local fonts, SVG and canvas graphics, and a 3D keyboard built with Three.js. GitHub Pages serves the files directly.

## Files

- `index.html` — home page.
- `grading-study.html` — write-up of the AI grading study.
- `office-vision.html` — method, results and limits of the vision project.
- `bangla-study.html` — early findings from the Bangla double-meanings study.
- `hirebetter.html` and `evidence.js` — the HireBetter side project and its scoring example.
- `experience.html` — professional experience.
- `education.html` — degree, tutoring and how it led to AI.
- `assets/kazi-israrul-karim-cv.pdf` — general CV.
- `sign-language.html` — thesis experiments and frame selection.
- `portfolio.css` — shared layout, responsive styles, and accessibility preferences.
- `evidence/` — sample images, study data, and the stock chart snapshot.
- `fonts/` — local web fonts and their licences.
- `studio.js` and `tour.js` — the keyboard and Pixie’s tour.
- `field.js`, `history.js`, `scatter.js` and `market.js` — page interactions and charts.
- `favicon.svg` — site icon.
- `.nojekyll` — publishes the static files directly through GitHub Pages.

## Preview locally

From this folder, run:

```sh
python3 -m http.server 8000
```

Open http://localhost:8000. Stop the server with Ctrl+C. You can also open `index.html` directly in a browser.

## Edit and publish

Edit the relevant HTML file for content and `portfolio.css` for layout. Push changes to `main` to update GitHub Pages. The publishing source is `main` with the repository root (`/`) as the source folder.

If the domain changes, update the CV links, canonical URLs and Open Graph tags on each page.

## Content and credits

The professional experience page describes the work at a high level. Company code stays private. The charts are drawn from saved result files. The thesis section links to its university record and accompanying experiment repository.

The contact section links to GitHub, the LinkedIn profile at `https://www.linkedin.com/in/israrkarim/`, and `mailto:israrkarim08@gmail.com`.
