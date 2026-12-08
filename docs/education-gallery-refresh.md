# December portfolio refresh

- The hero still is unchanged; the optional WebGL scene, control, and Three.js dependency were retired.
- Profile facts now follow the CV supplied for this revision. The hero leads with Medical Scientific Liaison and diagnostic education. The prior employer is listed only as pharmaceutical industry in the work timeline. Research software is secondary to clinical judgment and scientific exchange.
- Three revised Indonesian-language interactive editions replace the embedded legacy presentations on the landing page. That original HTML, all original article posters, and all infographic files are preserved. The revised editions condense material and qualify stronger clinical claims (notably vitamin D and respiratory infection); each includes source links.
- The three decks use 62 distinct visual cuts. The original image-generation sheets remain in the local generated-images directory; the optimized assets served by the site are in `public/education/nutrition`, `public/education/gut`, and `public/education/sun`. The visuals were produced using the built-in image generator, with these prompt briefs: indigo Indonesian family food photography; sage and olive ceramic/kitchen still lifes; and amber window-light studies. The contact sheets were cropped around the individual compositions into WebPs. No generated typography or images presented as clinical data.
- Slide typography enters once, while the still-life crop and lighting animate independently of text until paused. Native reduced-motion preferences disable motion. The viewer supports arrows, swipe, direct topic navigation, and references without counters or corner labels.
- Article cards use the original portrait ratio. Infographics have a dedicated grid, full-width cards on narrow mobile, and a full-size reader with contained zoom. No content is removed from the scientific PDFs or media collections.

## QA commands

Run `pnpm build`, `pnpm preview`, then `pnpm qa:editorial` with `QA_URL` set to the preview or deployed URL. Use `QA_CHROME` to point to an existing Chromium installation, or install Chromium through Playwright. The suite also tests the existing PDFs, video, filters, mixed-format credentials, navigation, and contact link. The prior `editorial-audit.md` records the earlier launch, including its now-retired 3D viewer.
