# Evidence in Practice: design and release audit

## Baseline and decisions

Reviewed the previous landing page in Chromium at 1440 x 900 and 390 x 844, then checked every section of the redesign at both sizes. The rubric below is a design review, not a model score or a prediction of recruiter reactions.

| Quality gate | Baseline finding | Redesign and remaining trade-off |
| --- | --- | --- |
| Identify the person and their role | A long three-role eyebrow and two broad claims competed with the name. | One name, one current role and employer, and a plain-language statement of the work. Target roles are in the profile and contact sections. |
| Find evidence quickly | The deck archive began about 6,135 px down at 1440 x 900. The right-hand bar graphic did not represent data. | Selected work begins at about 717 px, followed by an original featured deck and the full searchable archive. The archive still fits all 12 covers without shortening their titles. |
| Look like this person, not a template | Background grid, color bars, pills, and a uniform card rhythm gave unrelated material equal emphasis. | Microscope-slide imagery establishes a single visual motif. The profile uses a small original portrait, a five-role timeline, and real training photographs. Original deck and poster colors remain intact rather than being filtered to match. |
| Write for the recruiter | Headings explained the page layout or described skills generically. | Headings name the work. The copy separates work for healthcare professionals from Indonesian-language public education and distinguishes AI assistance from human judgment. No added impact metrics or invented job titles. |
| Animate with intent | Multiple effects competed with the first read. | Kinetic type introduces the identity once. Below-fold motion brings headings into place without making the content invisible; the 3D scene responds to the pointer and renders only while opening, transitioning, resizing or interacting. System reduced-motion preference keeps the 3D view static. |
| Keep navigation and media useful | Desktop navigation was hidden at narrower widths; preview iframes could run full projects while browsing. PDFs reloaded on page and zoom changes; mixed image/PDF certificates could select the wrong viewer. | Main navigation is available on small screens, with direct links to every collection. Lightweight opening screenshots replace project iframe previews, while the original HTML opens on demand. PDFs reuse the document while changing pages; certificates switch viewer type as needed. |
| Control first-load cost | Video and interactive media share a long single page. | Initial hero image is 60 KB desktop / 31 KB mobile. No PDF worker, project HTML, video, Three.js bundle or 3D model is requested on initial load. Three.js is optional (about 160 KB gzip for its JS plus a 111 KB model). Video playback still depends on the original external release URLs. |

## Art direction and source files

The two editorial stills were generated with the built-in image generator. Prompt briefs: (1) wide photographic science editorial with four fanned deep-green glass microscopy slides and pale chartreuse refraction; dark left side reserved for live text, no typography or fake interface. (2) companion macro still life of three beveled glass edges under a narrow wash of chartreuse light, in the same dark studio palette. Published derivatives are `public/editorial/evidence-hero.webp`, `evidence-hero-mobile.webp`, `evidence-detail.webp` and `share.jpg`.

`scripts/build_evidence_scene.py` generates the beveled model and exports `public/editorial/evidence-slides.glb` using Blender. `src/EvidenceScene.jsx` lights and animates the model, then releases WebGL resources on close. Project-cover WebPs are screenshots of the original opening slides; video WebPs are frames from the original videos. The actual work files and analytics/QR links are not replaced.

## Verification

From the project directory, run `pnpm build`, start `pnpm preview`, then run `pnpm qa:editorial` with `QA_URL` set to the preview URL. Install a Chromium binary with `pnpm exec playwright install chromium` if needed or use `QA_CHROME` for an existing Chromium. The same smoke check can run against the Pages URL; it mocks counter calls to avoid inflating tracking.

The suite checks six viewport widths, 200% CSS zoom, initial request deferral, accessible section names and modal focus, desktop/mobile WebGL pixel coverage, pointer motion and static fallback, search and area filter, PDF page/zoom without document refetch, all three original HTML entries, article text, four-page carousel, infographic navigation, mixed image/PDF certificates, both video playbacks when the browser supports their codec, and first-party errors. Screenshot evidence is produced under `docs/qa-*.png`.

This is Chromium desktop and mobile-viewport coverage, not a claim of testing on every physical device or a formal accessibility certification. Performance byte sizes are measured from assets and build output, not field Core Web Vitals.
