# M2 Changelog — Hero Section, Theme Controller & Landing Scaffold

**Date:** December 4, 2026
**Status:** Phase 1 & 2 Core Deliverables Completed (Pending M6 Sync & Final Assembly)

---

## Added

* **`specs/hero.md`**: Documented exact Figma Dev Mode measurements, coordinates (`top`, `left`, `width`, `height`), typography tokens, overlay opacity (`58%`), and electronics e-commerce copy replacements.
* **`css/sections/hero.css`**:
  * Built the Hero layout (`1280px × 785px`) using M1's design tokens (`css/variables.css`) and section-scoped custom properties with zero hard-coded colors or font sizes.
  * Configured the dark overlay (`rgba(0, 0, 0, 0.58)`), centered serif headline (`top: 337px`, `left: 119px`, `width: 1042px`), subtitle (`top: 398px`, `left: 159px`, `width: 961px`), and smooth-scroll down arrow (`23px × 23px` at `top: 728px`, `left: 629px`).
  * Added responsive fallback styles for viewports below `1280px`.
* **`js/theme.js`**:
  * Implemented global Light/Dark theme switching by toggling `data-theme="light" | "dark"` on `<html>` (`document.documentElement`).
  * Added `localStorage` persistence (`electra-theme`) so user preference carries across all 7 pages without theme flicker on reload.
  * Injected a non-intrusive floating toggle button (`position: fixed`, `bottom: 24px`, `right: 24px`) outside the `1280px` page flow to preserve Figma QA overlay geometry.
* **`index.html`**:
  * Created the main landing page scaffold (`1280px` container, `4888px` target height) linking M1's core stylesheets (`variables.css`, `base.css`, `components.css`) and all section stylesheets.
  * Mounted M1's landing navbar via `<div data-navbar data-variant="landing" data-current="home"></div>`.
  * Prepared semantic `<section>` placeholders (`#about`, `#gallery`, `#services`, `#faq`, `#testimonials`, `#areas`, `#cta`, `#footer`) for M3–M7 integration.
* **`assets/img/hero/hero-bg.jpg`**: Added dark minimalist tech setup background cropped to exact `1280px × 785px` dimensions.

---


## Pending (Next Phases)

* **Phase 2/3 — "Find Your Store" Progress Bar:** Coordinate with M6 (`areas.js` / `areas.css`) to implement the horizontal track, active progress indicator, and `"Find Your Store"` label beneath the Service Areas slider.
* **Phase 4 — Final Assembly:** Integrate completed sections from M3–M7 into `index.html` and verify exact `1280px × 4888px` total page dimensions across Light and Dark themes.
* **Phase 6 — Documentation & Deployment:** Finalize `README.md` with screenshots and team credits, and deploy the live site to GitHub Pages.
