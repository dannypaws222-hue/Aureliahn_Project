# implementation.md — Build spec for Zachary S resume site (as built)

Claude's executable spec for this site. Resynced to match the current implementation.
Follow it to rebuild or extend. Do not invent facts beyond captured data; flag unknowns
as `TODO(zach)` placeholders.

Companion: `goals.md` (intent) and the original plan in
`C:\Users\danny\.claude\plans\based-on-the-details-ethereal-river.md`.
Source images: `Profile Pic Linked.jpeg`, `Banner Linked.jpeg` (copied to `assets/`).

---

## 0. Operating principles

1. **Truthful expansion only.** Expand terse LinkedIn lines into warm, specific copy; never assert facts not in the source. Unknowns → `<!-- TODO(zach): confirm -->`, never fabrication.
2. **No AI/marketing tells.** Banned: "passionate about", "leveraging", "fast-paced world", "dedicated professional", "proven track record", "delve", "tapestry", hollow superlatives, filler triads.
3. **Identity first.** Lead framing = *a student who does a lot of things.* Production-lighting + semiconductor are the **design inspiration**, not "the only two things he does."
4. **Restraint over spectacle.** Production + semiconductor audience reads precision as quality. Subtle, controlled effects.
5. **Bigger blocks, not clutter.** Consolidate into larger panels; small chips/tags live inside them.
6. **Progressive enhancement.** Readable with CSS only; JS adds polish. Zero build step; GitHub Pages-ready with relative paths.
7. **Accessibility + reduced-motion are requirements.**

---

## 1. Files (as built)

```
Linked in photos/
├─ index.html          structure, copy, modal, hidden print résumé
├─ css/styles.css      tokens, glass, hero, sections, skills filter, modal, press, print
├─ js/main.js          year, email, print, cursor specular, reveal, skill filter, modal
├─ assets/profile.jpg  (copy of "Profile Pic Linked.jpeg")
├─ assets/banner.jpg   (copy of "Banner Linked.jpeg" — concert/lighting hero)
├─ goals.md
├─ README.md
├─ implementation.md   (this file)
└─ .nojekyll
```

Asset copy (PowerShell):
```powershell
New-Item -ItemType Directory -Force "assets","css","js" | Out-Null
Copy-Item "Profile Pic Linked.jpeg" "assets/profile.jpg" -Force
Copy-Item "Banner Linked.jpeg"      "assets/banner.jpg"  -Force
```

---

## 2. Design tokens (`:root` in styles.css)

- Base graphite: `--bg-0:#0b0c0f` → `--bg-1:#111318` → `--bg-2:#171a21`.
- Ink: `--ink:#eef1f6`, `--ink-dim:#aab2c0`, `--ink-mute:#6e7787`.
- Key light (tungsten amber): `--amber:#ffb35c`, `--amber-deep:#f59e3d`, `--amber-glow:rgba(255,179,92,.35)`.
- Cool accent (wafer cyan/violet): `--cyan:#5ad7ff`, `--violet:#8a7bff`, `--cool-glow:rgba(122,160,255,.30)`.
- Glass: `--glass-fill rgba(255,255,255,.06)`, `--glass-stroke .14`, `--glass-stroke-soft .08`, `--glass-blur:18px`, `--radius:22px`.
- Shadows/rings: `--shadow`, `--ring-amber`, `--ring-cool`. Motion: `--ease:cubic-bezier(.22,.61,.36,1)`, `--dur:.45s`. Layout: `--maxw:1080px`, `--gutter:clamp(18px,4vw,40px)`.
- Fonts: system stack (`Inter`/`Inter Tight` if available) — no blocking external font fetch.

**Animatable props (liquid lag):**
```css
@property --mx{syntax:'<percentage>';inherits:false;initial-value:50%}
@property --my{syntax:'<percentage>';inherits:false;initial-value:50%}
```

---

## 3. Atmosphere / base

- Fixed `body::before` = layered radial glows (warm top-left, cool bottom-right) + vignette + graphite gradient. `body::after` = ~4% film grain (inline SVG noise).
- `.grid-motif` utility = faint DMX/wafer grid lines, masked to fade at edges (used on Experience).
- `.wrap` container (max 1080), `section` vertical rhythm, `.eyebrow` amber label, `.section-head`, `.lead`.

---

## 4. Liquid-glass component (`.glass`)

The core surface. Frosted translucent panel with a **neutral white specular highlight that
eases toward the cursor** — NOT a colored glow that fades from the pointer.

