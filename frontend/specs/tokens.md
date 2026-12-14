# Design Tokens – Figma Specification

Source file inspected: the team copy of "Premium Stays website Template" (file key `tkzoMGu5xXRS060BYM1E4O`), frames **Dark Theme** (`5:14`) and **Light theme** (`5:412`), both **1280 × 4888**.
Inspection method: Figma MCP design context/metadata plus the two Figma-exported CSS reference files supplied in `Project.zip` (`Light Theme css code.txt` and `Dark Theme css code.txt`). The file has **no Figma variables or styles**, so values are read from individual layers/exported styles rather than a shared token library.

Status legend

| Status | Meaning |
|---|---|
| **Verified** | Read directly from a Figma node |
| **Pending Verification** | Not readable from Figma, or needs a team/instructor decision |
| **Provisional** | Chosen by M1 because Figma has no such element (hover, inputs, internal-page navbar). Not a Figma value |

Items marked ⚠ need action. The summary is at the end.

---

## 1. Light Theme Tokens

| CSS variable | Value | Status | Figma source |
|---|---|---|---|
| `--color-background` | `#F7F7F7` | Verified | Frame "Light theme" fill |
| `--color-text-primary` | `#1D1D1D` | Verified | Section headings, FAQ questions |
| `--color-text-service` | `var(--color-text-primary)` | Provisional | Light-theme service text follows primary text; no separate Light value was identified in the export |
| `--color-text-body` | `#1D1D1D` | Verified | About paragraph, service text |
| `--color-text-secondary` | `#1D1D1D` | Verified | FAQ answer text in Light export |
| `--color-text-muted` | `rgba(29,29,29,0.56)` | Verified | "Find your location" (`#1D1D1D` @ 56%) |
| `--color-text-location` | `#9E9D9D` | Verified | Large location name "Chuo-dori" |
| `--color-accent` | `#FFA600` | Verified | Gold section-label text ("About Us", "Our Services") |
| `--color-accent-icon` | `#FEA500` | Verified | Gold vector/icon fills in exported Figma CSS |
| `--color-accent-soft` | `#FFC964` | Verified | About badge gold frame |
| `--color-surface-subtle` | `rgba(120,120,120,0.09)` | Verified | FAQ row fill |
| `--color-surface-card` | `rgba(29,29,29,0.03)` | Verified | Testimonial card fill |
| `--color-surface-cta` | `rgba(29,29,29,0.10)` | Verified | CTA box fill |
| `--color-surface-footer` | `#FFFFFF` | Verified | Footer upper area |
| `--color-surface-footer-bar` | `#23262D` | Verified | Footer copyright bar |
| `--color-text-footer` | `#393C42` | Verified | Footer links |
| `--color-text-footer-bar` | `#CFCFCF` | Verified | Copyright text |
| `--color-text-on-image` | `#FFFFFF` | Verified | Navbar and hero text |
| `--color-line` | `#1D1D1D` | Verified | Slider line |
| `--color-line-on-image` | `rgba(255,255,255,0.14)` | Verified | Navbar divider |
| `--color-overlay-image` | `rgba(0,0,0,0.58)` | Verified | Hero image overlay |
| `--color-on-accent` | `#1D1D1D` | Provisional | Text on gold cart badge |
| `--color-focus` | `#FFA600` | Provisional | Focus ring reuses accent |
| `--color-danger` | `#C62828` | Provisional | Form errors |

## 2. Dark Theme Tokens

Only differences from Light are overridden under `[data-theme="dark"]`.

