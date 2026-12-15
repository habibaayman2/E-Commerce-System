# Electra: Electronics E-Commerce Website

Front-end for an online electronics store, built for Web Programming (Fall 2026, Faculty of Computers and Data Science, Alexandria University). Customers can browse phones, laptops, audio and gaming gear, open a product, add it to a cart and check out.

This is Phase 1: HTML, CSS and plain JavaScript only. There is no backend yet, so product data and the cart live in the browser.

## Pages

| Page | File | Design source |
|------|------|---------------|
| Landing | `index.html` | Rebuilt from the Figma "Premium Stays" template, Light and Dark |
| Product listing | `pages/products.html` | Our own design |
| Product details | `pages/product.html` | Our own design |
| Cart, checkout, order confirmation | `pages/cart.html`, `pages/checkout.html`, `pages/order-confirmation.html` | Our own design |
| Login, register | `pages/login.html`, `pages/register.html` | Our own design |
| About and contact | `pages/about.html` | Our own design |
| Orders (read-only) | `pages/orders.html` | Phase 2 API-backed orders view |

The landing page matches the Figma frame (1280 × 4888). Only the text and pictures were changed to fit an electronics store.


## Folder layout

```
index.html          landing page
pages/              internal pages, including the Phase 2 Orders view
css/                variables.css, base.css, components.css
  sections/         one stylesheet per landing section
  pages/            one stylesheet per internal page
js/                 theme.js, cart.js
  components/       navbar, footer, product card
  sections/         section scripts (FAQ, testimonials, ...)
  data/             products.js
assets/             images and icons
specs/              Figma measurements for each section
```

## Working rules

- Colors, fonts and spacing come from `css/variables.css`. Do not hard-code them in section files.
- Class names follow BEM (`faq__item`, `faq__item--open`).
- Each section has its own CSS and JS file.
- Changes go through pull requests, with Light and Dark screenshots.
- Details are in `STYLE_GUIDE.md` and `GitHub_Repository_Structure.md`.

## Status

The landing page, product listing, product details, cart, checkout, login, register and about pages are in the repo. Remaining work is QA against the Figma frames in Light and Dark. Exact Figma measurements for each section are recorded in `specs/`.
