(function () {
  const API_BASE = "http://localhost:5000/api";
  const information = document.getElementById("pd");

  if (!information) return;

  function getProductId() {
    const params = new URLSearchParams(window.location.search);
    return params.get("id")?.trim() || "";
  }

  function resolveImageUrl(image) {
    const raw = String(image || "").trim();
    if (!raw) return "";
    if (/^(https?:\/\/|data:)/i.test(raw)) return raw;
    const origin = API_BASE.replace(/\/api\/?$/, "");
    return `${origin}/${raw.replace(/^\/+/, "")}`;
  }

  function formatPrice(value) {
    const num = Number(value);
    if (!Number.isFinite(num)) return value ?? "";
    return Number.isInteger(num) ? `${num}.00` : String(num);
  }

  function toHtmlEntities(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }

  function renderNotFound(message = "Product not found") {
    information.innerHTML = `
      <div class="pd__state">
        <p class="pd__message">${toHtmlEntities(message)}</p>
        <a class="pd__back" href="products.html">Back to products</a>
      </div>
    `;
  }

  function renderProduct(product) {
    const productId = product._id ?? product.id ?? getProductId();
    const safeId = encodeURIComponent(productId);
    const title = toHtmlEntities(product.name);
    const description = toHtmlEntities(product.description);
    const price = toHtmlEntities(formatPrice(product.price));
    const stockNum = Number(product.stock ?? 0);
    const stockText = stockNum > 0 ? `In stock (${stockNum})` : "Out of stock";
    const stockClass = stockNum > 0 ? "pd__stock" : "pd__stock pd__stock--out";
    const rating = toHtmlEntities(product.rating ?? "N/A");
    const imageSrc = toHtmlEntities(resolveImageUrl(product.image));

    document.title = `${product.name || "Product details"} | Electra`;

    information.innerHTML = `
      <div class="pd__media">
        ${imageSrc ? `<img class="pd__main" src="${imageSrc}" alt="${title}">` : `<div class="pd__main pd__main--empty"></div>`}
      </div>
      <div class="pd__details">
        <h1 class="pd__title">${title}</h1>
        <div class="pd__rating">Rating: ${rating}</div>
        <div class="pd__price">$${price}</div>
        <div class="${stockClass}">${toHtmlEntities(stockText)}</div>
        <p class="pd__panel">${description}</p>
        <div class="pd__buy">
          <a class="pd__add" href="order.html?id=${safeId}">Order now</a>
          <a class="pd__back" href="products.html">Back to products</a>
        </div>
      </div>
    `;
  }

  async function loadProduct() {
    const id = getProductId();

    if (!id) {
      renderNotFound("Product not found");
      return;
    }

    information.innerHTML = `<div class="pd__state">Loading…</div>`;

    try {
      const response = await fetch(`${API_BASE}/products/${encodeURIComponent(id)}`);

      if (response.status === 404) {
        renderNotFound("Product not found");
        return;
      }

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        renderNotFound(data.message || "Could not load product.");
        return;
      }

      const product = data.product ?? data;
      renderProduct(product);
    } catch {
      renderNotFound("Unable to reach server.");
    }
  }

  loadProduct();
})();

})();
