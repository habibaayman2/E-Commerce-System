# CTA spec (M7)

Source: Figma > Dark Theme > Rectangle 15 (box), plus tokens from specs/tokens.md. Figma "Top" = page coordinate.

| Item | Figma | Status |
|---|---|---|
| Box | 1056 x 222, Top 4446, Left 112, Radius 10 | Verified |
| Box fill | Dark: #FFFFFF at 10%; Light: #1D1D1D at 10% (`--color-surface-cta`) | Verified (tokens.md) |
| Overlap | footer starts at 4612, covers the last 56px; visible height 166 | Derived |
| Button | 350 x 42; Light fill #1D1D1D text #FFFFFF; Dark fill #FFFFFF text #000000 (`.btn--primary`) | Verified (tokens.md) |
| Button text | Manrope 600, 15px, line-height 26px, letter spacing 0 | Verified (tokens.md) |
| Text left in box | ~57 | ESTIMATE |
| Text width / wrap | ~520, wraps after "stays" | ESTIMATE |
| Text font size / line height | ~15px / 31.4px (2 lines, ~32px apart) | ESTIMATE |
| Button left in box | ~664 | ESTIMATE |
| Content vertical position | centered in the visible 166px | Observed |

## Text replaced
"Discover your ideal getaway effortlessly—browse our curated stays and enjoy exceptional comfort and convenience." ->
"Discover your ideal gadgets effortlessly—browse our curated tech and enjoy exceptional quality and convenience."
"Contact Us Today to book your premium stay" -> "Shop Today and upgrade your everyday tech" (links to pages/products.html)

## To confirm in Figma (Properties panel)
1. Paragraph text: Left, Top, Width, Font size, Line height, Weight, color (Dark and Light).
2. Button: Left, Top (page coordinates).
