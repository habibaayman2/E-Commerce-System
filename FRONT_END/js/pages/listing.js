// js/pages/listing.js - Vanilla JS, no modules (works from file://)
// Uses the globals PRODUCTS (products.js) and ProductCard (M3). Add to cart is handled by the card itself.
(function () {
    const PAGE_SIZE = 8;
    const state = { search: "", category: "all", brands: new Set(), maxPrice: 0, minRating: 0, sort: "newest", shown: PAGE_SIZE };

    const el = {
        search: document.getElementById("listing-search"),
        sort: document.getElementById("listing-sort"),
        categories: document.getElementById("filter-categories"),
        brands: document.getElementById("filter-brands"),
        price: document.getElementById("filter-price"),
        priceLabel: document.getElementById("price-label"),
        rating: document.getElementById("filter-rating"),
        reset: document.getElementById("filter-reset"),
        emptyReset: document.getElementById("empty-reset"),
        count: document.getElementById("results-count"),
        grid: document.getElementById("product-grid"),
        empty: document.getElementById("no-results"),
        more: document.getElementById("load-more")
    };

    const maxPrice = Math.ceil(Math.max(...PRODUCTS.map(p => p.price)) / 10) * 10;
    const categories = ["all", ...new Set(PRODUCTS.map(p => p.category))];
    const brands = [...new Set(PRODUCTS.map(p => p.brand))].sort();

    function label(text) { return text.charAt(0).toUpperCase() + text.slice(1); }
    function money(n) { return "$" + n.toLocaleString("en-US"); }

    // ---------- filters UI ----------
    function buildFilters() {
        el.categories.innerHTML = categories.map(c =>
            `<label class="listing__option"><input type="radio" name="category" value="${c}"${c === state.category ? " checked" : ""}> ${c === "all" ? "All" : label(c)}</label>`
        ).join("");
        el.brands.innerHTML = brands.map(b =>
            `<label class="listing__option"><input type="checkbox" value="${b}"> ${b}</label>`
        ).join("");
        el.price.max = maxPrice;
        el.price.value = maxPrice;
        state.maxPrice = maxPrice;
        el.priceLabel.textContent = money(maxPrice);
    }

    // ---------- filter + sort ----------
    function getResults() {
        const q = state.search.trim().toLowerCase();
        const list = PRODUCTS.filter(p =>
            (state.category === "all" || p.category === state.category) &&
            (state.brands.size === 0 || state.brands.has(p.brand)) &&
            p.price <= state.maxPrice &&
            p.rating >= state.minRating &&
            (p.name + " " + p.brand).toLowerCase().includes(q)
        );
        const sorts = {
            "price-asc": (a, b) => a.price - b.price,
            "price-desc": (a, b) => b.price - a.price,
            "rating": (a, b) => b.rating - a.rating,
            "newest": (a, b) => b.id - a.id
        };
        return list.sort(sorts[state.sort]);
    }

    // ---------- render ----------

    function render() {
        const results = getResults();
        const visible = results.slice(0, state.shown);
        el.grid.innerHTML = "";
        visible.forEach(p => {
            // M3's card; images are stored relative to the site root, so prefix for /pages
            const card = ProductCard.create({ ...p, image: "../" + p.image }, { productPageBase: "product.html" });
            if (p.stock === 0) {
                const btn = card.querySelector(".product-card__btn");
                btn.disabled = true;
                btn.textContent = "Out of stock";
            }
            el.grid.appendChild(card);
        });
        el.count.textContent = results.length + (results.length === 1 ? " product" : " products");
        el.empty.hidden = results.length > 0;
        el.more.hidden = state.shown >= results.length;
    }

    function update() { state.shown = PAGE_SIZE; render(); }

    function resetFilters() {
        state.search = ""; state.category = "all"; state.brands.clear();
        state.maxPrice = maxPrice; state.minRating = 0; state.sort = "newest";
        el.search.value = ""; el.sort.value = "newest"; el.rating.value = "0";
        buildFilters();
        update();
    }

    // ---------- events ----------
    el.search.addEventListener("input", e => { state.search = e.target.value; update(); });
    el.sort.addEventListener("change", e => { state.sort = e.target.value; update(); });
    el.rating.addEventListener("change", e => { state.minRating = Number(e.target.value); update(); });
    el.price.addEventListener("input", e => {
        state.maxPrice = Number(e.target.value);
        el.priceLabel.textContent = money(state.maxPrice);
        update();
    });
    el.categories.addEventListener("change", e => { state.category = e.target.value; update(); });
    el.brands.addEventListener("change", e => {
        e.target.checked ? state.brands.add(e.target.value) : state.brands.delete(e.target.value);
        update();
    });
    el.more.addEventListener("click", () => { state.shown += PAGE_SIZE; render(); });
    el.reset.addEventListener("click", resetFilters);
    el.emptyReset.addEventListener("click", resetFilters);

    const params = new URLSearchParams(location.search);
    if (categories.includes(params.get("category"))) state.category = params.get("category");

    buildFilters();
    render();
})();