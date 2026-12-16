// js/pages/listing.js - Member 8: Fetch products & filters from API with pagination
(function () {
    const API_BASE = "http://localhost:5000/api";
    const PAGE_SIZE = 8;
    const DEFAULT_MAX_PRICE = 5000;

    const state = {
        search: "",
        category: "all",
        brand: "all",
        minPrice: "",
        maxPrice: "",
        minRating: "0",
        sort: "newest",
        shown: PAGE_SIZE
    };

    const el = {
        search: document.getElementById("listing-search"),
        sort: document.getElementById("listing-sort"),
        categories: document.getElementById("filter-categories"),
        brands: document.getElementById("filter-brands"),
        minPrice: document.getElementById("filter-min-price"),
        maxPrice: document.getElementById("filter-max-price"),
        price: document.getElementById("filter-price"),
        priceLabel: document.getElementById("price-label"),
        rating: document.getElementById("filter-rating"),
        reset: document.getElementById("filter-reset"),
        emptyReset: document.getElementById("empty-reset"),
        count: document.getElementById("results-count"),
        status: document.getElementById("listing-status"),
        grid: document.getElementById("product-grid"),
        empty: document.getElementById("no-results"),
        more: document.getElementById("load-more")
    };

    let allCategories = [];
    let allBrands = [];
    let catalogMaxPrice = DEFAULT_MAX_PRICE;
    let latestResults = [];
    let searchTimeout = null;

    function label(text) {
        return String(text).charAt(0).toUpperCase() + String(text).slice(1);
    }

    function getProductBrand(product) {
        const explicit =
            product?.brand?.name ??
            product?.brand ??
            product?.brandName ??
            product?.brand_name ??
            "";
        const cleanExplicit = typeof explicit === "string"
            ? explicit.trim()
            : String(explicit || "").trim();

        if (cleanExplicit) return cleanExplicit;

        const name = String(product?.name || "").trim();
        if (!name) return "";
        const firstToken = name.split(/\s+/)[0] || "";
        return firstToken.trim();
    }

    function getProductPrice(product) {
        const num = Number(product?.price);
        return Number.isFinite(num) ? num : 0;
    }

    function getProductRating(product) {
        const num = Number(product?.rating ?? product?.avgRating ?? 0);
        return Number.isFinite(num) ? num : 0;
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

    function renderBrands(brands) {
        if (!el.brands) return;
        const list = ["all", ...brands];
        el.brands.innerHTML = list.map(b => {
            const safeValue = b.replace(/"/g, "&quot;");
            const display = b === "all" ? "All" : b;
            return `<label class="listing__option"><input type="radio" name="brand" value="${safeValue}"${b === state.brand ? " checked" : ""}> ${display}</label>`;
        }).join("");
    }

    function applySliderBoundsAndValue(maxBound, selectedValue) {
        if (!el.price) return;
        const step = Number(el.price.step) > 0 ? Number(el.price.step) : 10;
        const upper = Math.max(step, Math.ceil((Number(maxBound) || DEFAULT_MAX_PRICE) / step) * step);
        catalogMaxPrice = upper;

        el.price.min = "0";
        el.price.max = String(upper);
        el.price.step = String(step);

        const hasSelected = selectedValue !== "" && selectedValue !== undefined && !Number.isNaN(Number(selectedValue));
        const clamped = hasSelected
            ? Math.min(upper, Math.max(0, Number(selectedValue)))
            : upper;

        el.price.value = String(clamped);
        if (el.priceLabel) {
            el.priceLabel.textContent = `$${clamped}`;
        }
    }

    function extractBrandsFromProducts(products) {
        return [...new Set(
            products
                .map(p => getProductBrand(p))
                .filter(Boolean)
        )].sort((a, b) => a.localeCompare(b));
    }

    function extractCategoriesFromProducts(products) {
        return [...new Set(
            products
                .map(p => (p.category || "").trim().toLowerCase())
                .filter(Boolean)
        )].sort();
    }

    function updateMetadataFromProducts(products, allowLowerMax = false) {
        if (!Array.isArray(products) || products.length === 0) return;

        const cats = extractCategoriesFromProducts(products);
        if (cats.length > 0 && (allCategories.length === 0 || cats.length > allCategories.length)) {
            allCategories = cats;
            renderCategories(allCategories);
        }

        const brands = extractBrandsFromProducts(products);
        if (brands.length > 0 && (allBrands.length === 0 || brands.length > allBrands.length)) {
            allBrands = brands;
            renderBrands(allBrands);
        }

        const highestPrice = Math.max(...products.map(p => getProductPrice(p)), 0);
        if (highestPrice > 0) {
            const nextMax = allowLowerMax ? highestPrice : Math.max(catalogMaxPrice, highestPrice);
            const currentVal = state.maxPrice === "" ? nextMax : state.maxPrice;
            applySliderBoundsAndValue(nextMax, currentVal);
        }
    }

    async function loadInitialFilters() {
        try {
            const res = await fetch(`${API_BASE}/products`);
            if (!res.ok) return;
            const data = await res.json();
            if (Array.isArray(data) && data.length > 0) {
                allCategories = extractCategoriesFromProducts(data);
                renderCategories(allCategories);

                allBrands = extractBrandsFromProducts(data);
                renderBrands(allBrands);

                const highestPrice = Math.max(...data.map(p => getProductPrice(p)), 0);
                applySliderBoundsAndValue(highestPrice > 0 ? highestPrice : DEFAULT_MAX_PRICE, state.maxPrice);
            } else {
                applySliderBoundsAndValue(DEFAULT_MAX_PRICE, state.maxPrice);
            }
        } catch (_) {
            applySliderBoundsAndValue(DEFAULT_MAX_PRICE, state.maxPrice);
        }
    }

    function buildProductsUrl() {
        const params = new URLSearchParams();
        if (state.category && state.category !== "all") params.set("category", state.category);
        if (state.brand && state.brand !== "all") params.set("brand", state.brand);
        if (state.search.trim()) params.set("search", state.search.trim());
        if (state.minPrice !== "" && !Number.isNaN(Number(state.minPrice))) {
            params.set("minPrice", String(Number(state.minPrice)));
        }
        if (state.maxPrice !== "" && !Number.isNaN(Number(state.maxPrice))) {
            params.set("maxPrice", String(Number(state.maxPrice)));
        }
        if (state.minRating && Number(state.minRating) > 0) {
            params.set("minRating", String(Number(state.minRating)));
        }
        if (state.sort) params.set("sort", state.sort);

        const qs = params.toString();
        return qs ? `${API_BASE}/products?${qs}` : `${API_BASE}/products`;
    }

    function applyClientSideRefinements(products) {
        return products.filter(p => {
            if (state.category && state.category !== "all") {
                if ((p.category || "").trim().toLowerCase() !== state.category.toLowerCase()) {
                    return false;
                }
            }
            if (state.brand && state.brand !== "all") {
                if (getProductBrand(p).toLowerCase() !== state.brand.toLowerCase()) {
                    return false;
                }
            }
            if (state.maxPrice !== "" && !Number.isNaN(Number(state.maxPrice))) {
                if (getProductPrice(p) > Number(state.maxPrice)) {
                    return false;
                }
            }
            if (state.minRating && Number(state.minRating) > 0) {
                if (getProductRating(p) < Number(state.minRating)) {
                    return false;
                }
            }
            return true;
        });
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

            const rawList = Array.isArray(data) ? data : [];
            const isUnfilteredCatalog =
                (!state.category || state.category === "all") &&
                (!state.brand || state.brand === "all") &&
                !state.search.trim() &&
                state.minPrice === "" &&
                state.maxPrice === "" &&
                (!state.minRating || Number(state.minRating) === 0);

            updateMetadataFromProducts(rawList, isUnfilteredCatalog);
            latestResults = applyClientSideRefinements(rawList);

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
        state.brand = "all";
        state.minPrice = "";
        state.maxPrice = "";
        state.minRating = "0";
        state.sort = "newest";
        state.shown = PAGE_SIZE;

        if (el.search) el.search.value = "";
        if (el.sort) el.sort.value = "newest";
        if (el.minPrice) el.minPrice.value = "";
        if (el.maxPrice) el.maxPrice.value = "";
        if (el.rating) el.rating.value = "0";

        renderCategories(allCategories);
        renderBrands(allBrands);
        applySliderBoundsAndValue(catalogMaxPrice, catalogMaxPrice);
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

    el.price?.addEventListener("input", e => {
        const val = e.target.value;
        state.maxPrice = val;
        if (el.priceLabel) {
            el.priceLabel.textContent = `$${val}`;
        }
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(loadProducts, 150);
    });

    el.categories?.addEventListener("change", e => {
        if (e.target.name === "category") {
            state.category = e.target.value;
            loadProducts();
        }
    });

    el.brands?.addEventListener("change", e => {
        if (e.target.name === "brand") {
            state.brand = e.target.value;
            loadProducts();
        }
    });

    el.rating?.addEventListener("change", e => {
        state.minRating = e.target.value;
        loadProducts();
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
    if (params.get("brand")) {
        state.brand = params.get("brand").trim();
    }
    if (params.get("sort")) {
        state.sort = params.get("sort").trim();
        if (el.sort) el.sort.value = state.sort;
    }

    renderCategories([]);
    renderBrands([]);
    applySliderBoundsAndValue(DEFAULT_MAX_PRICE, "");
    loadInitialFilters().then(loadProducts);
})(); 