(function () {
  'use strict';
  var KEY = 'electra-cart';
  var DISCOUNT_KEY = 'electra-discount';
  var API_BASE = window.API_BASE.replace(/\/api\/?$/, ''); // cart code adds '/api/...' itself
  var memory = [];

  var savedDiscountState = {
    code: '',
    discountAmount: 0,
    freeShipping: false,
    label: ''
  };

  function readDiscountFromStorage() {
    try {
      var raw = localStorage.getItem(DISCOUNT_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && parsed.code) {
        return {
          code: String(parsed.code).toUpperCase(),
          discountAmount: Number(parsed.discountAmount) || 0,
          freeShipping: Boolean(parsed.freeShipping),
          label: String(parsed.label || '')
        };
      }
    } catch (e) {}
    return null;
  }

  function writeDiscountToStorage(state) {
    try {
      if (state && state.code) {
        localStorage.setItem(DISCOUNT_KEY, JSON.stringify({
          code: String(state.code).toUpperCase(),
          discountAmount: Number(state.discountAmount) || 0,
          freeShipping: Boolean(state.freeShipping),
          label: String(state.label || '')
        }));
      } else {
        localStorage.removeItem(DISCOUNT_KEY);
      }
    } catch (e) {}
  }

  function initDiscountState() {
    var stored = readDiscountFromStorage();
    savedDiscountState = stored || {
      code: '',
      discountAmount: 0,
      freeShipping: false,
      label: ''
    };
  }

  initDiscountState();

  function get() {
    try {
      var data = JSON.parse(localStorage.getItem(KEY) || '[]');
      return Array.isArray(data) ? data.filter(function (i) { return i && i.qty > 0; }) : [];
    } catch (e) { return memory.slice(); }
  }
  function save(items) {
    memory = items;
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (e) {}
    document.dispatchEvent(new CustomEvent('cart:updated'));
  }
  function same(a, b) { return String(a) === String(b); }
  function clean(qty) { return Math.floor(Number(qty)) || 0; }

  function setQty(id, qty) {
    qty = clean(qty);
    if (qty <= 0) return remove(id);
    var items = get();
    var item = items.find(function (i) { return same(i.id, id); });
    if (item) item.qty = qty; else items.push({ id: String(id), qty: qty });
    save(items);
  }
  function add(id, qty) {
    qty = qty === undefined ? 1 : clean(qty);
    if (qty <= 0) return;
    var item = get().find(function (i) { return same(i.id, id); });
    setQty(id, (item ? item.qty : 0) + qty);
  }
  function remove(id) {
    save(get().filter(function (i) { return !same(i.id, id); }));
  }

  function setDiscountState(state) {
    savedDiscountState = state && state.code
      ? {
          code: String(state.code).toUpperCase(),
          discountAmount: Number(state.discountAmount) || 0,
          freeShipping: Boolean(state.freeShipping),
          label: String(state.label || '')
        }
      : { code: '', discountAmount: 0, freeShipping: false, label: '' };
    writeDiscountToStorage(savedDiscountState);
    document.dispatchEvent(new CustomEvent('cart:updated'));
  }

  function validateCodeWithBackend(code, subtotal) {
    return fetch(API_BASE + '/api/orders/validate-discount', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: code, subtotal: Number(subtotal) || 0 })
    }).then(function (res) {
      return res.json().then(function (data) {
        if (!res.ok || !data || data.valid === false) {
          throw new Error((data && data.message) || 'This discount code is not allowed.');
        }
        return data;
      });
    });
  }

  window.Cart = {
    get: get, add: add, remove: remove, setQty: setQty,
    count: function () { return get().reduce(function (n, i) { return n + i.qty; }, 0); },
    clear: function () {
      setDiscountState(null);
      save([]);
    },
    getDiscount: function () {
      return Object.assign({}, savedDiscountState);
    },
    setDiscount: setDiscountState,
    validateCode: validateCodeWithBackend
  };
  window.Cart.has = function (id) { return get().some(function (i) { return same(i.id, id); }); };
  window.Cart.toggle = function (id) { if (window.Cart.has(id)) remove(id); else add(id, 1); };
  window.Cart.paint = function (button, id) {
    if (button.disabled) return;
    var inCart = window.Cart.has(id);
    button.textContent = inCart ? 'Remove from cart' : 'Add to cart';
    button.style.backgroundColor = inCart ? 'var(--color-accent)' : '';
    button.style.color = inCart ? 'var(--color-on-accent)' : '';
  };

  window.addEventListener('storage', function (e) {
    if (e.key === KEY) {
      document.dispatchEvent(new CustomEvent('cart:updated'));
    } else if (e.key === DISCOUNT_KEY) {
      initDiscountState();
      document.dispatchEvent(new CustomEvent('cart:updated'));
    }
  });

  // -------- Cart Page Renderer --------
  if (!document.getElementById('cart-list')) return;

  var SHIPPING = 10, FREE_SHIPPING_FROM = 500, TAX_RATE = 0.14;
  var list = document.getElementById('cart-list');
  var money = function (n) { return '$' + Number(n || 0).toFixed(2); };
  var catalog = [];
  var currentSubtotal = 0;

  function normalizeProduct(raw) {
    if (!raw) return null;
    var rawId = raw.id !== undefined ? raw.id : (raw._id !== undefined ? raw._id : raw.productId);
    if (rawId === undefined || rawId === null) return null;
    return {
      id: String(rawId),
      altId: raw._id ? String(raw._id) : '',
      name: raw.name || raw.title || 'Unnamed product',
      price: Number(raw.price) || 0,
      stock: typeof raw.stock === 'number' ? raw.stock : undefined,
      image: raw.image || raw.thumbnail || (Array.isArray(raw.images) ? raw.images[0] : '')
    };
  }

  function getFallbackCatalog() {
    if (typeof PRODUCTS !== 'undefined' && Array.isArray(PRODUCTS)) {
      return PRODUCTS.map(normalizeProduct).filter(Boolean);
    }
    return [];
  }

  function mergeCatalogs(primary, secondary) {
    var map = {};
    secondary.forEach(function (item) {
      if (item && item.id) map[String(item.id)] = item;
    });
    primary.forEach(function (item) {
      if (item && item.id) map[String(item.id)] = item;
    });
    return Object.keys(map).map(function (k) { return map[k]; });
  }

  function loadCatalog() {
    var fallback = getFallbackCatalog();
    if (fallback.length) catalog = fallback;

    return fetch(API_BASE + '/api/products')
      .then(function (res) {
        if (!res.ok) throw new Error('Failed to fetch products');
        return res.json();
      })
      .then(function (data) {
        var arr = Array.isArray(data) ? data : (data.products || data.data || []);
        var mapped = arr.map(normalizeProduct).filter(Boolean);
        return mergeCatalogs(mapped, fallback);
      })
      .catch(function () { return fallback; });
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function button(text, label, action, id) {
    var b = el('button', 'btn btn--secondary', text);
    b.type = 'button';
    b.setAttribute('aria-label', label);
    b.dataset.action = action;
    b.dataset.id = id;
    return b;
  }
  function find(id) {
    var target = String(id);
    return catalog.find(function (p) {
      return String(p.id) === target || (p.altId && String(p.altId) === target);
    });
  }
  function imageSrc(p) {
    var src = (p && p.image) || '';
    return !src || /^(data:|https?:|\.\.\/|\/)/.test(src) ? src : '../' + src;
  }

  function row(item) {
    var p = find(item.id) || { name: 'Unavailable product', price: 0 };
    var li = el('li', 'cart__item');
    var img = el('img', 'cart__image');
    img.alt = p.name || '';
    if (imageSrc(p)) img.src = imageSrc(p);

    var info = el('div');
    info.appendChild(el('h2', 'cart__name', p.name));
    info.appendChild(el('p', '', money(p.price) + ' each'));
    var qty = el('div', 'cart__qty');
    var minus = button('−', 'Decrease ' + p.name, 'minus', item.id);
    var plus = button('+', 'Increase ' + p.name, 'plus', item.id);
    minus.disabled = item.qty <= 1;
    plus.disabled = typeof p.stock === 'number' && item.qty >= p.stock;
    qty.append(minus, el('output', '', item.qty), plus);
    info.appendChild(qty);

    var end = el('div', 'cart__end');
    end.append(
      el('span', 'cart__price', money(p.price * item.qty)),
      button('Remove', 'Remove ' + p.name, 'remove', item.id)
    );
    li.append(img, info, end);
    return li;
  }

 function ensureDiscountSummaryElement(subtotal, discountAmount) {
  var taxEl = document.getElementById('tax');
  var totalEl = document.getElementById('total');
  var row = document.getElementById('discount-summary-row');

  var anchorEl = taxEl || totalEl;
  var anchorRow = anchorEl
    ? (anchorEl.closest('div, li, tr, p, .summary__row, .order-summary__row') || anchorEl.parentElement)
    : null;

  if (!row && anchorRow && anchorRow.parentElement) {
    row = document.createElement('div');
    row.id = 'discount-summary-row';
    row.className = anchorRow.className || '';
    row.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:12px;margin:8px 0;font-weight:400;';

    var labelSpan = document.createElement('span');
    labelSpan.textContent = savedDiscountState.code
      ? 'Discount (' + savedDiscountState.code + ')'
      : 'Discount';

    var valSpan = document.createElement('span');
    valSpan.id = 'discount';

    row.append(labelSpan, valSpan);

    if (anchorRow.nextSibling) {
      anchorRow.parentElement.insertBefore(row, anchorRow.nextSibling);
    } else {
      anchorRow.parentElement.appendChild(row);
    }
  } else if (row) {
    var firstSpan = row.querySelector('span:first-child');
    if (firstSpan) {
      firstSpan.textContent = savedDiscountState.code
        ? 'Discount (' + savedDiscountState.code + ')'
        : 'Discount';
    }
  }

  var discountEl = document.getElementById('discount');
  if (discountEl) {
    discountEl.textContent = '-' + money(discountAmount);
  }
  if (row) {
    row.hidden = !savedDiscountState.code && Number(discountAmount) === 0;
  }
}
  function syncActiveDiscountWithSubtotal(subtotal) {
    if (!savedDiscountState.code) {
      return { discountAmount: 0, freeShipping: false };
    }
    if (subtotal <= 0) {
      return { discountAmount: 0, freeShipping: savedDiscountState.freeShipping };
    }
    validateCodeWithBackend(savedDiscountState.code, subtotal)
      .then(function (data) {
        var nextAmount = Number(data.discountAmount) || 0;
        var nextFreeShip = Boolean(data.freeShipping);
        if (
          nextAmount !== savedDiscountState.discountAmount ||
          nextFreeShip !== savedDiscountState.freeShipping
        ) {
          savedDiscountState.discountAmount = nextAmount;
          savedDiscountState.freeShipping = nextFreeShip;
          writeDiscountToStorage(savedDiscountState);
          render();
        }
      })
      .catch(function () {
        setDiscountState(null);
      });

    return {
      discountAmount: Math.min(Number(savedDiscountState.discountAmount) || 0, subtotal),
      freeShipping: Boolean(savedDiscountState.freeShipping)
    };
  }

  function render() {
    var items = Cart.get();
    document.getElementById('cart-empty').hidden = items.length > 0;
    document.getElementById('cart-layout').hidden = items.length === 0;
    list.replaceChildren.apply(list, items.map(row));

    var subtotal = items.reduce(function (sum, i) {
      var p = find(i.id);
      return sum + (p ? p.price * i.qty : 0);
    }, 0);
    currentSubtotal = subtotal;

    var synced = syncActiveDiscountWithSubtotal(subtotal);
    var discountAmount = synced.discountAmount;
    var baseShipping = subtotal === 0 || subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING;
    var shipping = synced.freeShipping ? 0 : baseShipping;
    var discountedSubtotal = Math.max(0, subtotal - discountAmount);
    var tax = discountedSubtotal * TAX_RATE;
    var total = discountedSubtotal + shipping + tax;

    var values = {
      subtotal: subtotal,
      shipping: shipping,
      tax: tax,
      total: total
    };
    Object.keys(values).forEach(function (k) {
      var node = document.getElementById(k);
      if (node) node.textContent = money(values[k]);
    });

    ensureDiscountSummaryElement(subtotal, discountAmount);

    var codeInput = document.getElementById('code') || document.getElementById('discount-code');
    if (codeInput && savedDiscountState.code && !codeInput.value) {
      codeInput.value = savedDiscountState.code;
    }
  }

  list.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-action]');
    if (!b) return;
    var id = b.dataset.id, action = b.dataset.action;
    var item = Cart.get().find(function (i) { return String(i.id) === id; });
    if (!item) return;
    if (action === 'remove') Cart.remove(id);
    else Cart.setQty(id, item.qty + (action === 'plus' ? 1 : -1));
    var again = list.querySelector('[data-action="' + action + '"][data-id="' + id + '"]:not(:disabled)');
    if (again) again.focus();
  });

  var applyBtn = document.getElementById('apply');
  var codeMsg = document.getElementById('code-message');
  if (applyBtn) {
    applyBtn.addEventListener('click', function () {
      var input = document.getElementById('code') || document.getElementById('discount-code');
      var rawCode = (input ? input.value : '').trim().toUpperCase();

      if (!rawCode) {
        setDiscountState(null);
        if (codeMsg) codeMsg.textContent = 'Discount code cleared.';
        render();
        return;
      }

      if (!/^[A-Z0-9_-]{3,20}$/.test(rawCode)) {
        if (codeMsg) codeMsg.textContent = 'Invalid code format.';
        return;
      }

      applyBtn.disabled = true;
      validateCodeWithBackend(rawCode, currentSubtotal)
        .then(function (data) {
          setDiscountState({
            code: data.code || rawCode,
            discountAmount: Number(data.discountAmount) || 0,
            freeShipping: Boolean(data.freeShipping),
            label: data.label || ''
          });
          if (codeMsg) {
            codeMsg.textContent = data.message || ('Applied ' + rawCode);
          }
          render();
        })
        .catch(function (err) {
          setDiscountState(null);
          if (codeMsg) {
            codeMsg.textContent = err.message || 'This discount code is not allowed.';
          }
          render();
        })
        .finally(function () {
          applyBtn.disabled = false;
        });
    });
  }

  document.addEventListener('cart:updated', render);

  render();
  loadCatalog().then(function (items) {
    catalog = items;
    render();
  });
})();
