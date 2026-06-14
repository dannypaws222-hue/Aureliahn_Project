# Zachary S — resume site

An immersive single-page resume for Zachary S (live production & lighting technician /
aspiring semiconductor engineer). Liquid-glass UI, stage-lighting atmosphere, "See more"
expanders with a focus-blur spotlight, fully responsive, accessible, and print-friendly.

Static site — no build step, no dependencies.

## View locally

- **Easiest:** double-click `index.html`.
- **Recommended** (so relative asset paths behave exactly like production):
  ```bash
  python -m http.server 8000
  ```
  then open <http://localhost:8000>.

## Files

```
index.html        page structure + copy
css/styles.css    design tokens, glass, animations, responsive, print
js/main.js        cursor light, expanders + focus-blur, reveal, email, print
assets/           profile.jpg, banner.jpg
goals.md          project goals
implementation.md build spec
.nojekyll         tells GitHub Pages to serve folders as-is
```

## Deploy to GitHub Pages

1. Create a **public** repo and commit all files (keep the folder structure).
2. Push to `main`.
3. Repo → **Settings → Pages** → Source: **Deploy from a branch** → `main` / `/ (root)` → **Save**.
4. Wait for the published URL (e.g. `https://<user>.github.io/<repo>/`).
5. `.nojekyll` ensures `assets/`, `css/`, `js/` are served untouched.

## Editing

- **Copy / text:** edit `index.html`.
- **Email / LinkedIn:** email is assembled in `js/main.js` (`wireEmail`, anti-scrape);
  LinkedIn URL lives in the two `href`s in `index.html`. A visible plain-text contact
  line for print sits in the hero (`.print-only`).
- **Colors / theme:** edit the `:root` tokens at the top of `css/styles.css`.

## Print / PDF

Click **Download / Print** (or `Ctrl/Cmd+P`). The print stylesheet drops the dark theme
and all effects, expands every "See more" detail, and lays the content out as a clean
one-page resume — choose **Save as PDF** to export.
