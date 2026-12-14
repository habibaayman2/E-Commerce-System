# Electronics E-Commerce — Front-End Style Guide

**Owner:** M1 · **Stack:** HTML, CSS, Vanilla JavaScript · **Themes:** Light + Dark

## 1. Required setup

Load styles in this order on every page:

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=EB+Garamond&family=Manrope:wght@400;500;600;700&family=Old+Standard+TT&family=Playfair+Display+SC&family=Playfair+Display:wght@700&family=Raleway:wght@400;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="css/variables.css">
<link rel="stylesheet" href="css/base.css">
```

Internal pages inside `pages/` use `../css/variables.css` and `../css/base.css`. Load the shared navbar script after its mount element.

```html
<header data-navbar data-variant="landing" data-logo-text="TechNest" data-cta-label="Shop Now"></header>
<script src="js/components/navbar.js"></script>
```

```html
<header data-navbar data-variant="app" data-base-path="../" data-current="products"></header>
<script src="../js/components/navbar.js"></script>
```

## 2. Color palette and themes

Use these shared colors through the matching CSS variables; do not copy HEX values into section stylesheets.

| Purpose | Light | Dark | Token |
|---|---|---|---|
| Page background | `#F7F7F7` | `#23262D` | `--color-background` |
| Primary text / headings | `#1D1D1D` | `#FFFFFF` | `--color-text-primary` |
| Body text | `#1D1D1D` | `#F5F5F5` | `--color-text-body` |
| Secondary text | `#1D1D1D` | `#B6B6B6` | `--color-text-secondary` |
| Services text | `#1D1D1D`* | `#ECECEC` | `--color-text-service` |
| Gold text / labels | `#FFA600` | `#FFA600` | `--color-accent` |
| Gold icons | `#FEA500` | `#FEA500` | `--color-accent-icon` |
| Soft gold | `#FFC964` | `#FFC964` | `--color-accent-soft` |
| Text on images | `#FFFFFF` | `#FFFFFF` | `--color-text-on-image` |
| Subtle surface | `rgba(120,120,120,.09)` | `rgba(255,255,255,.09)` | `--color-surface-subtle` |
| Card surface | `rgba(29,29,29,.03)` | `rgba(255,255,255,.24)` | `--color-surface-card` |
| CTA surface | `rgba(29,29,29,.10)` | `rgba(255,255,255,.10)` | `--color-surface-cta` |
| Main divider | `#1D1D1D` | `#FFFFFF` | `--color-line` |
| Error | `#C62828` | `#FF8A80` | `--color-danger` |

*The Light services value is a provisional alias of primary text, not a separately confirmed Figma value. Values and confidence labels are documented in `specs/tokens.md`.

- Use `var(--...)` from `css/variables.css`; do not add ad-hoc HEX colors, font sizes, or fixed spacing values in section CSS.
- Theme switching is controlled by `data-theme="dark"` on `<html>`. Dark-theme overrides belong only in `variables.css`.
- Gold text/labels use `--color-accent`; Figma gold icon fills use `--color-accent-icon`.
- Values marked **Provisional** or **Pending Verification** in `specs/tokens.md` are not confirmed Figma specifications. Do not describe them as exact.

## 3. Typography

| Role | Token | Typeface |
|---|---|---|
| Landing headings | `--font-heading` | Roslindale Deck Narrow Bold (licensed font file required; fallback is provisional) |
| Body and buttons | `--font-body` | Manrope |
| Section labels | `--font-label` | Raleway |
| Navbar links | `--font-nav` | EB Garamond |
| Logo | `--font-logo` | Playfair Display SC |
| Badge caption | `--font-badge` | Old Standard TT |

Use semantic heading order (`h1`, then `h2`, etc.). Do not choose a heading element only for its visual size.

## 4. Shared components

**Buttons:** `.btn btn--primary` for the theme-aware primary action; `.btn btn--light` for white-on-image actions; `.btn btn--secondary` is a provisional team-designed outline style.

**Forms:** use `.label`, `.input`, `.textarea`, and `.select`. Connect each label with `for` and the control `id`; use `aria-invalid="true"` for validation errors. Input styling is team-designed because the supplied Landing Page has no form controls.

**Containers:** wrap page content in `.container`. Its maximum width is the project frame width; section-specific grid and vertical spacing belong in the owning section stylesheet and its `specs/<section>.md`.

**Cards:** no universal card component is defined by M1. Section owners create their own BEM block and use `--color-surface-card`, `--color-text-primary`, `--radius-md` (only where appropriate), and `--shadow-sm` / `--shadow-md`. Match the radius and shadow to the relevant Figma element; do not apply one card style globally. `--shadow-md` is provisional for internal-page hover use.

## 5. Navbar contract

- `data-variant="landing"`: transparent navbar over the Hero, five Figma links, and CTA; no cart icon. Keep the Figma desktop geometry in the token file. The verified link metrics are EB Garamond Regular 22px / 25.408px, letter spacing -0.4419px, with a 52.064px gap. The CTA uses Manrope SemiBold 15px / 25.408px, letter spacing -0.4419px, and a 99 × 42px frame.
- `data-variant="app"`: internal-page navbar with cart icon and count. The navbar reads `Cart.count()` when that API is available and refreshes on the `cart:updated` event listened for on `document`. **Integration contract for M10 to confirm before merge:** expose `Cart.count()` and dispatch `document.dispatchEvent(new CustomEvent('cart:updated'))` after every cart mutation. This is the interface expected by M1; it is not evidence that M10 has implemented or tested it.
- `data-base-path="../"` is required for pages stored in `pages/`. `data-current` accepts the active app link key.
- Do not add the theme toggle to the navbar; M2 owns the fixed theme control.

## 6. CSS and JavaScript rules

- Use BEM: `.block__element--modifier`; each member owns their section prefix and files.
- Vanilla JavaScript only. Avoid globals except for the proposed shared cart API, `Cart`; M10 must confirm that `Cart.count()` is the agreed public interface before integration.
- Sections communicate with custom events, not by directly editing another section's DOM.
- Do not add dark-theme rules to section stylesheets. In shared CSS, reserve `!important` for the `[hidden]` accessibility/state rule and the `prefers-reduced-motion` overrides in `base.css`; do not use it in ordinary component or layout declarations.
- Keep keyboard focus visible, use descriptive link/button names, and provide meaningful image `alt` text.

## 7. Before a Pull Request

- [ ] Check Light and Dark themes.
- [ ] Compare Landing sections against Figma; preserve exact dimensions and crop replacement images rather than stretching them.
- [ ] Use tokens; document new required values in an issue for M1 and in the section spec.
- [ ] Confirm responsive behavior and keyboard operation.
- [ ] Check browser console for errors.
