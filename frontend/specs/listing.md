Section: Product Listing (products.html)   Owner: M9   Theme: Light + Dark
Design source: our own design (not Figma) - follows STYLE_GUIDE.md and M1 tokens
Layout: max-width var(--container-width); 2 columns (260px sidebar + grid); grid auto-fill min 220px; stacks below 900px
Colors: all from variables.css - background --color-background, cards --color-surface-card, text --color-text-primary / --color-text-muted, lines --color-line, accent --color-accent, inputs --input-*
Typography: headings --font-heading, body --font-body
Data: js/data/products.js -> window.PRODUCTS (24 products, 6 categories, fields: id name category brand price oldPrice rating image specs stock)
Images: assets/img/products/<slug>.jpg (image paths are relative to the site root; pages/ prefix "../")
Filters: category (single), brand (multi), max price (range), min rating, search (name + brand)
Sorting: newest (highest id), price asc/desc, top rated
Pagination: Load more, 8 per click; filters reset it
States: No results (with Clear filters), out of stock (stock = 0, button disabled)
Interactions: Add to cart -> Cart.add(id, 1) (M10); card links to product.html?id=<id> (M5); ?category=<name> preselects a category
Depends on: M1 tokens, M3 product card (using fallback BEM markup until merged), M10 cart.js, M7 footer
