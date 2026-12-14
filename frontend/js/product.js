(function() {
    function img(label, hue) { return "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600"><rect width="600" height="600" fill="hsl(' + hue + ',30%,60%)"/><text x="300" y="310" font-size="36" text-anchor="middle" fill="#fff" font-family="sans-serif">' + label + '</text></svg>') }
    var MOCK = {
        id: 1, name: "Aero 14 Laptop", category: "laptops", brand: "Aero", price: 1199, oldPrice: 1399, rating: 4.7, stock: 5,
        images: [img("Front", 210), img("Side", 260), img("Back", 30)],
        description: "A light 14-inch laptop with all-day battery life.",
        specs: { Screen: "14-inch IPS", Memory: "16 GB", Storage: "512 GB SSD", Battery: "Up to 12 h", Warranty: "2 years" },
        reviews: [{ n: "Mona A.", r: 5, t: "Fast and quiet." }, { n: "Omar K.", r: 4, t: "Great screen." }]
    };

    var root = document.getElementById("pd");
    var id = new URLSearchParams(location.search).get("id");
    var MORE = [
        { id: 2, name: "Aero Air 13", category: "laptops", price: 799, rating: 4.2, image: img("Air 13", 190) },
        { id: 3, name: "Pulse ANC Headphones", category: "audio", price: 229, rating: 4.6, image: img("Pulse", 20) },
        { id: 4, name: "Nova X Pro", category: "phones", price: 899, rating: 4.8, image: img("Nova", 260) },
        { id: 5, name: "Tick Watch S", category: "wearables", price: 249, rating: 4.5, image: img("Tick", 150) }];
    MOCK.image = MOCK.images[0];
    /* Uses M9's PRODUCTS when js/data/products.js is loaded; otherwise the mock list above. */
    var LIST = Array.isArray(window.PRODUCTS) && window.PRODUCTS.length ? window.PRODUCTS : [MOCK].concat(MORE);
    function normalize(p) {
        var q = Object.assign({}, p);
        q.images = (p.images && p.images.length) ? p.images : (p.image ? [p.image.indexOf("assets/") === 0 ? "../" + p.image : p.image] : [img("No image", 0)]);
        q.stock = typeof p.stock === "number" ? p.stock : 10;
        q.rating = p.rating || 0;
        q.description = p.description || "";
        q.reviews = p.reviews || [];
        var sp = p.specs || {};
        if (Array.isArray(sp)) { var o = {}; sp.forEach(function(x) { if (x && x.label) o[x.label] = x.value; else if (Array.isArray(x)) o[x[0]] = x[1] }); sp = o }
        q.specs = sp;
        return q;
    }
    function getProduct(id) { /* no ?id= shows the first product, for testing */
        var p = id === null ? LIST[0] : LIST.find(function(x) { return String(x.id) === String(id) });
        return p ? normalize(p) : null;
    }
    function renderRelated(p) {
        var box = document.getElementById("related"); if (!box) return;
        var rel = LIST.filter(function(x) { return x.id !== p.id && x.category === p.category }).slice(0, 4);
        if (rel.length < 4) rel = rel.concat(LIST.filter(function(x) { return x.id !== p.id && rel.indexOf(x) < 0 }).slice(0, 4 - rel.length));
        if (!rel.length) { box.innerHTML = ""; return }
        box.innerHTML = '<h2 class="pd-related__title">You may also like</h2><div class="pd-related__grid" id="relGrid"></div>';
        var grid = document.getElementById("relGrid");
        rel.forEach(function(x) {
            if (window.ProductCard && ProductCard.create) { var q2 = Object.assign({}, x); if (q2.image && q2.image.indexOf("assets/") === 0) q2.image = "../" + q2.image; grid.appendChild(ProductCard.create(q2, { productPageBase: "product.html" })); return }
            var a = document.createElement("a"); a.className = "pd-related__item"; a.href = "product.html?id=" + encodeURIComponent(x.id);
            a.innerHTML = '<img src="' + (x.image || "") + '" alt=""><span>' + esc(x.name) + '</span><b>$' + x.price + '</b>'; grid.appendChild(a);
        });
    }
    function esc(s) { return String(s).replace(/[&<>"]/g, function(c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c] }) }
    function stars(r) { var n = Math.round(r); return "★".repeat(n) + "☆".repeat(5 - n) }

    function render(p) {
        if (!p) { root.innerHTML = '<p class="pd__state">Product not found. <a href="products.html">Back to shop</a></p>'; var rb = document.getElementById("related"); if (rb) rb.innerHTML = ""; return }
        var out = p.stock <= 0, qty = 1;
        root.innerHTML =
            '<div><img class="pd__main" id="main" src="' + p.images[0] + '" alt="' + esc(p.name) + '"><div class="pd__thumbs">' +
            p.images.map(function(s, i) { return '<button class="pd__thumb" data-i="' + i + '" aria-label="Image ' + (i + 1) + '"' + (i === 0 ? ' aria-current="true"' : '') + '><img src="' + s + '" alt=""></button>' }).join("") + '</div></div>' +
            '<div><h1 class="pd__title">' + esc(p.name) + '</h1><div class="pd__rating" aria-label="Rated ' + p.rating + ' of 5">' + stars(p.rating) + ' ' + p.rating + '</div>' +
            '<div class="pd__price">$' + p.price + (p.oldPrice ? '<span class="pd__old">$' + p.oldPrice + '</span>' : '') + '</div>' +
            '<div class="pd__stock' + (out ? ' pd__stock--out' : '') + '">' + (out ? 'Out of stock' : 'In stock (' + p.stock + ' left)') + '</div>' +
            '<div class="pd__buy"><div class="pd__qty"><button id="mn" aria-label="Decrease quantity">−</button><output id="qv" aria-live="polite">1</output><button id="pl" aria-label="Increase quantity">+</button></div>' +
            '<button class="pd__add" id="add"' + (out ? ' disabled' : '') + '>Add to Cart</button></div>' +
            '<div class="pd__tabs" role="tablist">' + ["Specs", "Description", "Reviews"].map(function(t, i) { return '<button class="pd__tab" role="tab" id="t' + i + '" aria-controls="panel" aria-selected="' + (i === 0) + '" data-t="' + i + '">' + t + '</button>' }).join("") + '</div>' +
            '<div class="pd__panel" id="panel" role="tabpanel"></div></div>';

        var panel = document.getElementById("panel");
        var tabs = [
            function() { return Object.keys(p.specs).map(function(k) { return '<div class="pd__spec"><span>' + esc(k) + '</span><span>' + esc(p.specs[k]) + '</span></div>' }).join("") },
            function() { return '<p>' + esc(p.description) + '</p>' },
            function() { return p.reviews.map(function(r) { return '<p><b>' + esc(r.n) + '</b> <span class="pd__rating">' + stars(r.r) + '</span><br>' + esc(r.t) + '</p>' }).join("") || '<p>No reviews yet.</p>' }];
        function showTab(i) { root.querySelectorAll(".pd__tab").forEach(function(b, j) { b.setAttribute("aria-selected", String(i === j)) }); panel.setAttribute("aria-labelledby", "t" + i); panel.innerHTML = tabs[i]() }
        showTab(0);
        root.querySelector(".pd__tabs").onclick = function(e) { if (e.target.dataset.t) showTab(+e.target.dataset.t) };
        root.querySelector(".pd__thumbs").onclick = function(e) { var b = e.target.closest(".pd__thumb"); if (!b) return; document.getElementById("main").src = p.images[b.dataset.i]; root.querySelectorAll(".pd__thumb").forEach(function(x) { x.removeAttribute("aria-current") }); b.setAttribute("aria-current", "true") };
        var qv = document.getElementById("qv");
        document.getElementById("pl").onclick = function() { if (qty < Math.max(p.stock, 1)) qv.textContent = ++qty };
        document.getElementById("mn").onclick = function() { if (qty > 1) qv.textContent = --qty };
        var addBtn = document.getElementById("add");
        function paint() { if (!out && window.Cart) Cart.paint(addBtn, p.id); }
        document.addEventListener("cart:updated", paint);
        paint();
        addBtn.onclick = function() {
            if (window.Cart && Cart.has(p.id)) { Cart.remove(p.id); return; }
            if (window.Cart && Cart.add) Cart.add(p.id, qty);
            var t = document.createElement("div"); t.className = "pd__toast"; t.setAttribute("role", "status"); t.textContent = qty + " × " + p.name + " added to cart"; document.body.appendChild(t); setTimeout(function() { t.remove() }, 2000);
        };
        document.title = p.name + " | Electra";
        renderRelated(p);
    }
    render(getProduct(id));
})();