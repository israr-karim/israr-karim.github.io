# Kazi Israrul Karim — Portfolio

**Live website:** https://israr-karim.github.io/

A research portfolio: whether AI systems can tell when they might be wrong, with an undergraduate thesis and engineering work.

## Stack

Semantic HTML, responsive CSS, and inline SVG illustrations. There are no runtime packages, external font services, JavaScript frameworks, or build steps.

## Files

- `index.html` — home page.
- `grading-study.html` — write-up of the AI grading study.
- `office-vision.html` — method, results and limits of the vision project.
- `bangla-study.html` — early findings from the Bangla double-meanings study.
- `experience.html` — professional experience.
- `assets/kazi-israrul-karim-cv.pdf` — general CV.
- `styles.css` — layout, responsive styles, and accessibility preferences.
- `favicon.svg` — site icon.
- `.nojekyll` — publishes the static files directly through GitHub Pages.

## Preview locally

From this folder, run:

```sh
python3 -m http.server 8000
```

Open http://localhost:8000. Stop the server with Ctrl+C. You can also open `index.html` directly in a browser.

## Edit and publish

Edit `index.html` for content and `styles.css` for layout. Push changes to `main` to update GitHub Pages. The publishing source is `main` with the repository root (`/`) as the source folder.

All asset paths are relative. If the domain changes, update the canonical and Open Graph URL tags in `index.html`.

## Content and credits

Professional work is described at a high level; company source code and private project implementations are not included. HireBetter credits collaborator MD. Sakib Khan. The charts are drawn from saved result files. The thesis section links to its university record and accompanying experiment repository.

The contact section links to GitHub, the LinkedIn profile at `https://www.linkedin.com/in/israrkarim/`, and `mailto:israrkarim08@gmail.com`.
