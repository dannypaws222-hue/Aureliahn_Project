# Goals — Zachary S resume site

1. A single-page, immersive resume site for **Zachary S** that expands his LinkedIn into warm, credible, human copy — framed around who he actually is: a Chandler, AZ high-school student doing a lot of things (live production & lighting, social media & video, community leadership/moderation, music, a job, and semiconductor engineering), not just two pillars.
2. Visual language = controlled stage lighting + semiconductor precision; sophisticated, not theatrical. Production-lighting and semiconductor are the *design inspiration*, not a claim that they're his only pursuits.
3. **Liquid-glass UI**: frosted translucent panels with a neutral white specular highlight that eases toward the cursor (liquid lag) — no colored glow trailing the pointer.
4. **Bigger blocks, not clutter**: consolidated panels (one block for skills, one for press; larger experience cards) instead of many tiny floating tiles. Small chips/tags are fine *inside* a larger block.
5. **Interactive skills**, placed above experience: more skills than LinkedIn lists, and tapping one highlights + sorts the roles/activities where it's used to the top.
6. **"See more" → centered modal**: the chosen item is pulled to the center of the screen while the rest of the page is blurred behind it (liquid-glass blur, not a grey-out). Esc / ✕ / backdrop close.
7. **Press & media** section listing news coverage of Hamilton High's first-in-the-nation semiconductor program (quotes + photo features), each linking out in a new tab.
8. **Social Media Manager — Merchants Guild** role, with an embedded highlight video that loads only when its modal opens.
9. **Download résumé** produces an actual traditional one/-two-page résumé (Summary · Experience · Education · Press · Skills) via a print stylesheet — not a printout of the website.
10. Fully responsive (mobile → desktop) and accessible (keyboard, reduced-motion, contrast).
11. Zero build step; deploys to GitHub Pages from a repo as-is.
12. No fabricated facts — expansions stay truthful to captured data; unknowns flagged, never invented.
