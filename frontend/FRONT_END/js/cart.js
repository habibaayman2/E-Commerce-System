/* cart.js (M10): window.Cart, saved in localStorage, announces cart:updated */
(function () {
  'use strict';
  var KEY = 'electra-cart';
  var memory = []; // backup if localStorage is blocked

  function get() {
    try {
      var data = JSON.parse(localStorage.getItem(KEY) || '[]');
      return Array.isArray(data) ? data.filter(function (i) { return i && i.qty > 0; }) : [];
    } catch (e) { return memory.slice(); }
  }
  function save(items) {
    memory = items;
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (e) { }
    document.dispatchEvent(new CustomEvent('cart:updated'));
  }
  function same(a, b) { return String(a) === String(b); } // "3" from a URL equals 3
  function clean(qty) { return Math.floor(Number(qty)) || 0; }

  function setQty(id, qty) {
    qty = clean(qty);
    if (qty <= 0) return remove(id);
    var items = get();
    var item = items.find(function (i) { return same(i.id, id); });
    if (item) item.qty = qty; else items.push({ id: id, qty: qty });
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

  // window.Cart (not const) so teammates' "if (window.Cart)" checks work
  window.Cart = {
    get: get, add: add, remove: remove, setQty: setQty,
    count: function () { return get().reduce(function (n, i) { return n + i.qty; }, 0); },
    clear: function () { save([]); }
  };

  window.Cart.has = function (id) {
    return get().some(function (i) { return same(i.id, id); });
  };
  window.Cart.toggle = function (id) {
    if (window.Cart.has(id)) remove(id); else add(id, 1);
  };
  window.Cart.paint = function (button, id) {
    if (button.disabled) return;
    var inCart = window.Cart.has(id);
    button.textContent = inCart ? 'Remove from cart' : 'Add to cart';
    button.style.backgroundColor = inCart ? 'var(--color-accent)' : ''; // #FFA600
    button.style.color = inCart ? 'var(--color-on-accent)' : '';
  };

  // Changes made in another tab
  window.addEventListener('storage', function (e) {
    if (e.key === KEY) document.dispatchEvent(new CustomEvent('cart:updated'));
  });
})();

/* Cart page: draws the items and handles the buttons (runs only on cart.html) */
(function () {
  'use strict';
  if (!document.getElementById('cart-list')) return; // other pages stop here
  // Agree these with the team
  var SHIPPING = 10, FREE_SHIPPING_FROM = 500, TAX_RATE = 0.14;

  // Used only until M9's products.js exists
  var MOCK = [
    { id: 1, name: 'Aero 14 Laptop', price: 1199, stock: 5 },
    { id: 3, name: 'Pulse ANC Headphones', price: 229, stock: 10 }
  ];
  var real = typeof PRODUCTS !== 'undefined' && PRODUCTS.length;
  var products = real ? PRODUCTS : MOCK;
  if (!real && !Cart.count()) { Cart.add(1, 1); Cart.add(3, 2); }

  var list = document.getElementById('cart-list');
  var money = function (n) { return '$' + n.toFixed(2); };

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
    return products.find(function (p) { return String(p.id) === String(id); });
  }
  function imageSrc(p) {
    var src = p.image || (p.images && p.images[0]) || '';
    return !src || /^(data:|https?:|\.\.\/|\/)/.test(src) ? src : '../' + src;
  }

  function row(item) {
    var p = find(item.id) || { name: 'Unavailable product', price: 0 };
    var li = el('li', 'cart__item');
    var img = el('img', 'cart__image');
    img.alt = '';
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
    end.append(el('span', 'cart__price', money(p.price * item.qty)),
      button('Remove', 'Remove ' + p.name, 'remove', item.id));
    li.append(img, info, end);
    return li;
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
    var shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING;
    var tax = subtotal * TAX_RATE;
    var values = { subtotal: subtotal, shipping: shipping, tax: tax, total: subtotal + shipping + tax };
    Object.keys(values).forEach(function (k) {
      document.getElementById(k).textContent = money(values[k]);
    });
  }

  list.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-action]');
    if (!b) return;
    var id = b.dataset.id, action = b.dataset.action;
    var item = Cart.get().find(function (i) { return String(i.id) === id; });
    if (!item) return;
    if (action === 'remove') Cart.remove(id);
    else Cart.setQty(id, item.qty + (action === 'plus' ? 1 : -1));
    // keep keyboard users where they were
    var again = list.querySelector('[data-action="' + action + '"][data-id="' + id + '"]:not(:disabled)');
    if (again) again.focus();
  });

  document.getElementById('apply').addEventListener('click', function () {
    document.getElementById('code-message').textContent = 'Discount codes aren’t available yet.';
  });

  document.addEventListener('cart:updated', render);
  render();
})();