```css
.glass{
  position:relative;border-radius:var(--radius);
  background:var(--glass-fill);
  backdrop-filter:blur(var(--glass-blur)) saturate(140%);
  border:1px solid var(--glass-stroke-soft);box-shadow:var(--shadow);
  transition:transform var(--dur) var(--ease),box-shadow var(--dur) var(--ease),
             border-color var(--dur) var(--ease),opacity var(--dur) var(--ease),
             --mx .28s var(--ease),--my .28s var(--ease);   /* liquid lag */
  isolation:isolate;
}
.glass>*{position:relative;z-index:2}
.glass::before{ /* fixed top inset highlight (the lip of glass) */
  content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:1;
  background:linear-gradient(180deg,rgba(255,255,255,.16),transparent 42%);
  mix-blend-mode:screen;opacity:.6;
}
.glass::after{ /* liquid specular — neutral white, trails the cursor */
  content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:1;
  mix-blend-mode:screen;opacity:0;transition:opacity var(--dur) var(--ease);
  background:
    radial-gradient(90px 90px at var(--mx,50%) var(--my,50%),  rgba(255,255,255,.22), transparent 66%),
    radial-gradient(260px 230px at var(--mx,50%) var(--my,50%),rgba(255,255,255,.07), transparent 60%);
}
.glass.hoverable:hover{transform:translateY(-4px);border-color:var(--glass-stroke);box-shadow:var(--ring-amber)}
.glass.hoverable:hover::after{opacity:1}
.glass--cool.hoverable:hover{box-shadow:var(--ring-cool)}
```
- The cursor specular position comes from `--mx/--my` (set by JS, §7). The `@property` + `--mx/--my` transition makes the highlight **ease** to the pointer → liquid feel.
- `.glass--cool` = semiconductor cards: same neutral specular, cool outer ring on hover.
- `.glass--sheen` + inner `<span class="sheen">` = one-time diagonal sheen sweep on hover.
- Add `.hoverable` to any glass panel that should lift + show the specular.

---

## 5. Page structure (single scroll) + canonical copy

Order: **Hero → About → Skills → Experience → Press → Education → Contact**, then the
modal and the hidden print résumé. Name is always "Zachary S".

### 5.1 Hero `#hero`
`assets/banner.jpg` cover + dark scrim + 4 drifting amber/cool light-beams (CSS, paused on reduced-motion). Glass card (`.hero__card .glass--sheen .hoverable`): avatar (`assets/profile.jpg`), `Zachary S`, role line **"Live Production · Media · Aspiring Semiconductor Engineer"**, meta "Hamilton High School · Chandler, Arizona", CTAs: **Email me** / **LinkedIn** / **Download résumé**. Scroll cue.

### 5.2 About `#about` — single paragraph
Eyebrow "Who I am". Heading **"A student with his hands in a lot of things."** One paragraph (no grayed second block):
> I'm a high school student in Chandler, Arizona, and at the core that's the honest version of me — someone who likes being in the middle of things and figuring them out. A lot of my time goes to live production: running lighting and helping put on services and events. I also manage social media and edit video for a community, lead a moderation team, play in three school ensembles, and hold down a job. Alongside all of that, semiconductor engineering is one of the main career paths I'm building toward — I've already done a fabrication-focused internship and worked hands-on with the manufacturing process. The thread through everything is the same: I like getting the details right under pressure, and being the person a team can hand a hard, exacting job to and trust that it lands.

> Note: semiconductor engineering is a **main career path**, not framed as a hobby/side pursuit. Avoid "on the side" language for it anywhere in copy.

### 5.3 Skills `#skills` — interactive, ABOVE experience
One big `.toolkit.glass.hoverable` block. Hint line. Three `.skill-group`s of `.chip` **buttons** (`data-skill`, `data-label`). Filter status (`[data-filter-status]` hidden by default) with `[data-filter-label]` + `[data-filter-clear]`.
- **Production & Media:** Stage Lighting `lighting` · Lighting Design `lx-design` · Live Event Production `live-prod` · Audio / AV `av` · Video Production `video` · Video Editing `editing` · Content Creation `content` · Social Media `social`
- **Engineering & Technical:** Semiconductors `semi` · Robotics `robotics` · Problem Solving `problem`
- **Leadership & People:** Leadership `leadership` · Team Management `team` · Community Moderation `moderation` · Conflict Resolution `conflict` · Teaching & Public Speaking `teaching` · Customer Service `service` · Teamwork `teamwork` · Time Management `time` · Music Performance `music`

