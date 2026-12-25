# Portfolio Scrapbook — Change Log

All changes applied to `d:\portfolio\portfolio\index.html` and supporting modules are logged below in chronological order.

## [v53] — Standing Walker, Synced Text Animations, Smooth Scroll & Card Touch Pop/Zoom
- **Standing / Walking Character (`#walker`)**: Restored the `#walker` SVG character at the bottom of the viewport with blinking eyes when standing idle and walking limb animation (`walking`, `sw`, `wbob`) that tracks scroll progress and direction (`scrollY`).
- **Text Animation Timing Fix**: Synced `.sbody` reveal (`0.2s` delay) with `.spage.in .vis .tw` (`calc(.25s + var(--i)*.045s)`) so all section text animations play visibly right when scrolling into each section:
  - **Cover (`#cover`)**: Vapour Type (`vapourOnce`, plays once on load).
  - **My story (`#story`)**: Staggered Text (`translateY(22px) rotate(3deg)` -> `none`).
  - **Projects (`#projects`)**: Blur Highlights (`blur(10px)` -> sharp + gliding amber `h2` highlight).
  - **Skills (`#skills`)**: Luminous Type (`luminousPulse` golden glow).
  - **Badges (`#badges`)**: Smoky Type (`blur(14px)`, `letter-spacing: .12em`, `skewX(-6deg)` -> crisp).
  - **Contact (`#contact`)**: Vapour Type + ink-drawn signature (`.letter.in .sign`).
- **Touch / Tap / Hover Pop & Zoom**: Added `.is-popped` (`pointerdown` handler) and `:hover`/`:active` spring lift + zoom (`scale(1.035)` / `scale(1.06)`, `cubic-bezier(.22, 1.35, .36, 1)`) on hero card, story notes, project cards, skill columns, book spines, badge stamps, and contact letter.
- **Smooth Scroll Transitions**: Added smooth `.spsec` opacity transition (`0.7s cubic-bezier(.22,.8,.2,1)`) with `scroll-behavior: smooth`.

## [v52] — Section-Specific Text Animations & UI Cleanup
- Fixed Polaroid `.thumb` subtitle clipping in `#projects` (`height: auto`, `min-height: 86px`, flex column centering).
- Fixed overlapping pill/button borders on **Send letter** and **Resume** buttons (`.btn` `border: 0`, `.btn.btn-outline::before` styled cleanly).
- Fixed `#skills` (`c3`) top/side border stretching (`.c3-mid` hidden, `.c3-top` tiled `repeat-x`, `.c3-left`/`.c3-right` `58*var(--s)`).

## [v51] — Ornate Gold Frames, Scrap Sets & Contact Letter
- Switched **My story** (`#story`) to the `f4` botanical/parchment 4-sided scrap set with 3 stacked torn-paper notes.
- Switched **Skills & stack** (`#skills`) to the `c3` vintage library/globe/lantern 4-sided scrap set.
- Made **Projects** (`#projects`) initial background plain (`#projects .f3-base{display:none!important}`), removed `.chips` and `.extras`, and styled project cards with antique gold frames.
- Moved `"The end. Thanks for reading. • © 2026 Tanushree P"` inside `#contact` and enlarged the torn-paper ruled letter & form fields.
- Hid the floating `#top` button (`#top{display:none!important}`).

## [v48–v50] — 4-Sided Scrapbook Borders & Cover ID Card
- Arranged `#cover` as a clean 2-column layout with the torn-paper intro card on the left and the 3D Lanyard ID card (`#lanyardHost` / `lanyard-id.js`) on the right, over the open-journal desk background.
- Restored 4-sided `.pc` watercolor borders (`-tl`, `-tr`, `-bl`, `-br`, `-et`, `-eb`, `-el`, `-er`, `-lm`, `-rm`) and paper grain (`spage::after`) across all inner sections.

## [v54] — My Story `b2` Scrapbook Feel
- Switched **My story** (`#story`) from `f4` to the **`b2`** scrapbook set (bookshelf & wildflowers top-left, sleeping cat & teacup top-right, pink magnolia & candle bottom-left, warm lantern & open book bottom-right) with clean 4-sided edge blending (`b2-top`, `b2-bottom`, `b2-left`, `b2-right`) and the 3 staggered torn-paper notes.

