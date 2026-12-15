// js/pages/listing.js - Member 8: Fetch products & filters from API with pagination
(function () {
    const API_BASE = "http://localhost:5000/api";
    const PAGE_SIZE = 8;

    const state = {
        search: "",
        category: "all",
        minPrice: "",
        maxPrice: "",
        sort: "newest",
        shown: PAGE_SIZE
    };

    const el = {
        search: document.getElementById("listing-search"),
        sort: document.getElementById("listing-sort"),
        categories: document.getElementById("filter-categories"),
        minPrice: document.getElementById("filter-min-price"),
        maxPrice: document.getElementById("filter-max-price"),
        reset: document.getElementById("filter-reset"),
        emptyReset: document.getElementById("empty-reset"),
        count: document.getElementById("results-count"),
        status: document.getElementById("listing-status"),
        grid: document.getElementById("product-grid"),
        empty: document.getElementById("no-results"),
        more: document.getElementById("load-more")
    };

    let allCategories = [];
    let latestResults = [];
    let searchTimeout = null;

    function label(text) {
        return text.charAt(0).toUpperCase() + text.slice(1);
    }

    function setStatus(message, isError = false) {
        if (!el.status) return;
        if (!message) {
            el.status.hidden = true;
            el.status.textContent = "";
            el.status.dataset.error = "false";
            return;
        }
        el.status.hidden = false;
        el.status.textContent = message;
        el.status.dataset.error = isError ? "true" : "false";
    }

    function resolveImagePath(img) {
        if (!img) return "../assets/img/products/placeholder.jpg";
        if (img.startsWith("http://") || img.startsWith("https://")) return img;
        const clean = img.replace(/^\/+/, "");
        return "../" + clean;
    }

    function renderCategories(categories) {
        if (!el.categories) return;
        const list = ["all", ...categories];
        el.categories.innerHTML = list.map(c =>
            `<label class="listing__option"><input type="radio" name="category" value="${c}"${c === state.category ? " checked" : ""}> ${c === "all" ? "All" : label(c)}</label>`
        ).join("");
    }

    async function loadInitialCategories() {
        try {
            const res = await fetch(`${API_BASE}/products`);
            if (!res.ok) return;
            const data = await res.json();
            if (Array.isArray(data)) {
                allCategories = [...new Set(
                    data
                        .map(p => (p.category || "").trim().toLowerCase())
                        .filter(Boolean)
                )].sort();
                renderCategories(allCategories);
            }
        } catch (_) {
            // Main loadProducts call handles error feedback
        }
    }

    function buildProductsUrl() {
        const params = new URLSearchParams();
        if (state.category && state.category !== "all") params.set("category", state.category);
        if (state.search.trim()) params.set("search", state.search.trim());
        if (state.minPrice !== "" && !Number.isNaN(Number(state.minPrice))) {
            params.set("minPrice", String(Number(state.minPrice)));
        }
        if (state.maxPrice !== "" && !Number.isNaN(Number(state.maxPrice))) {
            params.set("maxPrice", String(Number(state.maxPrice)));
        }
        if (state.sort) params.set("sort", state.sort);

        const qs = params.toString();
        return qs ? `${API_BASE}/products?${qs}` : `${API_BASE}/products`;
    }

    function renderPage() {
        el.grid.innerHTML = "";
        el.empty.hidden = true;

        if (!Array.isArray(latestResults) || latestResults.length === 0) {
            el.count.textContent = "0 products";
            el.empty.hidden = false;
            if (el.more) el.more.hidden = true;
            return;
        }

        const visible = latestResults.slice(0, state.shown);
        visible.forEach(p => {
            const productId = p._id || p.id;
            const card = ProductCard.create(
                {
                    ...p,
                    id: productId,
                    image: resolveImagePath(p.image)
                },
                { productPageBase: "product.html" }
            );

            if (p.stock === 0) {
                const btn = card.querySelector(".product-card__btn");
                if (btn) {
                    btn.disabled = true;
                    btn.textContent = "Out of stock";
                }
            }
            el.grid.appendChild(card);
        });

        el.count.textContent =
            `Showing ${visible.length} of ${latestResults.length} ` +
            (latestResults.length === 1 ? "product" : "products");

        if (el.more) {
            el.more.hidden = state.shown >= latestResults.length;
        }
    }

    async function loadProducts() {
        state.shown = PAGE_SIZE;
        latestResults = [];
        el.empty.hidden = true;
        el.grid.innerHTML = "";
        el.count.textContent = "";
        if (el.more) el.more.hidden = true;
        setStatus("Loading products...", false);

        try {
            const res = await fetch(buildProductsUrl());
            const data = await res.json().catch(() => ({}));

            if (!res.ok) {
                throw new Error(data.message || `Failed to load products (${res.status})`);
            }

            latestResults = Array.isArray(data) ? data : [];
            if (allCategories.length === 0 && latestResults.length > 0) {
                allCategories = [...new Set(
                    latestResults
                        .map(p => (p.category || "").trim().toLowerCase())
                        .filter(Boolean)
                )].sort();
                renderCategories(allCategories);
            }

            setStatus("");
            renderPage();
        } catch (err) {
            el.count.textContent = "0 products";
            setStatus(err.message || "Error loading products from server.", true);
        }
    }

    function resetFilters() {
        state.search = "";
        state.category = "all";
        state.minPrice = "";
        state.maxPrice = "";
        state.sort = "newest";
        state.shown = PAGE_SIZE;

        if (el.search) el.search.value = "";
        if (el.sort) el.sort.value = "newest";
        if (el.minPrice) el.minPrice.value = "";
        if (el.maxPrice) el.maxPrice.value = "";

        renderCategories(allCategories);
        loadProducts();
    }

    // ---------- events ----------
    el.search?.addEventListener("input", e => {
        state.search = e.target.value;
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(loadProducts, 250);
    });

    el.sort?.addEventListener("change", e => {
        state.sort = e.target.value;
        loadProducts();
    });

    el.minPrice?.addEventListener("input", e => {
        state.minPrice = e.target.value.trim();
        loadProducts();
    });

    el.maxPrice?.addEventListener("input", e => {
        state.maxPrice = e.target.value.trim();
        loadProducts();
    });

    el.categories?.addEventListener("change", e => {
        if (e.target.name === "category") {
            state.category = e.target.value;
            loadProducts();
        }
    });

    el.more?.addEventListener("click", () => {
        state.shown += PAGE_SIZE;
        renderPage();
    });

    el.reset?.addEventListener("click", resetFilters);
    el.emptyReset?.addEventListener("click", resetFilters);

    const params = new URLSearchParams(location.search);
    if (params.get("category")) {
        state.category = params.get("category").trim().toLowerCase();
    }

    renderCategories([]);
    loadInitialCategories().then(loadProducts);
})();