### 5.4 Experience `#experience` — bigger cards, filterable, modal
`.grid-motif` section; `.exp-list` (flex column). Each `.role.glass.hoverable` carries:
`data-skills` (space-separated slugs), `data-title`, `data-org`, `data-when`, optional `data-video`.
Card shows: title, `.role__org` (amber), `.role__when`, `.role__summary`, a `.role__tags` chip row, a hidden `.role__full` (modal body), and a `.more` button. Roles (in order) with skills + summary + expanded copy:

1. **Lighting & Production Services** · Compass Christian Church · Freelance · `2026 – Present` — skills `lighting lx-design live-prod av video leadership`
   Full: "I provide freelance lighting and production support for live services and events — operating lighting systems and working alongside the production team to deliver a polished experience for large audiences. It's the paid extension of years of volunteering: same room, higher stakes, tighter standards."
2. **Lighting & Production Volunteer** · Compass Christian Church · `2021 – Present` — `lighting live-prod av teamwork`
   Full: "Where it started. I've volunteered on the production team for over five years… rigging, cueing, working clean under a deadline — became second nature."
3. **Social Media Manager** · Merchants Guild · `Present` · `data-video="16jF-WFd5YM"` — `social content editing video leadership`
   Full: "I manage social media for the Merchants Guild — planning and creating content, editing highlight videos, and growing the community's presence online… Here's a highlight I put together:" + embedded video. `TODO(zach): start date unknown — currently shows "Present".`
4. **Semiconductor Intern** · Chips & Wafers Camp · Internship · `Jun 2026` · `.glass--cool` — `semi robotics teaching leadership`
   Full: "Selected to help lead an immersive semiconductor camp… hands-on exposure to chip design, fabrication concepts, and the manufacturing process… Teaching something is the fastest way to find out how well you actually understand it."
5. **Moderation Lead** · Jeracraft Minecraft Server · `Oct 2025 – Present` — `leadership team moderation conflict problem`
   Full: "I lead a volunteer moderation team for a large online gaming community — enforcing guidelines, resolving disputes… fair calls, clear communication, and a level head."
6. **Student Worker, Nutrition Services** · Chandler Unified School District · Part-time · `2025 – Present` — `service teamwork time`
   Full: "I support nutrition services operations and customer service during meal periods… keep a line moving and stay friendly while you do it."
7. **Performer — Marching Band, Jazz Band & Indoor Percussion** · Hamilton High School · `2024 – Present` — `music teamwork time`
   Full: "I perform across three ensembles… discipline, timing, and comfort performing under bright lights — on the other side of the rig for once."

**Every skill slug maps to ≥1 role** (no dead filters): lighting→1,2 · lx-design→1 · live-prod→1,2 · av→1,2 · video→1,3 · editing→3 · content→3 · social→3 · semi→5(4th card) · robotics→4 · teaching→4 · problem→5 · leadership→1,3,4,5 · team→5 · moderation→5 · conflict→5 · service→6 · teamwork→2,6,7 · time→6,7 · music→7.

### 5.5 Press `#press`
Eyebrow "In the news", heading **"Press & media."**, lead about Hamilton High's first-in-the-nation semiconductor program. **Featured video interview** at the top: `a.press-video.glass.hoverable` → 16:9 `.press-video__frame` with YouTube thumbnail `https://img.youtube.com/vi/6N0BPqEAz58/hqdefault.jpg` + `.press-video__play` overlay, linking out to `https://www.youtube.com/watch?v=6N0BPqEAz58` (new tab). It is a **link-out, not an embed** — the video owner disabled off-site iframe playback ("Playback on other websites has been disabled"), so an inline player only renders an error. The Merchants Guild video (Zachary's own, `16jF-WFd5YM`) does embed in its role modal; this interview cannot. Below it, one big `.press-block.glass.hoverable` with two `.press-group`s of `.press-list` rows. Each `.press-item` = anchor (`target="_blank" rel="noopener noreferrer"`): `.press-text`(outlet + title) | `.press-right`(date + `.press-tag` + `↗`). `.press-tag--cover` = gold for the cover photo.
- **Featured & quoted:** KTAR News — "Semiconductor lessons training Chandler students for work" — Sep 15 2025 — Quoted — `https://ktar.com/arizona-education/chandler-semiconductor-lessons/5749476/` · Rio Salado College News — "…Nation's First CTE Standalone High School Semiconductor Program" — Mar 2 2026 — Quoted — `https://www.riosalado.edu/news/2026/chandler-unified-launches-nations-first-high-school-cte-semiconductor-program-college-credit-built`
- **Featured in photos:** Chandler News · City News — "Hamilton High cuts ribbon for a first in the nation" — Feb 2 2026 — **Cover photo** — `https://www.chandlernews.com/arizonan/citynews/hamilton-high-cuts-ribbon-for-a-first-in-the-nation/article_95f3d752-2419-4bfb-ac1c-46b702274ccf.html` · Chandler News · SanTan — same title — Feb 14 2026 — Photo — `https://www.chandlernews.com/santan/news/hamilton-high-cuts-ribbon-for-a-first-in-the-nation/article_a963057c-e7ec-4272-9d1e-2eaed55f0b12.html` · Chandler Unified School District · Facebook — semiconductor CTE center — Photo — `https://www.facebook.com/ChandlerUnified/posts/.../1308575107975972/`