## [v55] — Cover 3D Character & Background, Story Distribution, Skills Even Scrap, Contact Clarity
- **Cover (`#cover`)**:
  - Updated `#cover .bgi` to a clean warm golden-parchment & botanical gradient background.
  - Added `<div class="hero-3d-stage"><canvas id="heroCanvas"></canvas></div>` on the **right side** of `#cover` (rendering Tanushree's 64-frame interactive 3D cursor-tracking expression character from `frames/00.webp..63.webp` + `frames/center.webp` with background keying via `script.js`), keeping `#lanyardHost` on the left and the torn-paper intro card in the center.
- **My story (`#story`)**: Balanced `.sbody` padding (`86px clamp(96px,8vw,136px) 94px`) and `.notes` spacing (`gap: 12px`, symmetric offsets) using clean `b2` 4-corner + base framing matching the reference screenshot.
- **Skills (`#skills`)**: Replaced stretched `c3` top/side strips with uniform `108*var(--s)` `e5-et`/`e5-eb`/`e5-el`/`e5-er` torn-paper edges and balanced `c3-bl`/`c3-br` corners for even 4-sided framing.
- **Contact (`#contact`)**: Widened `.letter` horizontally (`max-width: 1080px`, `width: min(1080px, 96%)`, `padding: 34px 56px 28px 74px`) with brighter `#fbf4e3` paper and crisp `#23160b` high-contrast typography so every letter and link is clearly visible.
- **Projects & Badges**: Kept completely unchanged as requested.

## [v56] — My Story `b2` Pink Floral Scrap Made Even
- Kept the **`b2`** pink magnolia floral scrap on **My story** (`#story`) and re-enabled all 4 edges (`b2-top`, `b2-bottom`, `b2-left`, `b2-right`) with **even, symmetrical dimensions** (`118*var(--s)` top/bottom height, `76*var(--s)` left/right width, and balanced corner heights `220*var(--s)` top / `340*var(--s)` bottom).

## [v57] — Strict 3-Stage Scroll Flow (Background → Scrapes → Content)
- Enforced the exact 3-stage scroll sequence on every `.spsec` section (`#story`, `#projects`, `#skills`, `#badges`, `#contact`):
  1. **Background (`0.00s–0.45s`)**: `.spsec` and `.pc[class$="-base"]` appear first.
  2. **All Scrapes (`0.18s–1.40s`)**: Every 4-sided `.pc` scrap piece (`--n: 1..9`) drops/slides into place (`calc(.18s + var(--n)*.11s)`).
  3. **Content & Content-Based Animations (`1.45s+`)**: `.sbody` (`1.45s`), `.rv` cards (`1.48s`), per-section text animations (`1.50s+` Staggered / Blur Highlights / Luminous / Smoky / Vapour), book spines (`1.55s+`), stamps (`1.60s+`), and signature (`1.95s`) all begin only after the scrapes have landed.

## [v58] — Cover Restored to 2-Column (Intro Left + ID Card Right) + Walking `#walker` Only
- Removed the cursor-based `#heroCanvas` (`.hero-3d-stage`) from `#cover`.
- Restored `#cover` to the 2-column layout (torn-paper intro card on the left, 3D Lanyard ID card `#lanyardHost` on the right) while keeping the updated warm golden-parchment Cover background (`#cover .bgi`) and the `#walker` character walking across every section on scroll.

## [v56] — My Story `b2` Pink Floral Scrap Made Even
- Kept the **`b2`** pink magnolia floral scrap on **My story** (`#story`) and re-enabled all 4 edges (`b2-top`, `b2-bottom`, `b2-left`, `b2-right`) with **even, symmetrical dimensions** (`118*var(--s)` top/bottom height, `76*var(--s)` left/right width, and balanced corner heights `220*var(--s)` top / `340*var(--s)` bottom).

## [v57] — Strict 3-Stage Scroll Flow (Background → Scrapes → Content)
- Enforced the exact 3-stage scroll sequence on every `.spsec` section (`#story`, `#projects`, `#skills`, `#badges`, `#contact`):
  1. **Background (`0.00s–0.45s`)**: `.spsec` and `.pc[class$="-base"]` appear first.
  2. **All Scrapes (`0.18s–1.40s`)**: Every 4-sided `.pc` scrap piece (`--n: 1..9`) drops/slides into place (`calc(.18s + var(--n)*.11s)`).
  3. **Content & Content-Based Animations (`1.45s+`)**: `.sbody` (`1.45s`), `.rv` cards (`1.48s`), per-section text animations (`1.50s+` Staggered / Blur Highlights / Luminous / Smoky / Vapour), book spines (`1.55s+`), stamps (`1.60s+`), and signature (`1.95s`) all begin only after the scrapes have landed.

## [v58] — Cover Restored to 2-Column (Intro Left + ID Card Right) + Walking `#walker` Only
- Removed the cursor-based `#heroCanvas` (`.hero-3d-stage`) from `#cover`.
- Restored `#cover` to the 2-column layout (torn-paper intro card on the left, 3D Lanyard ID card `#lanyardHost` on the right) while keeping the updated warm golden-parchment Cover background (`#cover .bgi`) and the `#walker` character walking across every section on scroll.

## [v59] — Skills Section Switched to `f4` Scrap Set
- Switched **Skills & stack** (`#skills`) from `c3` to the **`f4`** 4-sided scrapbook set (`f4-base`, `f4-top`, `f4-bottom`, `f4-left`, `f4-right`, `f4-tl`, `f4-tr`, `f4-br`, `f4-bl`) with even `125*var(--s)` top/bottom edges and `96*var(--s)` left/right edges.

## [v60] — Skills Columns Unboxed on Scrap & My Story `b2` Pink Floral Reference
- **Skills (`#skills`)**: Removed the gold-frame box from `#skills .cols > div` so the 3 tech stack & tools lists sit directly on the scrapbook parchment (only the bookshelf `.rack` stands out).
- **My story (`#story`)**: Restored the exact `b2` pink magnolia floral corner proportions from the reference screenshot (`b2-bl` `380*var(--s) × 540*var(--s)`, `b2-br` `316*var(--s) × 350*var(--s)`, `b2-tl`, `b2-tr`, and `b2-base` without extra top/bottom/side bars).

## [v61] — Screen-Adaptive Border-Only Scrap & Zero-Overlap Alignment
- Preserved the exact desktop layout and alignment while locking all `.pc` scrap borders to the outer ring on smaller/portrait screens (`max-width: 1024px` / `max-aspect-ratio: 11/10`: corners capped at `24vw × 20vh`, top/bottom edges at `11vh`, side edges at `10vw`).
- Added `min-width: 0` across all grid/flex containers and `overflow-x: hidden` on `html, body, .spsec, .spage` so elements never overlap or shift alignment on any viewport.
- Upgraded `fit()` floor to `0.34` and added `orientationchange` + `document.fonts.ready` listeners so content always scales cleanly inside the clear center.

## [v62] — Removed Skills Top & Bottom Scrap
- Hid `#skills .spage.f4 .f4-top` and `#skills .spage.f4 .f4-bottom` (`display: none !important`).

## [v63] — Restored Original Scroll-Snap Behavior
- Removed `overflow-x: hidden !important` from `html` (kept on `body` only) so `html { scroll-snap-type: y mandatory }` snaps section-by-section cleanly just as before.
- Restored `.spsec` transition to `opacity 1.1s ease`.

## [v64] — Swapped My Story (`f4`) and Skills (`b2`) Scrap Sets
- Swapped **My story** (`#story`) to **`f4`** (`f4-base`, `f4-top`, `f4-bottom`, `f4-left`, `f4-right`, `f4-tl`, `f4-tr`, `f4-br`, `f4-bl`).
- Swapped **Skills & stack** (`#skills`) to **`b2`** (`b2-base`, `b2-tl`, `b2-tr`, `b2-bl`, `b2-br` — pink magnolia, cat, teacup, bookshelf, warm lantern, with top/bottom bars hidden).

## [v65] — Cover Page Scrapbook Background
- Updated `#cover .bgi` to blend the warm golden-amber & rose radial parchment glaze with the full-bleed `var(--img)` scrapbook journal background (`center/cover`) and soft bottom fade.

## [v66] — Enlarged Contact Text & Removed Tech Stack Wording
- Replaced the tech-stack sentence in `#contact .letter` with plain, warm text (`"If something here caught your eye — an idea, a role, or a project we could build together — I’d love to hear from you."`).
- Enlarged `#contact .letter` text (`1.34rem` paragraphs, `1.78rem` links, `1.15rem` inputs, `2.65rem` signature) while keeping vertical padding compact so `fit()` preserves full scale.

## [v67] — Removed My Story Top & Bottom Scrap
- Hid `#story .spage.f4 .f4-top` and `#story .spage.f4 .f4-bottom` (`display: none !important`).

## [v68] — Cover Page Switched to Stacked-Books Common Background
- Extracted the original `#pagebg` stacked-books & parchment `data:image` background and applied it to `#cover .bgi` alone (`center bottom/cover no-repeat` with warm parchment glaze).

## [v69] — Scroll Restricted Until Section Animation Completes
- Added a scroll-lock controller (`LOCK_MS = 2150ms`) on `.spsec` entry (`IntersectionObserver` at `0.55` threshold) that prevents `wheel`, `touchmove`, and keyboard scroll (`ArrowDown`/`ArrowUp`/`PageDown`/`PageUp`/`Space`) until the current section's Background → Scrapes → Content animations finish.
- Clicking `nav` bookmark links or `#cover` CTA buttons still navigates cleanly and then engages the lock on arrival at the target section.

## [v70] — Fixed Contact Heading & Washi Tape Overlap
- Increased `#contact .letter` top margin from `10px` to `32px` so the top washi tape sits cleanly below the **Contact** heading without overlapping it.

## [v71] — Project Cards Hover & Click Zoom-Forward
- Updated `#projects .proj` so hovering lifts and zooms the card forward (`scale(1.08) translateY(-14px)`, `z-index: 20`), and clicking a card toggles `.is-zoomed` (`scale(1.13) translateY(-16px)`, `z-index: 30`) while keeping links (`Ask about it` / `Source`) clickable.

## [v72] — Cover Background Book Positioned to the Right
- Added `scale: -1 1` on `#cover .bgi` (preserving `transform` parallax) so the stacked books in the Cover background appear on the **right side**.

## [v73] — Always Start on Cover Page on Refresh
- Set `history.scrollRestoration = 'manual'`, cleared any non-`#cover` URL hash on load, and scrolled to `(0, 0)` on `DOMContentLoaded`, `load`, and `beforeunload` so every refresh always opens on the **Cover** page (`#cover`).

## [v74] — Shifted Cover Intro Card Slightly Left
- Widened `.cin.cin-with-id` to `1160px` and shifted `.cin.cin-with-id > div:first-child` (`Hi, I’m Tanushree.`) left by `28px` on desktop (`min-width: 821px`) using `translate: -28px 0` so hover/tap animations remain intact.

## [v75] — ID Card Strap Extended to Top & Brighter Lighting
- Extended `.lanyard-host` (`height: 616px; margin-top: -96px; align-self: start`) in `index.html` and raised `anchorY` in `lanyard-id.js` so the lanyard strap runs all the way to the top edge of the Cover screen.
- Brightened the 3D ID card in `lanyard-id.js` (`toneMappingExposure = 1.32`, added `AmbientLight(0xfff8eb, 0.65)`, increased `keyLight` to `2.15` and `fillLight` to `0.95`).

## [v76] — Red-Shirt Mascot Walking & Section Poses (`#walker`)
- Replaced the inline SVG `#walker` with your red-shirt character assets: `assets/image/mascot-walk.gif` while scrolling across sections, and section-specific standing poses (`mascot.png`, `mascot-full-heart.png`, `mascot-full-point.png`, `mascot-full-think.png`, `mascot-full-cheer.png`, `mascot-full-cool.png`) when idle.

## [v77] — Full-Page 3D Zoom-Tunnel Paged Transitions (No Vertical Scroll)
- Converted all 6 sections (`#cover`, `#story`, `#projects`, `#skills`, `#badges`, `#contact`) to a fixed full-screen presentation deck (`html, body { height: 100%; overflow: hidden }`).
- Added smooth 3D zoom/fade transitions (`is-current`, `is-exit-fwd`, `is-exit-back`, `is-enter-fwd`, `is-enter-back`) driven by mouse wheel, trackpad, touch swipe, keyboard arrows, and top navigation ribbons.
- Integrated the red-shirt `#walker` mascot (`mascot-walk.gif` during page transitions, section-specific standing poses on arrival) and preserved the `2150ms` section-completion lock during each section's 3-stage animation.

## [v78] — Scroll Unlocks After All Section Text Appears
- Updated `goTo()` lock duration to inspect the maximum word stagger index (`--i`) in the active section (`Math.min(3900, Math.max(2900, 1550 + maxI * 48 + 900))`, and `1550ms` on Cover) so scrolling stays locked until every word in the section has finished appearing.

## [v79] — Cover Tagline Small & Rest on New Line
- Styled `"Just a girl learning and unlearning."` as a smaller (`0.82em`, italic, `display: block; margin-bottom: 6px`) tagline so `"This scrapbook holds my story..."` starts cleanly on a new line below it.

## [v80] — Expression Mascot on Right with Speech Message
- Positioned `#walker` on the **bottom-right** (`right: 20px; bottom: 12px`) with a handwritten parchment speech bubble (`#mascotMsg` / `.mascot-msg`).
- Each section shows its matching red-shirt expression pose (`mascot.png`, `mascot-full-heart.png`, `mascot-full-point.png`, `mascot-full-think.png`, `mascot-full-cheer.png`, `mascot-full-cool.png`) paired with a tailored message, while briefly playing `mascot-walk.gif` during page transitions.

## [v81] — Fixed `#cover` CSS Specificity Visibility Bug
- Fixed `#cover.is-current` specificity so `section#cover` no longer overrides `.is-current`, and added `is-current` directly to `<section id="cover" class="full is-current">` for immediate first-paint visibility.

## [v82] — Exact Section Expressions & Messages From Previous Commit
- Matched the exact `SECTION_EXPRESSIONS` and `MASCOT_LINES` from the previous commit:
  - **Cover (`#cover`)**: Hidden (`opacity: 0`).
  - **My story (`#story`)**: `mascot-full-think.png` — `"Always learning..."`
  - **Projects (`#projects`)**: `mascot-full-point.png` — `"Built with curiosity!"`
  - **Skills (`#skills`)**: `mascot-full-cool.png` — `"My favorite tools"`
  - **Badges (`#badges`)**: `mascot-full-cheer.png` — `"Markers along the way"`
  - **Contact (`#contact`)**: `mascot-full-heart.png` — `"Say hi anytime!"`
- Preloaded all mascot sprites and kept `mascot-walk.gif` during page transitions.

## [v83] — Mascot Moved Inward From Corner Inside Scrapbook Frame
- Updated `#walker` position from the outer corner (`right: 20px; bottom: 12px`) to `right: clamp(72px, 8.5vw, 145px); bottom: clamp(28px, 4.5vh, 62px)` so the mascot and message bubble sit cleanly inside the scrapbook frame.
- Confirmed `#projects` message is `"Built with curiosity!"` matching the previous commit.

## [v84] — Removed Cover Page Internal Scrollbar
- Replaced `#cover.is-current .cin { overflow-y: auto; max-height: 100vh }` with `#cover { overflow: hidden !important }` and `#cover.is-current .cin { overflow: visible !important; max-height: none !important }` so no scrollbar appears on the Cover/Intro page.

## [v85] — Cover Intro Wording Simplified to "my projects"
- Changed `"my AI & engineering projects"` in `#cover` to `"my projects"`.

## [v86] — Restored Story, Skills & Contact Mascot Expressions
- Updated `POSES` in `index.html`: **My story** → `mascot-full-heart.png`, **Skills** → `mascot-full-think.png`, **Contact** → `mascot-full-cool.png` (keeping **Projects** → `mascot-full-point.png` and **Badges** → `mascot-full-cheer.png`).

## [v87] — Mascot Flies on Scroll & Lands When Scroll Stops
- Replaced `mascot-walk.gif` in `moveWalker()` with `@keyframes mascotFlyIn` (`#walker.is-flying`) so the red-shirt expression mascot swoops in during section transitions and lands softly when scroll stops, followed by her speech bubble appearing.

## [v88] — Story Question-Mark Pose, Contact Heart Pose & Message on Top
- Updated `POSES`: **My story** → `mascot-full-think.png`, **Skills** → `mascot-full-cool.png`, **Contact** → `mascot-full-heart.png`.
- Stacked `#walker` vertically (`flex-direction: column; align-items: center`) so `.mascot-msg` appears directly **on top** of the mascot with a downward-pointing tail.

## [v89] — Mascot Flies From Top-Right & Lands on Every Scroll
- Updated `@keyframes mascotFlyFromTopRight` (`translate(16vw, -76vh) scale(.62) rotate(18deg)` → landing bounce → `none`) over `1.05s` and forced clean animation restart via `void wImg.offsetWidth` + `requestAnimationFrame` so the mascot reliably swoops in from the top-right on every section scroll and lands before her speech bubble appears.

## [v90] — Removed Duplicate Old Mascot Listener
- Removed the leftover `v76` `IntersectionObserver` + `scroll` listener that was overwriting `wImg.src` with old poses.
- Ensured only the `v77`/`v89` `moveWalker()` controller runs, with **My story** → `mascot-full-think.png`, **Projects** → `mascot-full-point.png`, **Skills** → `mascot-full-cool.png`, **Badges** → `mascot-full-cheer.png`, **Contact** → `mascot-full-heart.png`.

## [v87] — Mascot Flies on Scroll & Lands When Scroll Stops
- Replaced `mascot-walk.gif` in `moveWalker()` with `@keyframes mascotFlyIn` (`#walker.is-flying`) so the red-shirt expression mascot swoops in during section transitions and lands softly when scroll stops, followed by her speech bubble appearing.

## [v88] — Story Question-Mark Pose, Contact Heart Pose & Message on Top
- Updated `POSES`: **My story** → `mascot-full-think.png`, **Skills** → `mascot-full-cool.png`, **Contact** → `mascot-full-heart.png`.
- Stacked `#walker` vertically (`flex-direction: column; align-items: center`) so `.mascot-msg` appears directly **on top** of the mascot with a downward-pointing tail.

## [v89] — Mascot Flies From Top-Right & Lands on Every Scroll
- Updated `@keyframes mascotFlyFromTopRight` (`translate(16vw, -76vh) scale(.62) rotate(18deg)` → landing bounce → `none`) over `1.05s` and forced clean animation restart via `void wImg.offsetWidth` + `requestAnimationFrame` so the mascot reliably swoops in from the top-right on every section scroll and lands before her speech bubble appears.

## [v90] — Removed Duplicate Old Mascot Listener
- Removed the leftover `v76` `IntersectionObserver` + `scroll` listener that was overwriting `wImg.src` with old poses.
- Ensured only the `v77`/`v89` `moveWalker()` controller runs, with **My story** → `mascot-full-think.png`, **Projects** → `mascot-full-point.png`, **Skills** → `mascot-full-cool.png`, **Badges** → `mascot-full-cheer.png`, **Contact** → `mascot-full-heart.png`.

## [v91] — Smooth One-by-One Drop-In for Every Section Element
- Added `.sbody` element drop-in (`translateY(-28px)` → `0`, `0.78s cubic-bezier(.22, 1, .36, 1)`) with sequential `transition-delay` timings across every section:
  - Chapter `.hand` (`1.42s`) → `h2` (`1.54s`) → subtitle `<p>` (`1.66s`) → individual cards/notes/projects/columns/stamps/letter/thanks (`1.72s` through `2.24s`).

## [v92] — Vintage Parachute Glide From Top-Right & Landing
- Added a vintage rose-and-gold SVG parachute canopy + harness cords (`.parachute-svg`) inside `#walkerRig` above `#walkerImg`.
- Animated `#walker.is-flying .walker-rig` with `@keyframes parachuteGlide` (`1.35s`) so the mascot sways down from the top-right on a parachute during section transitions, folds the canopy on touch-down, and reveals her speech bubble.

## [v93] — 60fps GPU-Composited Smooth Scroll & Snappy Animation Cadence
- Removed CPU-heavy full-screen `filter: blur(...)` from `#cover` / `.spsec` page transitions and added `will-change: transform, opacity`, `translate3d(0,0,0)`, and `backface-visibility: hidden` for silky 60fps GPU compositing.
- Tightened the 3-stage animation cadence (`Scrapes: 0.1s–0.6s`, `Content & text: 0.82s–1.4s`, `Lock: 1.65s–2.2s`) so every element drops in smoothly one by one without feeling sluggish.

## [v94] — Guaranteed All Section Elements & Words Reveal on `.spage.in`
- Updated `.sbody` element and `.tw` word reveal rules to trigger directly on `.spage.in` (rather than depending on `IntersectionObserver` `.rv.in` / `.vis` toggles inside fixed `100vh` scaled sections) so no element, card, spine, stamp, or line of text is ever skipped.

## [v95] — Colorful Multi-Panel Parachute Canopy
- Updated `.parachute-svg` to a colorful 5-panel canopy (`#b84a4f` rose, `#e3a63b` marigold, `#6b8e4e` olive-green, `#4f828a` teal, `#d97248` terracotta) with `#f2d488` gold trim and 6 harness cords.

## [v96] — Silky 60fps GPU Parachute Glide
- Updated `.walker-rig` with `will-change: transform, opacity`, `translate3d`, and `backface-visibility: hidden`.
- Refined `@keyframes parachuteGlide` (`1.45s`) with per-segment `ease-out` / `ease-in-out` timing functions and gentler pendulum angles (`7deg → -5deg → 3deg → -1deg → 0deg`) for a smooth glide and landing.

## [v94] — Guaranteed All Section Elements & Words Reveal on `.spage.in`
- Updated `.sbody` element and `.tw` word reveal rules to trigger directly on `.spage.in` (rather than depending on `IntersectionObserver` `.rv.in` / `.vis` toggles inside fixed `100vh` scaled sections) so no element, card, spine, stamp, or line of text is ever skipped.

## [v95] — Colorful Multi-Panel Parachute Canopy
- Updated `.parachute-svg` to a colorful 5-panel canopy (`#b84a4f` rose, `#e3a63b` marigold, `#6b8e4e` olive-green, `#4f828a` teal, `#d97248` terracotta) with `#f2d488` gold trim and 6 harness cords.

## [v96] — Silky 60fps GPU Parachute Glide
- Updated `.walker-rig` with `will-change: transform, opacity`, `translate3d`, and `backface-visibility: hidden`.
- Refined `@keyframes parachuteGlide` (`1.45s`) with per-segment `ease-out` / `ease-in-out` timing functions and gentler pendulum angles (`7deg → -5deg → 3deg → -1deg → 0deg`) for a smooth glide and landing.

## [v97] — Zero-Lag 60fps Page Scroll Optimization
- Disabled the full-screen `.spage::after` SVG `feTurbulence` noise filter that caused per-frame software rasterization lag during page zoom transitions.
- Added `contain: layout style`, `will-change: transform, opacity` on `.spage .pc`, smoother `cubic-bezier(.16, 1, .3, 1)` zoom curves, and double-`requestAnimationFrame` transition scheduling in `goTo()` (removing synchronous reflow & mid-animation `fit()` calls).

## [v98] — Ultra-Smooth Pre-Promoted GPU Scroll & Responsive Wheel
- Pre-promoted `#cover` and `.spsec` with `translateZ(0)` and refined the cross-zoom curve (`0.68s–0.78s`, `scale(.96) ↔ scale(1) ↔ scale(1.04)`).
- Lowered wheel threshold from `42` to `24` and tuned transition lock to `1050ms–1450ms` (`820ms` on Cover) for responsive, fluid scrolling.

## [v99] — Restored Smooth 1.05s 3D Depth Zoom-Tunnel Scroll
- Restored the full-depth `1.05s` `cubic-bezier(.42, 0, .2, 1)` 3D zoom-tunnel scroll transition (`scale(.86) ↔ scale(1) ↔ scale(1.18)` forward, `scale(1.16) ↔ scale(1) ↔ scale(.86)` backward) matching the previous commit while keeping GPU `translate3d` acceleration.

## [v98] — Ultra-Smooth Pre-Promoted GPU Scroll & Responsive Wheel
- Pre-promoted `#cover` and `.spsec` with `translateZ(0)` and refined the cross-zoom curve (`0.68s–0.78s`, `scale(.96) ↔ scale(1) ↔ scale(1.04)`).
- Lowered wheel threshold from `42` to `24` and tuned transition lock to `1050ms–1450ms` (`820ms` on Cover) for responsive, fluid scrolling.

## [v99] — Restored Smooth 1.05s 3D Depth Zoom-Tunnel Scroll
- Restored the full-depth `1.05s` `cubic-bezier(.42, 0, .2, 1)` 3D zoom-tunnel scroll transition (`scale(.86) ↔ scale(1) ↔ scale(1.18)` forward, `scale(1.16) ↔ scale(1) ↔ scale(.86)` backward) matching the previous commit while keeping GPU `translate3d` acceleration.

## [v100] — Scrapbook 3D Page-Turn Scroll Transition
- Replaced the generic zoom-tunnel transition with a bound-spine **Scrapbook 3D Page-Turn** (`perspective: 1800px`, `transform-origin: left center`, `1.05s cubic-bezier(.22, 1, .36, 1)`):
  - **Forward**: Outgoing page swings left (`rotateY(-24deg) translate3d(-6vw, 0, 0)`) as the next page lifts flat into view (`rotateY(14deg) → 0deg`).
  - **Backward**: Outgoing page folds back right (`rotateY(18deg)`) as the previous page returns from the left (`rotateY(-22deg) → 0deg`).

## [v101] — Removed Flying Animation (Expressions Only)
- Removed `.parachute-svg` and `@keyframes parachuteGlide` flying animation from `#walker`.
- Kept the red-shirt expression mascot (`#walkerImg`) and speech bubble (`#mascotMsg`) cleanly in place with a subtle `poseSwap` pop when switching sections (hidden on Cover).

## [v102] — Skills Books Drop From Top of Screen
- Replaced the bottom-up `rise` animation on `#skills .rack .spine` with `@keyframes bookDropFromTop` (`translate3d(0, -82vh, 0)` → soft shelf bounce → settled) staggered sequentially (`1.02s`–`1.58s`) with `#skills .rack { overflow: visible }`.

## [v103] — Full 3D Book-Flip Scroll Transition
- Upgraded the section scroll transition (`#cover` / `.spsec` with `perspective: 2200px; transform-origin: left center`) to a full **3D book page flip**:
  - **Forward**: Outgoing page swings open left (`rotateY(-92deg)`) as the next page lifts flat into view (`rotateY(36deg) → 0deg`).
  - **Backward**: Outgoing page folds right (`rotateY(42deg)`) as the previous page flips back flat from the left (`rotateY(-88deg) → 0deg`).

## [v104] — Changed Home/Cover Page Background to `c3-base`
- Updated `#cover .bgi` to use the unused `c3-base` vintage library & botanical desk background (`center bottom/cover no-repeat`) with a warm parchment glaze.

## [v105] — Cover Page Framed Like Scrapbook Pages
- Added `.cover-scrap` inside `#cover` with the **`c3`** 4-corner vintage library scrapbook illustrations (`c3-tl`, `c3-tr`, `c3-bl`, `c3-br` — bookshelves, globe, hanging lantern, stacked books, open book) framing the `c3-base` background just like the inner scrapbook sections.

## [v102] — Skills Books Drop From Top of Screen
- Replaced the bottom-up `rise` animation on `#skills .rack .spine` with `@keyframes bookDropFromTop` (`translate3d(0, -82vh, 0)` → soft shelf bounce → settled) staggered sequentially (`1.02s`–`1.58s`) with `#skills .rack { overflow: visible }`.

## [v103] — Full 3D Book-Flip Scroll Transition
- Upgraded the section scroll transition (`#cover` / `.spsec` with `perspective: 2200px; transform-origin: left center`) to a full **3D book page flip**:
  - **Forward**: Outgoing page swings open left (`rotateY(-92deg)`) as the next page lifts flat into view (`rotateY(36deg) → 0deg`).
  - **Backward**: Outgoing page folds right (`rotateY(42deg)`) as the previous page flips back flat from the left (`rotateY(-88deg) → 0deg`).

## [v104] — Changed Home/Cover Page Background to `c3-base`
- Updated `#cover .bgi` to use the unused `c3-base` vintage library & botanical desk background (`center bottom/cover no-repeat`) with a warm parchment glaze.

## [v105] — Cover Page Framed Like Scrapbook Pages
- Added `.cover-scrap` inside `#cover` with the **`c3`** 4-corner vintage library scrapbook illustrations (`c3-tl`, `c3-tr`, `c3-bl`, `c3-br` — bookshelves, globe, hanging lantern, stacked books, open book) framing the `c3-base` background just like the inner scrapbook sections.

## [v106] — Changed Home/Cover Page Background to `e5` Scrap Set
- Switched `#cover .bgi` to the unused **`e5-base`** warm kraft-paper & dried-botanicals background and updated `.cover-scrap` corners to `e5-tl`, `e5-tr`, `e5-bl`, `e5-br`.

## [v107] — Fixed 3D ID Card Clipping While Swinging
- Widened `.lanyard-host` / `.lanyard-canvas` to `520px` in `index.html` and widened `frameView()` horizontal frustum (`minW = layout.width / 0.42`, `viewHeight = layout.height / 0.56`) in `lanyard-id.js` so the ID card stays completely visible throughout its full swing arc.

## [v108] — Fixed Parent `.rack` Opacity Conflict for Book Top-Drop
- Set `#skills .spage.in .rack` to `opacity: 1; transform: none; transition: none; overflow: visible` so the `.spine` children (`bookDropFromTop` at `1.05s`–`1.69s`) visibly drop all the way from the top of the screen onto the wooden shelf instead of animating inside a fading parent.

## [v109] — Instant Click/Hover Response & Lag-Free Rendering
- Fixed the `1.04s–1.40s` `transition-delay` that was accidentally delaying `:hover`, `:active`, `.is-popped`, and `.is-zoomed` interactions (`transition-delay: 0s; transition-duration: .22s` on all interactive states + `.spage.is-settled`).
- Removed continuous `pointermove` `<span class="sp">` DOM creation/removal to keep rendering crisp and responsive.
- Raised `.cin > div:first-child` to `z-index: 6` so Cover buttons are never overlapped by the `520px` lanyard canvas.

## [v110] — Skills Books Slide In From Left Starting With `Git`
- Added `@keyframes bookSlideFromLeft` (`translate3d(-75vw, 0, 0) rotate(-10deg)` → shelf settle) staggered in reverse book order (`Git` `nth-child(9)` at `0.95s` → `Python` `nth-child(1)` at `1.59s`) so each book slides onto the shelf cleanly one by one without passing through placed books.

## [v111] — Piece-by-Piece Scrapbook Loading Screen & Paper Crumple Exit
- Added `#scrapLoader` matching the reference collage:
  - Piece-by-piece entrance: top-left torn kraft paper (`0.12s`) → top-right printed book page (`0.34s`) → bottom-left printed book page (`0.56s`) → bottom-right torn kraft paper (`0.78s`) → botanical ink twigs (`0.98s`, `1.12s`) → kraft-backed paper cutout (`1.05s`) → burlap bow (`1.28s`).
  - Slow **"Portfolio"** calligraphy fade-in (`1.25s ease` starting at `1.48s`).
  - Paper crumple exit animation (`@keyframes loaderCrumple`, `0.78s`) at `2.85s` revealing the Cover page cleanly.

## [v112] — Universal Screen Fit & Zero-Collision Responsive Layout
- Made `#scrapLoader` responsive across `320px–2560px` (`max-width: 92vw`, fluid `clamp` cutout padding & calligraphy sizing).
- Fixed `.lanyard-canvas` / `.lanyard-host` on tablets (`<= 1100px`) and mobile (`<= 760px`) so it scales cleanly inside `100dvh` without colliding with the Cover intro card.
- Added safe bottom clearance (`108px`) on mobile `.sbody` so `#walker` and `.mascot-msg` never collide with section content, and triggered `fit()` cleanly on section activation.

## [v113] — Mobile Mascot Tucked & Scaled in Bottom-Right
- Scaled `#walker img` down to `clamp(30px, 8.5vw, 42px)` and `.mascot-msg` to `max-width: 106px; font-size: .74rem` at `right: 6px; bottom: 4px` on mobile (`<= 760px`), with `118px` bottom padding on `.sbody` so it never hides any content.

## [v114] — Upgraded Loading Screen Scrap Textures
- Replaced flat gradients on `#scrapLoader` with inline SVG corrugated kraft fiber texture (`kraft_svg`), real printed serif book pages (`book_page_svg`), and a woven burlap thread-pattern bow (`#burlap`) matching the uploaded collage.

## [v110] — Skills Books Slide In From Left Starting With `Git`
- Added `@keyframes bookSlideFromLeft` (`translate3d(-75vw, 0, 0) rotate(-10deg)` → shelf settle) staggered in reverse book order (`Git` `nth-child(9)` at `0.95s` → `Python` `nth-child(1)` at `1.59s`) so each book slides onto the shelf cleanly one by one without passing through placed books.

## [v111] — Piece-by-Piece Scrapbook Loading Screen & Paper Crumple Exit
- Added `#scrapLoader` matching the reference collage:
  - Piece-by-piece entrance: top-left torn kraft paper (`0.12s`) → top-right printed book page (`0.34s`) → bottom-left printed book page (`0.56s`) → bottom-right torn kraft paper (`0.78s`) → botanical ink twigs (`0.98s`, `1.12s`) → kraft-backed paper cutout (`1.05s`) → burlap bow (`1.28s`).
  - Slow **"Portfolio"** calligraphy fade-in (`1.25s ease` starting at `1.48s`).
  - Paper crumple exit animation (`@keyframes loaderCrumple`, `0.78s`) at `2.85s` revealing the Cover page cleanly.

## [v112] — Universal Screen Fit & Zero-Collision Responsive Layout
- Made `#scrapLoader` responsive across `320px–2560px` (`max-width: 92vw`, fluid `clamp` cutout padding & calligraphy sizing).
- Fixed `.lanyard-canvas` / `.lanyard-host` on tablets (`<= 1100px`) and mobile (`<= 760px`) so it scales cleanly inside `100dvh` without colliding with the Cover intro card.
- Added safe bottom clearance (`108px`) on mobile `.sbody` so `#walker` and `.mascot-msg` never collide with section content, and triggered `fit()` cleanly on section activation.

## [v113] — Mobile Mascot Tucked & Scaled in Bottom-Right
- Scaled `#walker img` down to `clamp(30px, 8.5vw, 42px)` and `.mascot-msg` to `max-width: 106px; font-size: .74rem` at `right: 6px; bottom: 4px` on mobile (`<= 760px`), with `118px` bottom padding on `.sbody` so it never hides any content.

## [v114] — Upgraded Loading Screen Scrap Textures
- Replaced flat gradients on `#scrapLoader` with inline SVG corrugated kraft fiber texture (`kraft_svg`), real printed serif book pages (`book_page_svg`), and a woven burlap thread-pattern bow (`#burlap`) matching the uploaded collage.

## [v115] — Interactive Cover Bookshelf, Magnolia Tree & Shelf ID Card
- Replaced the right side of `#cover` with `.cover-shelf-stage` featuring a hand-illustrated **watercolor wooden 4-tier bookshelf + blooming pink magnolia tree** (`.shelf-tree-svg` + `.cover-rack`) paired with the hanging **3D Lanyard ID card** (`.shelf-lanyard`).
- Every book and shelf prop (`My story`, `Projects`, `Skills`, `Badges`, `Contact`) links directly to its section using the 3D book-flip transition, and clicking the rack itself navigates to `#story`.

## [v116] — Faster Loading Screen Render & Project Card Hover Zoom
- Replaced heavy `.sl-piece` `drop-shadow` filters with GPU-friendly `box-shadow` and tightened the `#scrapLoader` piece-by-piece cadence (`0.04s–0.68s`, crumple exit at `1.65s`) so loading elements render immediately.
- Added high-specificity `#projects .spage.in .proj:hover` (`scale(1.1) translate3d(0, -14px, 0)`, `z-index: 35`, `0s` delay) with `overflow: visible` on `#projects .fit, .grid, .sbody` so project cards zoom cleanly on hover.

## [v117] — Fast Loading, Glitch-Free Hover Zoom (Story & Projects Only) & No Skills Lift
- Sped up section entrance cadence (`0.04s–0.72s`, `.is-settled` at `820ms`, `lockTime: 920ms`) so every page and element loads quickly and smoothly.
- Removed hover/tap lift and zoom from Cover intro, Skills columns (AI / Backend / Frontend text), and Contact letter so they never lift or get stuck on hover.
- Scoped smooth, glitch-free hover zoom (`scale(1.06) translate3d(0, -8px, 0)`) exclusively to `#projects .proj` and `#story .note` with clean `0.22s` return on mouseout.
- Kept `#skills` books sliding in cleanly one by one from left starting with `Git` (`0.42s–0.90s`).

## [v116] — Faster Loading Screen Render & Project Card Hover Zoom
- Replaced heavy `.sl-piece` `drop-shadow` filters with GPU-friendly `box-shadow` and tightened the `#scrapLoader` piece-by-piece cadence (`0.04s–0.68s`, crumple exit at `1.65s`) so loading elements render immediately.
- Added high-specificity `#projects .spage.in .proj:hover` (`scale(1.1) translate3d(0, -14px, 0)`, `z-index: 35`, `0s` delay) with `overflow: visible` on `#projects .fit, .grid, .sbody` so project cards zoom cleanly on hover.

## [v117] — Fast Loading, Glitch-Free Hover Zoom (Story & Projects Only) & No Skills Lift
- Sped up section entrance cadence (`0.04s–0.72s`, `.is-settled` at `820ms`, `lockTime: 920ms`) so every page and element loads quickly and smoothly.
- Removed hover/tap lift and zoom from Cover intro, Skills columns (AI / Backend / Frontend text), and Contact letter so they never lift or get stuck on hover.
- Scoped smooth, glitch-free hover zoom (`scale(1.06) translate3d(0, -8px, 0)`) exclusively to `#projects .proj` and `#story .note` with clean `0.22s` return on mouseout.
- Kept `#skills` books sliding in cleanly one by one from left starting with `Git` (`0.42s–0.90s`).

## [v118] — Fixed Cards Staying Lifted After Mouseout
- Removed `:focus-within` from `#projects .spage.in .proj:hover` so focusing or clicking a link inside a card never leaves it stuck lifted.
- Added explicit `:not(:hover)` reset rules on `#story .spage.in .note` and `#projects .spage.in .proj` so every card drops smoothly back to `rotate(var(--r, 0deg))` (`0.28s`, `0s` delay) the instant the cursor moves out.

## [v119] — Fixed Skills `.rack` Visibility & Zero-Lift Columns
- Restored `#skills .spage.in .rack { opacity: 1; transform: none; transition: none; transition-delay: 0s; overflow: visible }` after `v117` so the 9 books visibly slide in one by one from left starting with `Git`.
- Locked `#skills .cols > div` and `:hover`/`:active` to `transform: none; box-shadow: none; background: transparent; cursor: default` so Skills text never lifts or boxes on hover.

## [v120] — Removed Bookshelf Concept From Cover
- Removed `.cover-shelf-stage`, `.cover-rack`, `.shelf-tree-svg`, and the `.cover-rack` click script from `#cover`.
- Restored the clean 2-column Cover layout with the torn-paper intro card on the left and the 3D Lanyard ID card (`#lanyardHost`) on the right.

## [v121] — Clean Vintage Wax-Seal Loading Page
- Replaced `#scrapLoader` with a fast, minimal vintage wax-seal & monogram loader (`T` rose-gold seal, `Portfolio` in *Cormorant Garamond* italic, `Tanushree P`, and animated ink progress bar) that fades out smoothly at `1.2s`.

## [v122] — Changed Home/Cover Background to Open-Journal Desk Photo
- Switched `#cover .bgi` to `var(--img) center/cover no-repeat` with a warm parchment glaze and hid `.cover-scrap` so the Cover page opens on the clean open-journal desk background.

## [v120] — Removed Bookshelf Concept From Cover
- Removed `.cover-shelf-stage`, `.cover-rack`, `.shelf-tree-svg`, and the `.cover-rack` click script from `#cover`.
- Restored the clean 2-column Cover layout with the torn-paper intro card on the left and the 3D Lanyard ID card (`#lanyardHost`) on the right.

## [v121] — Clean Vintage Wax-Seal Loading Page
- Replaced `#scrapLoader` with a fast, minimal vintage wax-seal & monogram loader (`T` rose-gold seal, `Portfolio` in *Cormorant Garamond* italic, `Tanushree P`, and animated ink progress bar) that fades out smoothly at `1.2s`.

## [v122] — Changed Home/Cover Background to Open-Journal Desk Photo
- Switched `#cover .bgi` to `var(--img) center/cover no-repeat` with a warm parchment glaze and hid `.cover-scrap` so the Cover page opens on the clean open-journal desk background.

## [v123] — Deliberate User Scroll Required (No Accidental Page Turns)
- Raised wheel accumulator threshold from `24` to `75` and touch swipe threshold from `45` to `55` so pages only turn on deliberate user scroll/swipe, never from trackpad inertia tails.

## [v124] — Clean Ruled-Parchment Scrapbook Background on Cover
- Updated `#cover .bgi` to a clean, warm ruled-parchment scrapbook background (`#f5ead2 → #ead8b4 → #dfc89c` with subtle ruled lines and sage/amber radial accents) so the intro card and 3D Lanyard ID card stand out crisply.

## [v125] — Custom Generated Scrapbook Cover Background (`cover-bg.jpg`)
- Generated a custom 16:9 warm vintage scrapbook desk background (`assets/image/cover-bg.jpg` — cream parchment center framed by pressed dried botanicals, autumn leaves, torn kraft paper, vintage script letters, and dip pen) and applied it to `#cover .bgi`.

## [v124] — Clean Ruled-Parchment Scrapbook Background on Cover
- Updated `#cover .bgi` to a clean, warm ruled-parchment scrapbook background (`#f5ead2 → #ead8b4 → #dfc89c` with subtle ruled lines and sage/amber radial accents) so the intro card and 3D Lanyard ID card stand out crisply.

## [v125] — Custom Generated Scrapbook Cover Background (`cover-bg.jpg`)
- Generated a custom 16:9 warm vintage scrapbook desk background (`assets/image/cover-bg.jpg` — cream parchment center framed by pressed dried botanicals, autumn leaves, torn kraft paper, vintage script letters, and dip pen) and applied it to `#cover .bgi`.

## [v126] — Removed ID Card & Centered Home Intro Scrap
- Removed `#lanyardHost` and `lanyard-id.js` from `#cover`.
- Centered `.cin.cin-with-id` (`grid-template-columns: 1fr; justify-items: center`) so the torn-paper `"Hi, I’m Tanushree."` intro scrap sits cleanly in the center of the Cover page.

## [v127] — Restored Full-Screen Scrapbook Style
- Restored the full-screen 3D book-flip scrapbook portfolio in `index.html`:
  - Top washi-tape navigation (`Cover`, `My story`, `Projects`, `Skills`, `Badges`, `Contact`).
  - Two-column `#cover` with torn-paper intro scrap (`Hi, I’m Tanushree.`) on the left and stacked clickable book spines on the right.
  - `#story` with 3 stacked torn-paper notes, `#projects` with 4 framed polaroid cards and category filters, `#skills` with colorful bookshelf + 3 framed stack cards, `#badges` with 4 postage stamps, `#contact` with ruled letter & form, and bottom-right mascot.

## [v128] — Scrapbook Border Collages, Full-Body Mascot & Smooth Locked Scroll
- Added corner/edge scrapbook border collages from `frames/*.webp` to `#story`, `#projects`, `#skills`, `#badges`, and `#contact`.
- Updated `#walker` to display the full-body mascot expressions (`mascot-full-cheer.png`, `mascot-full-heart.png`, `mascot-full-point.png`, `mascot-full-cool.png`, `mascot-full-think.png`) per section.
- Added a `650ms` `scrollLock` cooldown and inner-scroll edge detection so wheel/touch page flips are smooth and never double-skip.

## [v129] — Full-Perimeter Crisp Scrapbook Borders
- Enlarged and layered `frames/*.webp` (`320px–360px`) along the top, bottom, and corners of `#story`, `#projects`, `#skills`, `#badges`, and `#contact` over the solid parchment base so the scrapbook borders render crisply around the entire perimeter.

## [v130] — Full-Bleed Vintage Scrapbook Background for My Story (`story-bg.jpg`)
- Generated `assets/image/story-bg.jpg` (16:9 warm parchment center with top-left bookshelf, top-right sleeping cat & teacup, bottom-left pink peony & candle, bottom-right lantern & script) and applied it to `#story .bgi`.

## [v131] — Clickable Certificate Modal & Subtle Text Entrance Animations
- Added `#certModal` lightbox in `#badges` so clicking any of the 4 stamps opens its certificate image (`certificates/*.jpg`) and story.
- Added staggered `fadeSlideUp` CSS entrance animations for `.eyebrow`, `.sec-title`, `.sec-sub`, `.intro-scrap`, `.note`, `.proj`, `.cols > div`, `.stamp`, and `.letter` whenever a page becomes `.active`.

## [v130] — Full-Bleed Vintage Scrapbook Background for My Story (`story-bg.jpg`)
- Generated `assets/image/story-bg.jpg` (16:9 warm parchment center with top-left bookshelf, top-right sleeping cat & teacup, bottom-left pink peony & candle, bottom-right lantern & script) and applied it to `#story .bgi`.

## [v131] — Clickable Certificate Modal & Subtle Text Entrance Animations
- Added `#certModal` lightbox in `#badges` so clicking any of the 4 stamps opens its certificate image (`certificates/*.jpg`) and story.
- Added staggered `fadeSlideUp` CSS entrance animations for `.eyebrow`, `.sec-title`, `.sec-sub`, `.intro-scrap`, `.note`, `.proj`, `.cols > div`, `.stamp`, and `.letter` whenever a page becomes `.active`.

## [v132] — Full-Bleed Vintage Scrapbook Backgrounds for All Pages
- Generated dedicated 16:9 full-bleed vintage scrapbook backgrounds (`projects-bg.jpg`, `skills-bg.jpg`, `badges-bg.jpg`, `contact-bg.jpg`) and applied them to `#projects .bgi`, `#skills .bgi`, `#badges .bgi`, and `#contact .bgi` in `index.html`.

## [v133] — Enhanced Card Hover Zoom on Story & Project Cards
- Enhanced `.note:hover` (`#story`) to `scale(1.05) translateY(-4px)` and `.proj:hover` (`#projects`) to `scale(1.06) translateY(-6px)` with `z-index: 10` and deeper shadow for a crisp zoom-in effect.

## [v134] — Removed Project Filter Buttons & Bottom Stats Bar
- Removed `.proj-filters` (`All`, `AI & RAG`, `IoT & ML`, `Web & Safety`) and `.proj-foot` (`4 featured`, `2 RAG & LLM`, `∞ ideas`, `See all on GitHub →`) from `#projects` in `index.html`.

## [v135] — Unboxed Skill Columns in Skills Section
- Removed the border, background box, and shadow from `.cols > div` in `#skills` so the skill columns sit directly on the parchment.

## [v136] — Per-Page Entrance Animations
- Added staggered per-page entrance animations in `index.html`:
  - **Cover**: `.book-spine` spines slide in from the right.
  - **My story & Projects**: staggered `fadeSlideUp` on notes and project cards.
  - **Skills**: `.s-book` shelf books slide in one by one (`bookSlideIn`), followed by `.cols > div`.
  - **Badges**: `.stamp` postage stamps pop in (`stampPop`).
  - **Contact**: `.letter` rises in smoothly.

## [v137] — Books Jump on Hover in Skills Section
- Added `.s-book:hover` (`translateY(-14px) scale(1.04)`) with smooth transition so each book on the Skills shelf jumps up on hover.

## [v138] — Smoky Text Reveal & Hover Effects Across All Pages
- Added `@keyframes smokyReveal` (`blur(9px)` → sharp, subtle `letter-spacing` settle) to headings, subtitles, notes, project descriptions, skill items, and letter paragraphs on every `.page.active`.
- Added matching hover effects on `.sec-title:hover` (subtle lift & warm shadow) and `.cols li:hover` (gentle slide-right).

## [v139] — Added Resume Button on Home Page
- Added a **View Resume** button (`resume.pdf`, opens in a new tab) next to **Open the book** inside `#cover .intro-scrap` in `index.html`.

## [v138] — Smoky Text Reveal & Hover Effects Across All Pages
- Added `@keyframes smokyReveal` (`blur(9px)` → sharp, subtle `letter-spacing` settle) to headings, subtitles, notes, project descriptions, skill items, and letter paragraphs on every `.page.active`.
- Added matching hover effects on `.sec-title:hover` (subtle lift & warm shadow) and `.cols li:hover` (gentle slide-right).

## [v139] — Added Resume Button on Home Page
- Added a **View Resume** button (`resume.pdf`, opens in a new tab) next to **Open the book** inside `#cover .intro-scrap` in `index.html`.

## [v140] — Updated Cover Page Background (`cover-bg.jpg`)
- Generated a new 16:9 flat-lay antique cream-parchment scrapbook desk background (`assets/image/cover-bg.jpg`) with pressed dried roses, autumn leaves, torn kraft paper, vintage script letters, striped washi tape, and a brass pocket watch.

## [v141] — Added "just a girl learning and unlearning" Subtitle on Cover
- Added `just a girl learning and unlearning` in smaller rose-tinted text on its own line above the bio in `#cover .intro-scrap` in `index.html`.

## [v142] — Replaced Cover Right-Side Book Spines with Polaroid Frame
- Replaced `.cover-books` stacked book spines on the right side of `#cover` with a tilted Polaroid frame featuring `mascot-full-cheer.png` and `"Tanushree P · AI & Full-Stack Developer"`.

## [v143] — Story-Style Narrative on Cover Page (No Tech Terms)
- Replaced tech-specific copy in `#cover .intro-scrap` and the Polaroid caption with a warm, story-like narrative (`"just a girl learning and unlearning"` + `"Every page here holds a piece of my journey..."` and `"a little scrapbook of my journey"`).

## [v144] — Staggered One-by-One Card Entrance in My Story
- Updated `#story .note` entrance delays (`0.2s`, `0.55s`, `0.9s`) so each story card arrives clearly one by one.

## [v140] — Updated Cover Page Background (`cover-bg.jpg`)
- Generated a new 16:9 flat-lay antique cream-parchment scrapbook desk background (`assets/image/cover-bg.jpg`) with pressed dried roses, autumn leaves, torn kraft paper, vintage script letters, striped washi tape, and a brass pocket watch.

## [v141] — Added "just a girl learning and unlearning" Subtitle on Cover
- Added `just a girl learning and unlearning` in smaller rose-tinted text on its own line above the bio in `#cover .intro-scrap` in `index.html`.

## [v142] — Replaced Cover Right-Side Book Spines with Polaroid Frame
- Replaced `.cover-books` stacked book spines on the right side of `#cover` with a tilted Polaroid frame featuring `mascot-full-cheer.png` and `"Tanushree P · AI & Full-Stack Developer"`.

## [v143] — Story-Style Narrative on Cover Page (No Tech Terms)
- Replaced tech-specific copy in `#cover .intro-scrap` and the Polaroid caption with a warm, story-like narrative (`"just a girl learning and unlearning"` + `"Every page here holds a piece of my journey..."` and `"a little scrapbook of my journey"`).

## [v144] — Staggered One-by-One Card Entrance in My Story
- Updated `#story .note` entrance delays (`0.2s`, `0.55s`, `0.9s`) so each story card arrives clearly one by one.

## [v145] — Updated Cover Scrap & Removed Right-Side Image
- Removed the right-side Polaroid image from `#cover` and centered `.cin` (`grid-template-columns: 1fr; justify-items: center`).
- Restyled `.intro-scrap` with a ruled-parchment texture and double-framed vintage border.

## [v146] — Pronounced One-by-One Card Entrance in My Story
- Set `#story .note { opacity: 0 }` when inactive and staggered `.page.active .note` delays (`0.2s`, `0.75s`, `1.3s`) so each story card visibly appears one by one on every visit.

## [v145] — Updated Cover Scrap & Removed Right-Side Image
- Removed the right-side Polaroid image from `#cover` and centered `.cin` (`grid-template-columns: 1fr; justify-items: center`).
- Restyled `.intro-scrap` with a ruled-parchment texture and double-framed vintage border.

## [v146] — Pronounced One-by-One Card Entrance in My Story
- Set `#story .note { opacity: 0 }` when inactive and staggered `.page.active .note` delays (`0.2s`, `0.75s`, `1.3s`) so each story card visibly appears one by one on every visit.

## [v147] — Stacked Overlapping Note Cards in My Story
- Changed `.story-stack` to overlap `.note` cards (`margin-top: -12px`, `z-index: 1..3`) so they appear stacked one after the other as they animate in.

## [v148] — New Lace & Lavender Cover Background (`cover-bg.jpg`)
- Generated a new 16:9 warm vintage scrapbook background (`assets/image/cover-bg.jpg`) with lace doily corners, dried lavender, antique postage stamps, and a brass key.

## [v149] — Magical One-by-One Cover Text Reveal
- Staggered `#cover.active .intro-scrap` elements (`eyebrow` at `0.15s`, `h1` at `0.45s`, `just a girl learning and unlearning` at `0.75s`, bio `p` at `1.0s`, and action buttons at `1.3s`) with `smokyReveal`.

## [v150] — Borderless Cover Intro Directly on Parchment
- Removed the border, outline, background box, shadow, and top tape from `#cover .intro-scrap` so the Cover text and buttons float cleanly on the parchment background.

## [v151] — Fixed Initial Mascot Message on Cover Page
- Changed the initial `#mascotMsg` text in HTML from `"Always learning..."` to `"Welcome to my scrapbook!"` so the Cover page always displays the matching greeting on load.

## [v152] — Shifted Page Content Higher Across All Pages
- Updated `.page` to `justify-content: flex-start; padding: 64px 24px 28px;` so the Cover and all inner pages sit higher toward the top.

## [v153] — Centered Page Content & Cover Buttons
- Restored `justify-content: center` on `.page` with `padding: 62px 24px 24px` and centered the Cover action buttons (`justify-content: center`).

## [v154] — Distinct Mascot Expression for Story vs Contact
- Updated `MASCOT_IMGS` in `index.html` so `#story` uses `mascot-full-think.png` while `#contact` keeps `mascot-full-heart.png`.

## [v155] — Compact Responsive Layout for All Screens
- Added compact spacing for shorter desktop viewports (`max-height: 760px`) and mobile/tablet screens (`max-width: 900px`): tighter washi-nav tabs, compact notes/letter padding, and a tucked `56px` mascot on mobile so content never overlaps.

## [v156] — Mobile-First Responsive Breakpoints
- Switched responsive media queries in `index.html` to mobile-first (`@media (min-width: 901px)` for desktop multi-column grids, centered pages, and `96px` mascot).

## [v157] — Fixed Browser Tab Favicon Path
- Updated `<link rel="icon">` in `index.html` to `assets/image/favicon.png` so the tab icon loads alongside `Tanushree | Portfolio`.

## [v158] — Cache-Busted Background Images & Parchment Fallback
- Added `?v=158` cache-busting query strings and `#ead8b4` parchment fallback to all `.bgi` background images in `index.html` so deployed CDN/browser caches load the latest `cover-bg.jpg` and section backgrounds immediately.

## [v159] — Added Spacing Between My Story Cards
- Changed `.note + .note` from `margin-top: -12px` to `margin-top: 14px` in `index.html` for clean spacing between the 3 story cards.

## [v160] — Updated Cover Page Background (`cover-bg.jpg?v=160`)
- Generated a new 16:9 warm vintage scrapbook background (`assets/image/cover-bg.jpg`) with pressed wildflowers, golden autumn leaves, and vintage open-book corners, and bumped the cache-buster to `?v=160`.

## [v161] — Elevated Cover Page Elegance
- Added a delicate double-hairline gold bookplate frame (`#cover::before`) around the Cover page.
- Enlarged `#cover .intro-scrap h1` (`clamp(2.8rem, 5.5vw, 4rem)`) with warm shadow, refined `.eyebrow` spacing, and added `1px solid #c9a66b` hairline borders to the Cover buttons.

## [v162] — New Rose Garland & Pocket Watch Cover Background (`cover-bg.jpg?v=162`)
- Generated a new 16:9 warm vintage scrapbook background (`assets/image/cover-bg.jpg`) with vintage rose garlands, dried eucalyptus, a porcelain teacup, and an antique pocket watch, and bumped the cache-buster to `?v=162`.

## [v163] — Strict Manual-Only Scroll Guard
- Added a `180ms` `wheelAcc` decay timer, `Math.abs(e.deltaY) >= 12` inertia filter, and raised the wheel threshold to `90` so pages only turn on deliberate manual scroll.

## [v164] — Crisp Cover Background Matching Other Pages
- Removed the radial-gradient wash from `#cover .bgi` so `cover-bg.jpg` renders crisply at full contrast, matching `#story`, `#projects`, `#skills`, `#badges`, and `#contact`.

## [v163] — Strict Manual-Only Scroll Guard
- Added a `180ms` `wheelAcc` decay timer, `Math.abs(e.deltaY) >= 12` inertia filter, and raised the wheel threshold to `90` so pages only turn on deliberate manual scroll.

## [v164] — Crisp Cover Background Matching Other Pages
- Removed the radial-gradient wash from `#cover .bgi` so `cover-bg.jpg` renders crisply at full contrast, matching `#story`, `#projects`, `#skills`, `#badges`, and `#contact`.