| CSS variable | Value | Status | Figma source |
|---|---|---|---|
| `--color-background` | `#23262D` | Verified | Frame "Dark Theme" fill |
| `--color-text-primary` | `#FFFFFF` | Verified | Most headings |
| `--color-text-service` | `#ECECEC` | Verified | Services headings and descriptions |
| `--color-text-secondary` | `#B6B6B6` | Verified | FAQ answer text in Dark export |
| `--color-text-body` | `#F5F5F5` | Verified | About paragraph |
| `--color-text-location` | `#FFFFFF` | Verified | Large location name |
| `--color-text-muted` | `rgba(255,255,255,0.56)` | Verified | "Find your location" |
| `--color-surface-subtle` | `rgba(255,255,255,0.09)` | Verified | FAQ row |
| `--color-surface-card` | `rgba(255,255,255,0.24)` | Verified | Testimonial card |
| `--color-surface-cta` | `rgba(255,255,255,0.10)` | Verified | CTA box |
| `--color-line` | `#FFFFFF` | Verified | Slider line |
| `--color-danger` | `#FF8A80` | Provisional | Form errors |

Not overridden (identical in both themes, Verified): `--color-accent`, `--color-accent-icon`, `--color-accent-soft`, footer colors, `--color-text-on-image`, `--color-line-on-image`, `--color-overlay-image`. `--color-text-secondary` differs by theme: Light `#1D1D1D`, Dark `#B6B6B6`.

Dark theme uses three near-white text values in different places: `#FFFFFF` (headings, gallery titles, testimonials), `#F5F5F5` (About paragraph) and `#ECECEC` (service titles and descriptions). All three now have distinct tokens; M4 should use `--color-text-service` for the services text.

## 3. Typography

### Font families

| Role | Figma family | Status | Notes |
|---|---|---|---|
| Logo | Playfair Display SC, Regular | Verified | Available on Google Fonts |
| Navbar links | EB Garamond, Regular | Verified | Available on Google Fonts |
| Body, buttons | Manrope (Regular, Medium, SemiBold, Bold) | Verified | Available on Google Fonts |
| Section labels, testimonial text | Raleway | Verified | Available on Google Fonts |
| About badge caption | Old Standard TT, Regular | Verified | Available on Google Fonts |
| Headings | **Roslindale, style "Deck Narrow Bold"** | Verified in Figma ⚠ | Commercial typeface, **not** on Google Fonts and not bundled. Fallback `Playfair Display` is **Provisional** |

The team plan guessed "Playfair Display for headings". That is **not** what Figma uses for headings: it uses Roslindale Deck Narrow Bold. Playfair Display SC is used only for the logo. Manrope is confirmed for body text.

⚠ Decision needed from M2/TA: either obtain a license or font files for Roslindale, or accept a substitute. Layout widths of headings will differ with a substitute, so the page cannot be a pixel match until this is settled.

### Sizes, weights, line heights, letter spacing (all Verified unless noted)

| Token | Size | Line height | Letter spacing | Weight | Used for |
|---|---|---|---|---|---|
| `--font-size-h1` | 42px | 30px (`--line-height-hero-title`) | 1px | 700 | Hero title |
| `--font-size-h2` | 28px | 42px (About) or 31.4px (CTA-area title) | -0.55px (About) | 700 | Section titles |
| `--font-size-h3` | 26px | 31.4px | 0 | 700 | "What our clients say" |
| `--font-size-h4` | 20px | 31.4px | 0 | 700 | Gallery titles |
| `--font-size-h5` | 16px | 31.4px | 0 | 700 | Service titles |
| `--font-size-subtitle` | 21px | 38.5px | 1px | 500 | Hero subtitle (Manrope) |
| `--font-size-body` | 16px | 31.4px | 0 | 400 | Body (Manrope) |
| `--font-size-body-sm` | 13px | 22px | 0 | 400 | FAQ answer |
| `--font-size-caption` | 10px | 19px | 0 | 400 | Service descriptions |
| `--font-size-label` | 17px | 31.4px | 3px | 400 | Gold section label (Raleway) |
| `--font-size-button` | 15px | 25.408px (navbar; general button box uses 26px) | -0.4419px (navbar button), 0 (CTA button) | 600 | Buttons |
| `--font-size-nav` | 22px | 25.408px | -0.4419px | 400 | Navbar links |
| `--font-size-logo` | 40px | auto | 0 | 400 | Logo |