### 5.6 Education `#education`
`.edu.glass.hoverable`: Hamilton High School, High School Diploma, 2024–2028; `.stat` boxes 4.0 GPA / 4.0 Scholar; one warm line.

### 5.7 Contact `#contact`
`.glass--sheen.hoverable`: heading "Let's talk.", warm line, **Email me** + **LinkedIn** buttons. Footer `© <span id="year"> Zachary S`.

---

## 6. Modal (`#role-modal`) — "See more" → centered + blurred backdrop

The chosen role is pulled to the **center** of the viewport; the rest of the page is
**liquid-glass blurred** behind it (not greyed out).
- Markup: `.modal[hidden] > .modal__backdrop[data-close] + .modal__card.glass[role=dialog][aria-modal] ( .modal__close[data-close] , #modal-title , [data-modal-when] , [data-modal-body] )`.
- `.modal__backdrop` = `backdrop-filter:blur(16px) saturate(120%)` + light dark tint (`rgba(10,11,14,.32)`), fade-in. `.modal__card` = centered glass, `max-width:660px`, `max-height:88vh` scroll, `pop` scale-in. `body.modal-open{overflow:hidden}`.
- Video: `.modal__video` 16:9; iframe built in JS from `data-video` → `https://www.youtube-nocookie.com/embed/<ID>?rel=0`, lazy, unloaded on close.

---

## 7. JavaScript — `js/main.js` (vanilla, defer)

`DOMContentLoaded` → detect `reduce = prefers-reduced-motion`, `coarse = pointer:coarse`. Modules:
1. **setYear** — `#year` = current year.
2. **wireEmail** — assemble `dannypaws222@gmail.com` from parts; set `[data-email]` href=`mailto:` + aria-label; set `[data-email-text]` textContent (used by print résumé). Anti-scrape.
3. **wirePrint** — `[data-print]` → `window.print()`.
4. **cursorLight(disabled)** — skip if `reduce||coarse`. For each `.glass`, on `pointermove` set `--mx/--my` (% within card) via rAF. CSS eases them (liquid specular).
5. **reveal(reduce)** — `IntersectionObserver` adds `.in` to `.reveal` at 15%; if reduce/no-IO, add immediately.
6. **skillFilter(reduce)** — chips toggle a single `active` slug. Matching roles get `.is-match` (+`order:0`); non-matching get `.is-dim` (+`order:1`); active chip `.is-active`+`aria-pressed`. Show `[data-filter-status]` with the label; `[data-filter-clear]` resets. On select, `scrollIntoView(#experience)` (auto under reduce).
7. **roleModal()** — `.role .more` → open: set title/`org · when`, clone `.role__full` into body, inject video iframe if `data-video`, show modal, focus `.modal__close`, lock scroll. Close on ✕ / backdrop / Esc; clear body (unloads iframe); restore focus to the trigger.

---

## 8. Print — traditional résumé (`.resume`, hidden on screen)

