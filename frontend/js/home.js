(function () {
  'use strict';

  const API_BASE = 'http://localhost:5000/api';
  const PRODUCT_PAGE = 'product.html';
  const FALLBACK_IMAGE = 'assets/img/gallery/smartphones.jpg';
  const SECTIONS = [
    { key: 'featured', query: '?featured=true', empty: 'No featured products are available right now.' },
    { key: 'newest', query: '?sort=newest&limit=8', empty: 'No new arrivals are available right now.' },
    { key: 'rating', query: '?sort=rating&limit=4', empty: 'No rated products are available right now.' }
  ];

  function escapeText(value) {
    return String(value ?? '').replace(/[&<>"']/g, (char) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[char]);
  }

  function imageUrl(value) {
  const image = String(value || '').trim();

  if (!image) {
    return '/assets/img/gallery/smartphones.jpg';
  }

  if (/^(https?:|data:|blob:)/i.test(image)) {
    return image;
  }

  const cleanPath = image
    .replace(/^\/+/, '')
    .replace(/^(frontend\/)+/i, '')
    .replace(/^(\.\/)+/, '');

  const prefix = window.location.pathname.startsWith('/frontend/')
    ? '/frontend/'
    : '/';

  return prefix + cleanPath;
}

  function setState(key, message, isError) {
    const state = document.querySelector(`[data-products-state="${key}"]`);
    if (!state) return;
    state.textContent = message;
    state.classList.toggle('home-products__state--error', Boolean(isError));
  }

  function renderCard(product) {
    const id = product._id;
    if (!id) return null;
    const href = `${PRODUCT_PAGE}?id=${encodeURIComponent(id)}`;
    const rating = Math.max(0, Math.min(5, Number(product.rating) || 0));
    const stars = `${'★'.repeat(Math.round(rating))}${'☆'.repeat(5 - Math.round(rating))}`;
    const card = document.createElement('article');
    card.className = 'home-products__card';
    card.innerHTML = `
      <a class="home-products__image-link" href="${href}" aria-label="View ${escapeText(product.name)}">
        <img class="home-products__image" src="${escapeText(imageUrl(product.image))}" alt="${escapeText(product.name)}" loading="lazy">
      </a>
      <div class="home-products__card-body">
        <span class="home-products__rating" aria-label="Rated ${rating} out of 5">${stars}</span>
        <h3 class="home-products__name"><a href="${href}">${escapeText(product.name || 'Product')}</a></h3>
        <p class="home-products__price">$${Number(product.price || 0).toFixed(2)}</p>
        <a class="home-products__details" href="${href}">View product</a>
      </div>`;
    const image = card.querySelector('img');
    image.addEventListener('error', () => { image.src = FALLBACK_IMAGE; }, { once: true });
    return card;
  }

  async function loadSection(section) {
    const grid = document.querySelector(`[data-products-grid="${section.key}"]`);
    if (!grid) return;
    setState(section.key, 'Loading products…', false);
    grid.replaceChildren();
    try {
      const response = await fetch(`${API_BASE}/products${section.query}`, {
        headers: { Accept: 'application/json' }
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.message || 'Unable to load products. Please try again.');
      if (!Array.isArray(payload)) throw new Error('The server returned an unexpected products response.');
      const cards = payload.map(renderCard).filter(Boolean);
      if (!cards.length) {
        setState(section.key, section.empty, false);
        return;
      }
      grid.replaceChildren(...cards);
      setState(section.key, '', false);
    } catch (error) {
      setState(section.key, error.message || 'Could not connect to the store. Please try again later.', true);
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    SECTIONS.forEach(loadSection);
  });
})();
