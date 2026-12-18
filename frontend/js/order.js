/* M7: Loads the selected product and submits an order matching backend/models/Order.js. */
(function () {
  'use strict';

  const API_BASE = 'http://localhost:5000/api';
  const params = new URLSearchParams(window.location.search);
  const productId = (params.get('id') || '').trim();
  const form = document.getElementById('order-form');
  const submitButton = document.getElementById('order-submit');
  const productState = document.getElementById('order-product-state');
  const productBox = document.getElementById('order-product');
  const message = document.getElementById('order-message');
  const quantityInput = document.getElementById('order-quantity');
  let selectedProduct = null;

  if (!form) return;

  function money(value) { return `$${Number(value || 0).toFixed(2)}`; }
  function safeText(value) { return String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]); }

  function productImage(value) {
  const src = String(value || '').trim();

  if (!src) {
    return '/assets/img/gallery/smartphones.jpg';
  }

  if (/^(https?:|data:|blob:)/i.test(src)) {
    return src;
  }

  const cleanPath = src
    .replace(/^\/+/, '')
    .replace(/^(frontend\/)+/i, '')
    .replace(/^(\.\/)+/, '');

  const prefix = window.location.pathname.startsWith('/frontend/')
    ? '/frontend/'
    : '/';

  return prefix + cleanPath;
}
  
function showMessage(text, type) {
    message.textContent = text;
    message.className = `order-page__message${type ? ` order-page__message--${type}` : ''}`;
  }
  function showProductError(text) {
    productState.textContent = text;
    productState.classList.add('order-page__state--error');
    submitButton.disabled = true;
    quantityInput.disabled = true;
  }
  function updateSummary() {
    const quantity = Math.max(1, Number(quantityInput.value) || 1);
    document.getElementById('summary-quantity').textContent = String(quantity);
    document.getElementById('summary-total').textContent = selectedProduct ? money(selectedProduct.price * quantity) : '—';
  }

  async function loadProduct() {
    if (!productId) {
      showProductError('No product was selected. Return to the product page and choose a product first.');
      return;
    }
    try {
      const response = await fetch(`${API_BASE}/products/${encodeURIComponent(productId)}`, { headers: { Accept: 'application/json' } });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || (response.status === 404 ? 'Product not found.' : 'Unable to load this product.'));
      selectedProduct = data;
      if (!selectedProduct || !selectedProduct._id) throw new Error('The server returned an invalid product.');
      if (Number(selectedProduct.stock) <= 0) throw new Error('This product is currently out of stock.');

      productBox.innerHTML = `
        <img class="order-product__image" src="${safeText(productImage(selectedProduct.image))}" alt="${safeText(selectedProduct.name)}">
        <div><p class="order-product__name">${safeText(selectedProduct.name)}</p><p class="order-product__meta">${safeText(selectedProduct.category || 'Electronics')} · ${money(selectedProduct.price)}</p></div>`;
      const image = productBox.querySelector('img');
      image.addEventListener('error', () => { image.src = '../assets/img/gallery/smartphones.jpg'; }, { once: true });
      productBox.hidden = false;
      productState.textContent = '';
      document.getElementById('summary-product').textContent = selectedProduct.name;
      document.getElementById('summary-price').textContent = money(selectedProduct.price);
      quantityInput.max = String(Math.max(1, Number(selectedProduct.stock) || 1));
      quantityInput.disabled = false;
      submitButton.disabled = false;
      updateSummary();
    } catch (error) {
      showProductError(error.message || 'Could not connect to the store. Please try again later.');
    }
  }

  function validate() {
    const values = Object.fromEntries(new FormData(form).entries());
    const errors = {};
    if (!values.customerName.trim()) errors.customerName = 'Please enter your full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) errors.email = 'Enter a valid email address.';
    if (!values.phone.trim() || !/^[+()\d\s.-]{7,30}$/.test(values.phone.trim())) errors.phone = 'Enter a valid phone number.';
    if (!values.address.trim()) errors.address = 'Please enter your delivery address.';
    const quantity = Number(values.quantity);
    if (!Number.isInteger(quantity) || quantity < 1) errors.quantity = 'Quantity must be a whole number of at least 1.';
    else if (selectedProduct && quantity > Number(selectedProduct.stock)) errors.quantity = `Only ${selectedProduct.stock} item(s) are available.`;

    form.querySelectorAll('[data-error-for]').forEach((node) => { node.textContent = errors[node.dataset.errorFor] || ''; });
    return { values, errors };
  }

  quantityInput.addEventListener('input', updateSummary);
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!selectedProduct) return;
    showMessage('', '');
    const { values, errors } = validate();
    if (Object.keys(errors).length) {
      showMessage('Please correct the highlighted fields and try again.', 'error');
      return;
    }

    const quantity = Number(values.quantity);
    const orderPayload = {
      customerName: values.customerName.trim(),
      email: values.email.trim(),
      phone: values.phone.trim(),
      address: values.address.trim(),
      items: [{ productId: String(selectedProduct._id), name: selectedProduct.name, price: Number(selectedProduct.price), quantity }],
      total: Number((Number(selectedProduct.price) * quantity).toFixed(2))
    };

    submitButton.disabled = true;
    submitButton.textContent = 'Submitting…';
    try {
      const response = await fetch(`${API_BASE}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(orderPayload)
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || 'The order could not be submitted. Please try again.');
      showMessage(`Thank you, ${orderPayload.customerName}! Your order was submitted successfully. Order reference: ${data._id || 'received'}.`, 'success');
      form.reset();
      quantityInput.value = '1';
      updateSummary();
    } catch (error) {
      showMessage(error.message || 'Could not connect to the server. Please try again.', 'error');
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = 'Submit Order';
    }
  });

  loadProduct();
})();