`Download résumé` prints an actual résumé document, NOT the website.
- A hidden `<div class="resume" aria-hidden="true">` holds a classic résumé: **Header** (name, Chandler AZ, `[data-email-text]`, LinkedIn URL) · **Summary** · **Experience** (7 jobs: bold `.r-title`, italic `.r-org`, right-aligned `.r-when`, bullet) · **Education** · **Press & Media** (5 items) · **Skills** (delimited list).
- `@media print`: `body>*:not(.resume){display:none}`, `.modal{display:none}`, hide `body::before/::after`, white bg/black ink, `.resume{display:block;max-width:7.5in}`, section rules with underlined `h2`, `break-inside:avoid`, `@page{margin:.5in}`.
- Note: with the Press section the résumé may run to a second page — acceptable; trim bullets if one page is required.

---

## 9. Responsive · A11y · Reduced-motion

- Skills/press = single big blocks; chips/rows wrap. Hero CTAs stretch on ≤560px; `.press-right` wraps full-width ≤520px; `.edu` stacks.
- Semantic landmarks; real `<button>`/`<a>`; visible amber focus ring; `aria-pressed` on chips; modal `role=dialog aria-modal`, Esc + focus return; press links `rel="noopener noreferrer"`.
- `prefers-reduced-motion`: no beams/auto-motion, no smooth scroll, no `--mx/--my` transition (cursor light disabled in JS too); reveals shown immediately.

---

## 10. Verification (run before "done")

1. Serve (`python -m http.server 8000`) and open — all 7 sections + both images render, no console errors.
2. Hover a `.glass` (mouse) → **neutral white specular eases toward the cursor**; no colored glow; card lifts.
3. Tap a skill → matching roles highlight (amber ring) + sort to top, others dim; status shows label; Clear resets.
4. "See more" → role centers in a modal, rest of page blurs; Esc/✕/backdrop close; focus returns.
5. Merchants Guild "See more & watch" → highlight video embeds (loads on open, unloads on close).
6. Press rows link out in new tab; cover-photo tag is gold.
7. Mobile width → reflows, no overflow, cursor-light off, tap-to-expand works.
8. Reduced-motion on → quiet; content fully usable.
9. Print preview / Save as PDF → traditional résumé (white, black text, all sections incl. Press), website hidden.
10. Keyboard pass → controls reachable, focus visible, chips/modal operable. Email = `mailto:dannypaws222@gmail.com`.

---

## 11. Known placeholders

- **Merchants Guild** start date unknown → shows "Present". Update `data-when` + the résumé line when provided.
- No specific hardware/console brands asserted anywhere (avoided to stay truthful).

---

## 12. Gallery / Photography (BUILT)

**Status: shipped.** 20 curated photos pulled from Drive → `assets/gallery/full/` (≈2000px) +
`assets/gallery/thumb/` (≈800px, ~6.3 MB total). Figures are built at runtime from a JS
manifest (`js/gallery.js` → `window.GALLERY`) rather than hardcoded HTML; the `#gallery`
section auto-hides when the manifest is empty. Lightbox reuses the blurred-backdrop pattern,
with click + `←/→` keys + Esc, a counter, and neighbor preload. Category filter (12.7) was
**not** built (skipped for v1). To add/swap photos: drop new files in `assets/gallery/full/`,
run `tools/build_gallery.ps1` (resizes + regenerates the manifest, preserving existing alt
text by filename), then fill in alt for new entries. `tools/_pull.ps1` re-pulls the curated
set from Drive by file ID. Below is the original design spec (still accurate except as noted).

---

## 12 (design spec). Gallery / Photography

A photography showcase that fits Zachary's production work: concert/stage shots, events,
behind-the-rig. Reuses existing patterns (glass, reveal, blurred modal backdrop) so it
looks native, not bolted on.

### 12.1 Placement & nav
- New `<section class="gallery grid-motif" id="gallery">`, placed **after `#press`, before `#education`** (keeps all the visual/media work grouped: video interview → press → photos → school).
- Eyebrow **"Behind the lens"**, heading e.g. **"Photography."**, one-line lead tying it to the live-production work (truthful — don't claim genres he doesn't shoot).

### 12.2 Assets & folder layout
Add under `assets/`:
```
assets/gallery/
  thumb/   img-01.jpg …   (grid thumbnails, long edge ~800px, compressed)
  full/    img-01.jpg …   (lightbox full-res, long edge ~2000px, compressed)
```
- Two sizes per photo. Grid loads only `thumb/`; `full/` is fetched on lightbox open.
- Prefer `.webp` with `.jpg` fallback if convenient; plain compressed `.jpg` is fine for v1.
- Keep total page weight sane: thumbnails are what the user scrolls past; never put 2000px images directly in the grid.