Other observed text styles (not tokenized, for section owners): FAQ question Manrope Medium 15/31.4; testimonial name Manrope Bold 24.83/27.8; testimonial body Raleway 14.41/30; gallery and area titles Roslindale 20 and 48; footer links Manrope 16 (`#393C42`), footer heading Manrope Bold 16, copyright Manrope 20.

Text case: many headings use Figma "Title Case" (capitalize) and the hero subtitle too. Not applied globally. Owners apply `text-transform` per element if needed.

Provisional: `--font-size-logo-mobile` 28px, `--font-size-badge` 12px, `--line-height-h1` 1.25 (generic h1 for internal pages, because the verified 30px line height only suits a one-line hero).

Body `--line-height-body` is stored as `1.9625` (equals 31.4px at 16px) so that it scales with smaller text.

## 4. Spacing

Figma has no spacing tokens. Observed values:

| Value | Where | Status |
|---|---|---|
| 59px | Navbar left and right margin; logo x and button right edge | Verified |
| 8px / 16px | Navbar button vertical / horizontal padding | Verified |
| 24px | Gap inside navbar button frame | Verified |
| 52.064px | Gap between navbar links | Verified |
| 20px | Gap between FAQ rows (72px pitch, 52px height) | Verified |
| 38px | Gap between gallery images (292px pitch, 254px width) | Verified |
| 70–83px | Section left margins (varies by section) | Verified (inconsistent in Figma) |
| 1280px | Frame width | Verified |

The scale `--space-1` … `--space-20` (4, 8, 12, 16, 20, 24, 32, 40, 52, 64, 80) is **Provisional**: it is a project convention built from the observed values. `--container-padding-inline` (`clamp(16px, 6.25vw, 80px)`) is **Provisional**; it gives 80px at 1280px.

⚠ Exact vertical section padding is not tokenized. Each section owner records it in their own spec.

## 5. Border Radiuses

| Token | Value | Status | Used by |
|---|---|---|---|
| `--radius-none` | 0 | Verified | Buttons, gallery images, FAQ rows, testimonial cards, About badge |
| `--radius-md` | 10px | Verified | CTA box |
| `--radius-circle` | 50% | Verified | Avatars, circular social icons (shape is a circle) |
| `--radius-full` | 9999px | Verified shape | Active slider dot (37 × 11, radius 5.5px) and the Google icon button on testimonial cards (43 × 43, radius 21.5px) |

Figma gives pixel radii for the dot and the icon button. `9999px` produces the same pill/circle shape at any size.

## 6. Shadows

| Token | Value | Status | Used by |
|---|---|---|---|
| `--shadow-sm` | `0 8px 8px rgba(0,0,0,0.08)` | Verified | Testimonial avatars (same in both themes) |
| `--shadow-md` | `0 12px 24px rgba(0,0,0,0.12)` | Provisional | Hover on internal-page cards |

No other shadows exist in the Figma file.

## 7. Buttons

| Property | Value | Status |
|---|---|---|
| Padding | 8px vertical, 16px horizontal | Verified |
| Radius | 0 | Verified |
| Text | Manrope SemiBold 15px, line height 25.408px | Verified |
| Navbar button ("Book Now") | 99 × 42; fill `#FFFFFF`; text `#23262D`; letter spacing -0.4419px; same in both themes | Verified |
| CTA button, Light | fill `#1D1D1D`; text `#FFFFFF`; 350 × 42 | Verified |
| CTA button, Dark | fill `#FFFFFF`; text `#000000`; 350 × 42 | Verified |
| Stroke | Defined but hidden | Verified |
| Hover, active, focus, disabled states | Not in Figma | **Pending Verification** |

Mapping to code: `.btn--light` = navbar button, `.btn--primary` = CTA button (theme-aware), `.btn--secondary` = outline button (**Provisional**, not in Figma).

