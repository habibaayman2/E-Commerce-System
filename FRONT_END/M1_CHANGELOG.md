# M1 Correction Log

This log records changes made to the supplied M1 package. Changes are limited to the official Front-End Phase 1 plan, the supplied Figma CSS exports, and the inspected Light/Dark Figma frames.

| File | Change | Basis |
|---|---|---|
| `css/variables.css` | Added a separate `--color-accent-icon: #FEA500`; retained `--color-accent: #FFA600` for accent text. | The supplied Light and Dark Figma CSS exports use `#FEA500` for vector/icon fills and `#FFA600` for label text. |
| `css/variables.css` | Corrected `--color-text-secondary`: Light `#1D1D1D`, Dark `#B6B6B6`; added Dark `--color-text-service: #ECECEC`. | Direct color declarations in the supplied Light and Dark Figma CSS exports. |
| `css/variables.css` | Corrected heading font-family from `Roslindale Deck Narrow` to `Roslindale`. | Figma design context identifies the family as Roslindale and the style as Deck Narrow Bold. |
| `css/variables.css` + `js/components/navbar.js` | Tokenized the Landing CTA width and height (99 × 42) and app/mobile navbar control geometry. | Landing CTA geometry is in the Figma metadata; app/mobile geometry is explicitly marked provisional because those variants are not in Figma. |
| `js/components/navbar.js` | Fixed app links to `about.html` and `about.html#contact` rather than the non-existent `pages/about.html`. | The official plan lists `about.html` at the project root. |
| `js/components/navbar.js` | Removed the duplicate `window` cart event listener; the component now listens once for `cart:updated` on `document`. | The official plan specifies `document.dispatchEvent(new CustomEvent('cart:updated'))`. |
| `js/components/navbar.js` | Added a mount guard, cart-listener guard, and `matchMedia` compatibility fallback. | Prevents duplicate mounting/listeners and avoids assuming only the newer MediaQueryList API exists. |
| `css/base.css` | Replaced repeated focus-ring, input-ring, textarea, and visually-hidden dimensions with shared tokens. | Keeps shared component values centralized in `variables.css`, as required by the consistency rules. |
| `STYLE_GUIDE.md` | Condensed to a concise implementation guide and aligned examples with the project folder layout and navbar contract. | M1 deliverable in the official plan: one-page Style Guide. |
| `specs/tokens.md` | Placed token documentation in the required `specs/` directory and updated the verified/provisional distinctions. | Official project structure and mandatory token documentation process. |

## Not changed intentionally

- Roslindale font files were not fabricated or replaced with a supposedly exact font. The CSS fallback remains provisional until the team obtains the licensed font or the TA approves a substitute.
- Hover, active, focus, disabled, input, app-navbar, and mobile-navbar behavior are not represented as Figma-verified design values; they remain marked provisional.
- No Landing Page sections outside M1 ownership were implemented or visually redesigned.

| `STYLE_GUIDE.md` + `M1_AUDIT_REPORT.md` | Aligned the `!important` policy with the actual `[hidden]` and reduced-motion rules; clarified that `Cart.count()` and the `cart:updated` document event are an M1↔M10 contract awaiting M10 confirmation and integration testing. | Direct inspection of `css/base.css` and `js/components/navbar.js`; M10 implementation is outside this package. |


## Figma precision pass — 2026-12-04

- Replaced rounded navbar metrics with the exact Figma Dev Mode values: 25.408px line height, -0.4419px letter spacing, and 52.064px link gap.
- Added a dedicated navbar CTA text line-height token so its text metrics match Figma without changing the general button system.
- Updated `specs/tokens.md` and `STYLE_GUIDE.md` to use the exact decimal values.