### 12.3 Markup (no build step — items declared in HTML)
Masonry of glass-framed figures. Each figure carries its own data so JS needs no separate config:
```html
<figure class="shot glass hoverable" data-full="assets/gallery/full/img-01.jpg" data-cat="concert">
  <img src="assets/gallery/thumb/img-01.jpg" alt="<specific description>"
       loading="lazy" decoding="async" width="800" height="1200">
  <figcaption class="shot__cap">Optional caption</figcaption>
</figure>
```
- `width`/`height` on every `<img>` (real pixel ratio) to reserve space and kill layout shift.
- `alt` is required and specific (what's in the frame), never "photo".
- `data-cat` only if the optional filter (12.7) is used.

### 12.4 Layout (CSS, masonry, no JS)
- CSS multi-column masonry (handles mixed portrait/landscape cleanly, degrades without JS):
  ```css
  .gallery__grid{column-count:3;column-gap:16px}
  .shot{break-inside:avoid;margin:0 0 16px;overflow:hidden;padding:0}
  .shot img{width:100%;height:auto;display:block;transition:transform .5s var(--ease)}
  .shot:hover img{transform:scale(1.05)}
  .shot__cap{position:absolute;inset:auto 0 0 0;padding:14px;font-size:.82rem;
    background:linear-gradient(transparent,rgba(6,7,10,.7));opacity:0;transition:opacity .3s var(--ease)}
  .shot:hover .shot__cap{opacity:1}
  ```
- Reuse `.glass.hoverable` for the frame (cursor specular highlight + lift already defined).
- Columns: `column-count:1` (mobile) → `2` (~560px) → `3` (~900px). Tune in the existing responsive block.

### 12.5 Lightbox (extends the modal pattern)
Add a dedicated `#lightbox` overlay, styled with the **same blurred backdrop** as `#role-modal`
(`.modal__backdrop` blur — liquid glass, not grey). New `galleryLightbox()` in `js/main.js`:
- State: array of `.shot` figures (DOM order) + current index.
- Open on figure click / Enter: load `data-full` into the lightbox `<img>`, show caption + counter (`3 / 12`).
- **Prev/Next**: on-screen arrows **and** `←`/`→` keys; wraps or clamps (clamp preferred). Preload neighbors (`new Image()` for index±1) so nav feels instant.
- Close: `✕`, **Esc**, backdrop click. `body.modal-open` locks scroll (already exists).
- Focus management: focus the close/next control on open, restore to the triggering figure on close.
- Optional: touch swipe left/right (nice-to-have, skip for v1 if tight).
- Figures must be keyboard-operable: make each `<figure>` a `<button>`-wrapped or add `role="button"` + `tabindex="0"` + keydown handler.

### 12.6 Reduced-motion / a11y / print
- `prefers-reduced-motion`: drop the hover zoom and lightbox transitions (covered by the global reduce block; just don't add motion that escapes it).
- A11y: real focusable controls, visible focus ring, `aria-label` on arrows/close, lightbox container `role="dialog" aria-modal="true"`, every image has specific `alt`.
- Print (`@media print`): `#gallery{display:none}` — photos don't belong on the résumé (already hidden by `body>*:not(.resume)` rule, so no extra work; the lightbox is also outside `.resume`).

### 12.7 Optional — category filter
If there are enough photos to warrant it, reuse the **skills chip filter** pattern: a small row
of `.chip[data-cat]` (Concerts · Events · Portraits …) above the grid; clicking shows only
matching `.shot`s (toggle a `.is-hidden` class; CSS columns reflow automatically). Single-select
+ "All". Keep it out of v1 unless the photo set is large.

### 12.8 What Zachary needs to provide
- The photos themselves (drop into `assets/gallery/thumb` + `assets/gallery/full`, or hand over originals and they get resized).
- A specific `alt` line per image (or approve auto-written ones).
- Optional: a category per photo, and which 6–12 are the strongest (lead with those).

### 12.9 Verification additions
- Grid renders masonry, no layout shift on load (width/height set), thumbnails (not full-res) in grid.
- Click/Enter a photo → lightbox opens centered, page blurred behind, full-res shown, counter correct.
- `←`/`→` and arrows navigate; Esc/✕/backdrop close; focus returns to the clicked figure.
- Mobile: 1 column, no horizontal scroll, tap opens lightbox, swipe or arrows work.
- Reduced-motion: no zoom/transition. Print: gallery absent, résumé unaffected.
