# Electra Front-End: Technical Documentation

**Course:** Web Programming, Fall 2026, Faculty of Computers and Data Science, Alexandria University

## 1. Overview

The front-end of the Electra electronics store is implemented with HTML5, CSS3 and vanilla JavaScript, without a front-end framework. Phase 1 delivered the interface, including a landing page that reproduces the supplied Figma design in light and dark colour schemes. Phase 2 connects the pages to the REST API of the back-end through the Fetch API. The directory is served by the Express server, so the application is reached at `http://localhost:5000` once the back-end is running.

## 2. Pages

| Page                  | File                                  | Data source                                                              |
| --------------------- | ------------------------------------- | ------------------------------------------------------------------------ |
| Landing               | `index.html`                          | Website testimonials from `GET /api/website-reviews`                     |
| Product listing       | `pages/products.html`                 | `GET /api/products` with filter, search, sort and price parameters       |
| Product details       | `pages/product.html`                  | `GET /api/products/:id`, product reviews under `/api/products/:id/reviews` |
| Order form            | `pages/order.html`                    | `GET /api/products/:id` (prefill) and `POST /api/orders`                 |
| Orders (read-only)    | `pages/orders.html`                   | `GET /api/orders`                                                        |
| Cart                  | `pages/cart.html`                     | Browser `localStorage`                                                   |
| Checkout              | `pages/checkout.html`                 | `POST /api/orders`                                                       |
| Order confirmation    | `pages/order-confirmation.html`       | Order summary retained by the browser                                    |
| Login and registration| `pages/login.html`, `pages/register.html` | `POST /api/auth/login`, `POST /api/auth/register`                    |
| About and contact     | `pages/about.html`                    | `POST /api/contact`, `/api/website-reviews`                              |

## 3. Directory Structure

```
index.html            Landing page
pages/                Internal pages
css/                  variables.css, base.css, components.css
  sections/           One stylesheet per landing-page section
  pages/              One stylesheet per internal page
js/                   Page and shared scripts (theme, cart, home, order, orders, product)
  components/         Navigation bar, footer and product card
  pages/              Scripts of internal pages (listing, checkout, authentication, about)
  sections/           Scripts of landing-page sections (services, FAQ, testimonials, areas)
  data/               Legacy static data module
assets/               Images and icons
specs/                Design measurements for each section
```

## 4. Conventions

- Colours, fonts and spacing are defined once in `css/variables.css` and must not be hard-coded in section or page stylesheets.
- Class names follow the BEM methodology (for example `faq__item` and `faq__item--open`).
- Each landing-page section has its own stylesheet and script.
- Both colour schemes (light and dark) must be verified for every change.
- Application data must be obtained from the API with `fetch()` and must not be embedded in HTML or JavaScript.
- Further guidance is given in `STYLE_GUIDE.md` and in the design measurements in `specs/`.

## 5. Running the Front-End

Start the back-end as described in the root `README.md`, then open `http://localhost:5000` in a browser. The pages issue requests to `http://localhost:5000/api`. If the pages are opened from another origin, for example a static development server, the back-end must still be running on port 5000.
