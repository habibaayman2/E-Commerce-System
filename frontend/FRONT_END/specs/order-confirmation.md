# Section: Order Confirmation — Owner: M8 — Theme: Light + Dark

**Design source:** our own design. **Files:** `pages/order-confirmation.html`, `css/pages/order-confirmation.css`, `js/pages/order-confirmation.js`

| Item | Value |
|---|---|
| Layout | Header (check badge, title, order number / date / total) then 2 columns ≥960px: Delivery + Shipping + Payment (left), sticky receipt (right, 440px). Single column below. |
| Receipt surface | `--color-surface-card`; dividers `--input-border`; grand total separated by `--color-line` |
| Delivery steps | Real sequence (Placed → Packed → Shipped → Delivered). Done = filled `--color-accent`; upcoming = outline. Estimate = placed date + 3–5 days |
| Actions | Continue shopping (`btn--primary`), Print receipt, Back to home (`btn--secondary`) |
| Print | Hides navbar/footer/buttons; swaps tokens to system `Canvas/CanvasText` so Dark theme prints legibly |
| States | loading, empty (no order / id mismatch), confirmation, demo preview (`?demo=1`) |

## Data contract with M10 (also documented at top of `order-confirmation.js`)
Checkout saves one object to `localStorage['electra-last-order']`, then redirects to `pages/order-confirmation.html` (optionally `?id=<id>`):

```js
{ id: 'TN-482913', placedAt: '2026-12-10T14:32:00.000Z', currency: 'USD',
  items: [{ id, qty, name?, price?, image? }],   // name/price/image looked up in PRODUCTS by id if missing
  shipping: { fullName, email, phone?, address, city, notes? },
  payment:  { method: 'card'|'cash'|'wallet', last4? },
  totals:   { subtotal, shipping, tax, discount?, total } }   // optional; recomputed if missing
```
`image` is the path as stored in `products.js` (root-relative, e.g. `assets/img/...`); the page prefixes `../`.
Checkout must call `Cart.clear()`; this page never edits the cart. All values are rendered as text (no `innerHTML`), so customer-entered data cannot inject markup.
