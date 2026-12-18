(function () {
  const API_BASE = 'http://localhost:5000/api/products';

  // DOM Elements
  const form = document.getElementById('product-form');
  const formHeading = document.getElementById('form-heading');
  const submitBtn = document.getElementById('submit-btn');
  const cancelEditBtn = document.getElementById('cancel-edit-btn');

  const idInput = document.getElementById('product-id');
  const nameInput = document.getElementById('product-name');
  const categoryInput = document.getElementById('product-category');
  const priceInput = document.getElementById('product-price');
  const stockInput = document.getElementById('product-stock');
  const ratingInput = document.getElementById('product-rating');
  const imageInput = document.getElementById('product-image');
  const descriptionInput = document.getElementById('product-description');
  const featuredInput = document.getElementById('product-featured');

  const feedbackBox = document.getElementById('manage-feedback');
  const feedbackMsg = document.getElementById('manage-feedback-message');

  const countEl = document.getElementById('products-count');
  const loadingEl = document.getElementById('products-loading');
  const errorEl = document.getElementById('products-error');
  const errorMsgEl = document.getElementById('products-error-message');
  const emptyEl = document.getElementById('products-empty');
  const tableWrap = document.getElementById('products-table-wrap');
  const tbody = document.getElementById('products-body');

  const refreshBtn = document.getElementById('products-refresh');
  const retryBtn = document.getElementById('products-retry');

  let productsCache = [];

  function showFeedback(message, type = 'success') {
    feedbackMsg.textContent = message;
    feedbackBox.className = `manage__feedback manage__feedback--${type}`;
    feedbackBox.hidden = false;
    feedbackBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function hideFeedback() {
    feedbackBox.hidden = true;
    feedbackMsg.textContent = '';
  }

  function setTableState(state, message = '') {
    loadingEl.hidden = state !== 'loading';
    errorEl.hidden = state !== 'error';
    emptyEl.hidden = state !== 'empty';
    tableWrap.hidden = state !== 'ready';
    if (state === 'error') {
      errorMsgEl.textContent = message || 'Failed to load products.';
    }
  }

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function resetFormMode() {
    form.reset();
    idInput.value = '';
    formHeading.textContent = 'Add New Product';
    submitBtn.textContent = 'Add Product';
    cancelEditBtn.hidden = true;
  }

  function enterEditMode(product) {
    hideFeedback();
    idInput.value = product._id;
    nameInput.value = product.name || '';
    categoryInput.value = product.category || '';
    priceInput.value = product.price ?? '';
    stockInput.value = product.stock ?? 0;
    ratingInput.value = product.rating ?? '';
    imageInput.value = product.image || '';
    descriptionInput.value = product.description || '';
    featuredInput.checked = Boolean(product.featured);

    formHeading.textContent = `Edit Product: ${product.name}`;
    submitBtn.textContent = 'Update Product';
    cancelEditBtn.hidden = false;
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function renderTable(products) {
    countEl.textContent = `${products.length} product${products.length === 1 ? '' : 's'}`;

    if (!products.length) {
      tbody.innerHTML = '';
      setTableState('empty');
      return;
    }

    tbody.innerHTML = products
      .map((p) => {
        const imgSrc = p.image ? escapeHtml(p.image) : '../assets/img/logo.jpg';
        return `
          <tr data-id="${escapeHtml(p._id)}">
            <td>
              <img class="manage__thumb" src="${imgSrc}" alt="${escapeHtml(p.name)}" onerror="this.src='../assets/img/logo.jpg'">
            </td>
            <td><strong>${escapeHtml(p.name)}</strong></td>
            <td>${escapeHtml(p.category)}</td>
            <td>$${Number(p.price).toFixed(2)}</td>
            <td>${p.stock ?? 0}</td>
            <td>${p.rating ?? '-'}</td>
            <td>${p.featured ? 'Yes' : 'No'}</td>
            <td>
              <div class="manage__actions">
                <button type="button" class="btn btn--secondary btn--sm js-edit" data-id="${escapeHtml(p._id)}">Edit</button>
                <button type="button" class="btn btn--danger btn--sm js-delete" data-id="${escapeHtml(p._id)}">Delete</button>
              </div>
            </td>
          </tr>
        `;
      })
      .join('');

    setTableState('ready');
  }

  async function fetchProducts() {
    setTableState('loading');
    try {
      const res = await fetch(`${API_BASE}?sort=newest`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || `Error ${res.status}`);
      }
      productsCache = Array.isArray(data) ? data : [];
      renderTable(productsCache);
    } catch (err) {
      countEl.textContent = '';
      setTableState('error', err.message || 'Could not connect to server.');
    }
  }

  function buildPayload() {
    const payload = {
      name: nameInput.value.trim(),
      category: categoryInput.value.trim(),
      price: priceInput.value === '' ? '' : Number(priceInput.value),
      description: descriptionInput.value.trim(),
      featured: featuredInput.checked,
    };

    if (stockInput.value !== '') payload.stock = Number(stockInput.value);
    if (ratingInput.value !== '') payload.rating = Number(ratingInput.value);
    if (imageInput.value.trim() !== '') payload.image = imageInput.value.trim();

    return payload;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideFeedback();

    const editingId = idInput.value.trim();
    const isEdit = Boolean(editingId);
    const url = isEdit ? `${API_BASE}/${editingId}` : API_BASE;
    const method = isEdit ? 'PUT' : 'POST';

    submitBtn.disabled = true;
    submitBtn.textContent = isEdit ? 'Updating...' : 'Adding...';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(buildPayload()),
      });

      const data = await res.json();
      if (!res.ok) {
        // Displays exact server validation message (e.g. "name is required", "Invalid id")
        showFeedback(data.message || 'Request failed.', 'error');
        return;
      }

      showFeedback(
        isEdit ? 'Product updated successfully.' : 'Product added successfully.',
        'success'
      );
      resetFormMode();
      await fetchProducts();
    } catch (err) {
      showFeedback(err.message || 'Network error while saving product.', 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = idInput.value ? 'Update Product' : 'Add Product';
    }
  });

  tbody.addEventListener('click', async (e) => {
    const editBtn = e.target.closest('.js-edit');
    if (editBtn) {
      const id = editBtn.dataset.id;
      const product = productsCache.find((item) => item._id === id);
      if (product) enterEditMode(product);
      return;
    }

    const deleteBtn = e.target.closest('.js-delete');
    if (deleteBtn) {
      const id = deleteBtn.dataset.id;
      const product = productsCache.find((item) => item._id === id);
      const label = product ? `"${product.name}"` : 'this product';

      if (!window.confirm(`Are you sure you want to delete ${label}?`)) {
        return;
      }

      hideFeedback();
      deleteBtn.disabled = true;

      try {
        const res = await fetch(`${API_BASE}/${id}`, { method: 'DELETE' });
        const data = await res.json();
        if (!res.ok) {
          showFeedback(data.message || 'Failed to delete product.', 'error');
          deleteBtn.disabled = false;
          return;
        }

        if (idInput.value === id) resetFormMode();
        showFeedback(data.message || 'Product deleted.', 'success');
        await fetchProducts();
      } catch (err) {
        showFeedback(err.message || 'Network error while deleting product.', 'error');
        deleteBtn.disabled = false;
      }
    }
  });

  cancelEditBtn.addEventListener('click', () => {
    hideFeedback();
    resetFormMode();
  });

  refreshBtn.addEventListener('click', () => {
    hideFeedback();
    fetchProducts();
  });

  retryBtn.addEventListener('click', () => {
    hideFeedback();
    fetchProducts();
  });

  
  fetchProducts();
})();