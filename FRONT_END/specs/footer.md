# Footer spec (M7)

Source: Figma > Dark Theme > Group 51. All "Top" values in Figma are page coordinates; footer-relative = Top - 4612.

| Item | Figma | In footer | Notes |
|---|---|---|---|
| Footer frame | 1280 x 276, Top 4612 | 0 | 4612 + 276 = 4888 (page height), so the footer is the last element |
| White part (Rectangle 14) | 1280 x 276, Top 4612, #FFFFFF | y 0 | the dark bar covers its bottom part, visible white = 189 |
| Dark bar (Rectangle 30) | 1280 x 87, Top 4801, #23262D | y 189 | 189 + 87 = 276 |
| LOGO | 111 x 53, Left 70, Top 4680 | x 70, y 68 | Playfair Display SC 400, 40px, lh 100%, #393C42 |
| Bullets | 4 x 4 squares, #393C42 | y 47 / 93 / 139 | Left 302 (col 1), 465 (col 2), 987 (emails) |
| Text rows | 22 px tall, Manrope 400, 16px, lh 100%, ls 0, #393C42 | y 38 / 84 / 130 | text Left: 321, 484, 1006 (bullet + 4 + 15 gap) |
| Contact Info heading | 98 x 22, Left 673, Top 4650 | | Manrope 700, 16px, #393C42 |
| Phone icon frame | 16 x 16, Left 670, Top 4699 | y 87 | vector #393C42; text "570 055777" at Left 693 |
| Pin icon frame | 12 x 12, Left 672, Top 4746 | y 134 | vector 9 x 11.97; text "Japan, Chuodori" at Left 693 |
| Copyright | 560 x 27, Left 70, Top 4832 | y 220 | Manrope 400, 20px, lh 100%, #CFCFCF |
| Social icon frame | 20.13 x 20.13 (fb Left 1190, Top 4835) | y 223 | vector color #000000; circle centers 48px apart |
| Social group (Group 48) | 137.39 x 40.78, Left 1082.61, Top 4824 | y 212 | 3 circles of 40.78 + 2 gaps of 7.525; right edge at x = 1220 |
| Colors | top #FFFFFF, bar #23262D (tokens) | | same in Light and Dark |

## Text replaced
"LOGO" -> TechNest; "Premium stays website template" -> TechNest; "enteremail1-3@gmail.com" -> store emails;
"570 055777" / "Japan, Chuodori" -> store phone / address; Home/Services/About Us and Contact Us/Locations/Privacy policy kept as links.

## Still to confirm in Figma
1. Light theme footer frame (same as Dark?).
