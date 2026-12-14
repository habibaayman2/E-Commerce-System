# Section: Login + Register  — Owner: M8 — Theme: Light + Dark

**Design source:** our own design (not in Figma). Built only from M1 tokens + Style Guide.
**Files:** `pages/login.html`, `pages/register.html`, `css/pages/auth.css`, `js/pages/auth.js`

| Item | Value |
|---|---|
| Layout | Split: form left, electronics image right (≥1024px). Below 1024px the image is hidden and the form is a single column. |
| Form column | max width 440px (local token `--auth-form-width`) |
| Background | `--color-background` (Light `#F7F7F7`, Dark `#23262D`) |
| Typography | Title `h1` = `--font-heading` / `--font-size-h1`; labels `.label`; inputs `.input`; body `--font-body` |
| Buttons | `.btn btn--primary` (submit, full width), `.btn btn--secondary` (sign out) |
| Inputs | shared `.input` / `.label`; errors use `aria-invalid="true"` + `--color-danger` |
| Image panel | `object-fit: cover` (cropped, never stretched) + `--color-overlay-image`; images are decorative (`alt=""`): `assets/img/hero/hero-bg.jpg` (login), `assets/img/about/Gemini_Generated_Image(4).jpeg` (register) |
| Success / error | left bar in `--color-accent` / `--color-danger` on `--color-surface-subtle` |
| Strength meter | 4 segments: Weak `--color-danger`, Fair `--color-accent-soft`, Good `--color-accent`, Strong `--color-text-primary` |

## Behaviour
- **Validation:** email format, required fields, password rules (8+ chars, upper + lower case, number, not a common password), confirm match, terms checkbox. Validates on blur, re-validates while typing once an error is shown, focuses the first invalid field on submit.
- **States:** idle → loading (spinner, `aria-busy`, 700ms simulated request) → success (message + redirect) or error (alert or field error).
- **Show/hide password:** icon button with `aria-pressed` and a changing `aria-label`.
- **Storage (temporary, until backend):** `electra-users` (list; password stored as SHA-256 hash, not plain text), `electra-session` (`localStorage` if "keep me signed in" or after registering, else `sessionStorage`).
- **Already signed in:** both pages show "You're signed in as …" with Continue / Sign out (the shared navbar has no account menu).
- **Redirect:** `?next=<relative path>` is honoured; absolute URLs, `//host` and backslashes are ignored → falls back to `../index.html`.
- **QA helper:** `?simulate=error` forces the "can't reach the server" state.

## Text
Brand shown as **TechNest** (matches `footer.js` and the Style Guide). See `M8_ISSUES.md` — the About page and landing title use "Electra".
