(function () {
  function renderStars(rating) {
    const safeRating = Math.max(0, Math.min(5, Number(rating) || 0));
    const fullStars = Math.round(safeRating);
    return '★'.repeat(fullStars) + '☆'.repeat(5 - fullStars);
  }

  function createProductCard(product, options = {}) {
    const {
      productPageBase = 'pages/product.html',
      fallbackImage = 'assets/img/gallery/smartphones.jpg',
    } = options;

    const card = document.createElement('article');
    card.className = 'product-card';
    card.setAttribute('data-product-id', String(product.id ?? ''));

    const productUrl = `${productPageBase}?id=${encodeURIComponent(product.id ?? '')}`;
    const imgSrc = product.image || fallbackImage;
    const imgAlt = product.name ? `${product.name} product image` : 'Electronics product';
    const priceText = typeof product.price === 'number' ? `$${product.price.toFixed(2)}` : String(product.price ?? '');
    const oldPriceHtml =
      typeof product.oldPrice === 'number' && product.oldPrice > product.price
        ? `<span class="product-card__old-price">$${product.oldPrice.toFixed(2)}</span>`
        : '';

    card.innerHTML = `
      <a href="${productUrl}" class="product-card__media">
        <img
          src="${imgSrc}"
          alt="${imgAlt}"
          class="product-card__image"
          loading="lazy"
        />
      </a>
      <div class="product-card__body">
        <div class="product-card__meta">
          <span class="product-card__rating" aria-label="Rating ${product.rating ?? 0} out of 5">
            ${renderStars(product.rating)}
          </span>
        </div>
        <h3 class="product-card__title">
          <a href="${productUrl}" class="product-card__link">${product.name ?? 'Untitled Product'}</a>
        </h3>
        <div class="product-card__footer">
          <div class="product-card__prices">
            <span class="product-card__price">${priceText}</span>
            ${oldPriceHtml}
          </div>
          <button type="button" class="btn btn--primary product-card__btn">
            Add to cart
          </button>
        </div>
      </div>
    `;

    const addBtn = card.querySelector('.product-card__btn');
    if (addBtn) {
      let seen = false;
      const refresh = () => {
        if (card.isConnected) seen = true;
        else if (seen) { document.removeEventListener('cart:updated', refresh); return; }
        if (window.Cart && Cart.paint) Cart.paint(addBtn, product.id);
      };
      addBtn.addEventListener('click', () => {
        if (window.Cart && Cart.toggle) Cart.toggle(product.id);
        else if (window.Cart && Cart.add) Cart.add(product.id, 1);
        else document.dispatchEvent(new CustomEvent('product-card:add-to-cart', { detail: { productId: product.id, qty: 1, product } }));
      });
      document.addEventListener('cart:updated', refresh);
      refresh();
    }

    return card;
  }

  window.ProductCard = {
    create: createProductCard,
  };
})();