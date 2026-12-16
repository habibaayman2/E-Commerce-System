(function () {
  const API_BASE = "http://localhost:5000/api";
  const information = document.getElementById("pd");

  if (!information) return;

  function getProductId() {
    const params = new URLSearchParams(window.location.search);
    return params.get("id")?.trim() || "";
  }

  function getSessionUser() {
    for (const storage of [localStorage, sessionStorage]) {
      try {
        const user = JSON.parse(storage.getItem("electra-session"));
        if (user && user.email) return user;
      } catch (error) {}
    }
    return null;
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

  function renderStars(rating) {
    const count = Math.max(0, Math.min(5, Math.round(Number(rating) || 0)));
    return `${"★".repeat(count)}${"☆".repeat(5 - count)}`;
  }

  function showToast(text) {
    const toast = document.createElement("div");
    toast.className = "pd__toast";
    toast.setAttribute("role", "status");
    toast.textContent = text;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2000);
  }

  function renderInformationTab(product) {
    const description = toHtmlEntities(product.description || "");
    const rows = [
      ["Name", product.name],
      ["Category", product.category],
      ["Price", product.price !== undefined ? `$${formatPrice(product.price)}` : null],
      ["Stock", product.stock !== undefined ? product.stock : null],
      ["Rating", product.rating !== undefined && product.rating !== null ? `${product.rating} / 5` : null],
      ["Featured", product.featured ? "Yes" : "No"]
    ].filter(([, val]) => val !== undefined && val !== null && String(val).trim() !== "");

    const detailsHtml = rows
      .map(
        ([label, val]) =>
          `<div class="pd__spec"><span>${toHtmlEntities(label)}</span><span>${toHtmlEntities(val)}</span></div>`
      )
      .join("");

    return `<p>${description}</p>${detailsHtml}`;
  }

  function renderReviewForm() {
    return `
      <form class="pd-rev-form" id="revForm">
        <input class="pd-rev-input" id="revName" type="text" placeholder="Your Name" required>
        <div class="pd-star-picker" data-rating="5">
          <button type="button" class="star active" data-value="1">★</button>
          <button type="button" class="star active" data-value="2">★</button>
          <button type="button" class="star active" data-value="3">★</button>
          <button type="button" class="star active" data-value="4">★</button>
          <button type="button" class="star active" data-value="5">★</button>
        </div>
        <textarea class="pd-rev-textarea" id="revComment" rows="3" placeholder="Write your review..." required></textarea>
        <button class="pd__add" type="submit">Post Review</button>
        <span class="pd-rev-msg" id="revMsg"></span>
      </form>
    `;
  }

 function renderReviewsList(reviews, summary = {}) {
  const average = Number(summary.averageRating || 0).toFixed(1);
  const total = Number(summary.totalReviews || 0);

  const summaryHtml = `
    <div class="pd__rating">
      Average Rating: ${average} / 5
      (${total} ${total === 1 ? "review" : "reviews"})
    </div>
  `;

  if (!Array.isArray(reviews) || !reviews.length) {
    return `${summaryHtml}<p>No reviews yet.</p>`;
  }

  const reviewsHtml = reviews.map((item) => {
    const name = toHtmlEntities(item.customerName || "User");
    const stars = renderStars(item.rating);
    const comment = toHtmlEntities(item.comment || "");

    return `
      <div class="pd-rev-item">
        <b>${name}</b>
        <span class="pd__rating">${stars}</span>
        <p>${comment}</p>
      </div>
    `;
  }).join("");

  return `${summaryHtml}${reviewsHtml}`;
}

  async function fetchReviews(productId) {
  const res = await fetch(
    `${API_BASE}/products/${encodeURIComponent(productId)}/reviews`
  );

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to load reviews");
  }

  return {
    reviews: Array.isArray(data.reviews) ? data.reviews : [],
    summary: data.summary || {
      averageRating: 0,
      totalReviews: 0
    }
  };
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
    const price = toHtmlEntities(formatPrice(product.price));
    const stockNum = Number(product.stock ?? 0);
    const outOfStock = stockNum <= 0;
    const stockText = !outOfStock ? `In stock (${stockNum})` : "Out of stock";
    const stockClass = !outOfStock ? "pd__stock" : "pd__stock pd__stock--out";
    const rating = product.rating !== undefined && product.rating !== null ? toHtmlEntities(product.rating) : "N/A";
    const imageSrc = toHtmlEntities(resolveImageUrl(product.image));

    let qty = 1;
    let cachedReviews = {
  reviews: Array.isArray(product.reviews) ? product.reviews : [],
  summary: {
    averageRating: Number(product.rating) || 0,
    totalReviews: Array.isArray(product.reviews) ? product.reviews.length : 0
  }
};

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

        <div class="pd__buy">
          <div class="pd__qty">
            <button type="button" id="mn" aria-label="Decrease quantity">−</button>
            <output id="qv" aria-live="polite">1</output>
            <button type="button" id="pl" aria-label="Increase quantity">+</button>
          </div>
          <button type="button" class="pd__add" id="add"${outOfStock ? " disabled" : ""}>Add to Cart</button>
          <a class="pd__back" href="order.html?id=${safeId}">Order now</a>
        </div>

        <div class="pd__tabs" role="tablist">
          <button class="pd__tab" role="tab" id="t0" aria-selected="true" data-t="0">Information</button>
          <button class="pd__tab" role="tab" id="t1" aria-selected="false" data-t="1">Reviews</button>
          <button class="pd__tab" role="tab" id="t2" aria-selected="false" data-t="2">Write Review</button>
        </div>
        <div class="pd__panel" id="panel" role="tabpanel"></div>
      </div>
    `;

    const qv = document.getElementById("qv");
    document.getElementById("pl")?.addEventListener("click", () => {
      const maxQty = Math.max(stockNum, 1);
      if (qty < maxQty) {
        qty += 1;
        qv.textContent = String(qty);
      }
    });

    document.getElementById("mn")?.addEventListener("click", () => {
      if (qty > 1) {
        qty -= 1;
        qv.textContent = String(qty);
      }
    });

    const addBtn = document.getElementById("add");
    function paintCartButton() {
      if (!outOfStock && window.Cart && typeof Cart.paint === "function") {
        Cart.paint(addBtn, productId);
      }
    }

    document.addEventListener("cart:updated", paintCartButton);
    paintCartButton();

    addBtn?.addEventListener("click", () => {
      if (outOfStock) return;

      if (window.Cart) {
        if (typeof Cart.has === "function" && Cart.has(productId) && typeof Cart.remove === "function") {
          Cart.remove(productId);
          showToast(`Removed ${product.name || "item"} from cart`);
          return;
        }
        if (typeof Cart.add === "function") {
          Cart.add(productId, qty);
        }
      }

      showToast(`${qty} × ${product.name || "Product"} added to cart`);
    });

    const panel = document.getElementById("panel");

    async function loadReviewsTab() {
  panel.innerHTML = `<p>Loading reviews…</p>`;

  try {
    cachedReviews = await fetchReviews(productId);

    if (panel.dataset.tab === "1") {
      panel.innerHTML = renderReviewsList(
        cachedReviews.reviews,
        cachedReviews.summary
      );
    }
  } catch (error) {
    if (panel.dataset.tab === "1") {
      panel.innerHTML = `
        <p>Could not load reviews: ${toHtmlEntities(error.message)}</p>
      `;
    }
  }
}

    function selectTab(index) {
      panel.dataset.tab = String(index);
      panel.setAttribute("aria-labelledby", `t${index}`);
      information.querySelectorAll(".pd__tab").forEach((btn, i) => {
        btn.setAttribute("aria-selected", String(i === index));
      });

      if (index === 0) {
        panel.innerHTML = renderInformationTab(product);
      } else if (index === 1) {
        loadReviewsTab();
      } else if (index === 2) {
        panel.innerHTML = renderReviewForm();
      }
    }

    selectTab(0);

    information.querySelector(".pd__tabs")?.addEventListener("click", (e) => {
      const tabBtn = e.target.closest(".pd__tab");
      if (!tabBtn) return;
      selectTab(Number(tabBtn.dataset.t));
    });

    panel.addEventListener("click", (e) => {
      const starBtn = e.target.closest(".pd-star-picker .star");
      if (!starBtn) return;

      const picker = starBtn.closest(".pd-star-picker");
      const value = Number(starBtn.dataset.value);
      picker.dataset.rating = String(value);
      picker.querySelectorAll(".star").forEach((s) => {
        s.classList.toggle("active", Number(s.dataset.value) <= value);
      });
    });

    panel.addEventListener("submit", async (e) => {
      if (e.target.id !== "revForm") return;
      e.preventDefault();

      const form = e.target;
      const msg = document.getElementById("revMsg");
      const picker = form.querySelector(".pd-star-picker");
      const user = getSessionUser();

      if (!user || !user.token) {
        if (msg) msg.textContent = "Please sign in before submitting a review.";
        return;
      }

      const payload = {
      customerName: user.fullName || user.name || "",
      rating: Number(picker?.dataset.rating || 5),
      comment: document.getElementById("revComment").value.trim()
};

      if (!payload.customerName || !payload.comment) return;

      try {
        const res = await fetch(`${API_BASE}/products/${encodeURIComponent(productId)}/reviews`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + user.token
          },
          body: JSON.stringify(payload)
        });

        if (!res.ok) throw new Error("Failed to submit review");

        cachedReviews = await fetchReviews(productId);
        form.reset();
        if (picker) {
          picker.dataset.rating = "5";
          picker.querySelectorAll(".star").forEach((s) => s.classList.add("active"));
        }
        if (msg) msg.textContent = "Review posted.";
      } catch {
        if (msg) msg.textContent = "Could not post review.";
      }
    });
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