Provisional state values: hover `#393C42` (Light primary) / `#ECECEC` (Dark primary and light button); active `#000000` / `#CFCFCF`; disabled opacity 0.5; focus ring `#FFA600` 2px. All reuse colors from the Figma palette, but the state behavior itself is not from Figma.

## 8. Inputs

The Figma landing page contains **no input, textarea or select**.

| Property | Status |
|---|---|
| Every input token (`--input-*`) | **Provisional** (Pending Verification: no Figma reference exists) |

Provisional design: sharp corners to match buttons, 12px / 16px padding, 1px border at 24% of text color, gold focus border `#FFA600`, danger border for `aria-invalid="true"`. Internal pages are team-designed per the project brief, so no Figma verification is possible.

## 9. Navbar Specifications

### Landing navbar (Figma, Verified; identical in Light and Dark)

| Element | Position (x, y) | Size | Style |
|---|---|---|---|
| Frame | 0, 0 | 1280 wide | Transparent over hero image (1280 × 785, black overlay 58%) |
| Logo | 59, 45 | 111 × 53 | Playfair Display SC 40px, `#FFFFFF`, line height auto |
| Links group | 295, 58 | 563.256 × 26 | Horizontal, gap 52.064px |
| Link: Home | 295, 58 | 54 × 26 | EB Garamond 22/25.408, -0.4419px, `#FFFFFF` |
| Link: Services | 401.06, 58 | 63 × 26 | same |
| Link: About us | 516.13, 58 | 76 × 26 | same |
| Link: Contact us | 644.19, 58 | 89 × 26 | same |
| Link: Location | 785.26, 58 | 73 × 26 | same |
| CTA button | 1122, 54 | 99 × 42 | See Buttons section |
| Divider line | 59, 134 | 1162 × 1 | `#FFFFFF` at 14% opacity |
| Cart icon | none | | Not present in Figma |
| Theme toggle | none | | Not present in Figma |

Code tokens: `--navbar-gutter` 59px, `--navbar-logo-top` 45px, `--navbar-links-left` 295px, `--navbar-links-top` 58px, `--navbar-link-gap` 52.064px, `--navbar-cta-top` 54px, `--navbar-cta-width` 99px, `--navbar-cta-height` 42px, `--navbar-height` 134px (distance to the divider), `--navbar-divider-color`.

Vertical alignment in Figma is not perfectly centered (logo center ≈ 71.5, links ≈ 71, button ≈ 75). The component reproduces the Figma offsets rather than centering.

Pending Verification (not in Figma): link hover/active styles, hover on the CTA, any scroll behavior, mobile layout.

### App navbar (`navbar--app`) – Provisional

Internal pages are not designed in Figma. Provisional values: height 88px (`--navbar-app-height`), background `--color-background`, bottom border `--border-line`, text `--color-text-primary`, same logo and link typography as the landing navbar, cart icon 26px with a gold counter badge, hover and active link color `#FFA600`.

### Mobile (below 1024px) – Provisional

Bar height 80px, 24px side padding, logo 28px, hamburger toggle (44 × 44), menu panel with background `#23262D` (landing) or page background (app).

---

## Summary of open items

1. ⚠ **Roslindale Deck Narrow Bold** heading font: the family/style is identified in the supplied design evidence, but the licensed font file is not included. The CSS fallback is provisional; obtain the font or record TA approval for a substitute.
2. Hover, active, disabled and focus states are not specified in the supplied Figma landing design; current interaction values are provisional.
3. Input styles have no Figma reference because the landing page contains no form controls; current input values are provisional.
4. App navbar, mobile navbar and cart badge are team-designed because those variants are not present in the Figma landing frame.
5. Section vertical paddings, image dimensions and icon sizes belong in each owner's `specs/<section>.md`; they are outside M1's shared-token extraction unless a value is genuinely global.
6. Footer text colors were read from the supplied Figma exports; the footer frame inside Dark Theme is Group 51. Group 52 is a separate loose frame outside the Dark Theme frame, so M7 should use the footer inside the actual theme frame and confirm the Light frame before final footer implementation.
