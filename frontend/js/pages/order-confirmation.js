/* order-confirmation.js (M8)
 *
 * DATA CONTRACT WITH M10 (Checkout)
 * ---------------------------------
 * When the customer places an order, checkout.js saves ONE object to
 *   localStorage['electra-last-order']
 * and then redirects to   pages/order-confirmation.html
 * (optionally with ?id=<order id>; if the id does not match, the page shows the empty state).
 *
 * {
 *   id:       'TN-482913',                    // string, shown as the order number
 *   placedAt: '2026-12-10T14:32:00.000Z',     // ISO date string
 *   currency: 'USD',                          // optional, ISO code (default below)
 *   items: [ { id, qty, name?, price?, image? } ], // price = unit price (number)
 *                                                  // image = path as stored in products.js
 *                                                  // name / price / image are looked up in
 *                                                  // PRODUCTS (js/data/products.js) by id when missing
 *   shipping: { fullName, email, phone?, address, city, notes? },
 *   payment:  { method: 'card' | 'cash' | 'wallet', last4? },
 *   totals:   { subtotal, shipping, tax, discount?, total }   // numbers; optional, recomputed if missing
 * }
 *
 * Checkout (M10) is responsible for calling Cart.clear() after saving the order.
 * This page only READS; it never edits the cart.
 *
 * Preview without checkout:  order-confirmation.html?demo=1
 * No globals are created.
 */
(function () {
  'use strict';

  var LAST_ORDER_KEY = 'electra-last-order';
  var DEFAULT_CURRENCY = 'USD'; // change to 'EGP' if the store prices in Egyptian pounds
  var DELIVERY_MIN_DAYS = 3;
  var DELIVERY_MAX_DAYS = 5;
  var DAY_MS = 24 * 60 * 60 * 1000;

  var PAYMENT_LABELS = {
    card: 'Credit or debit card',
    cash: 'Cash on delivery',
    wallet: 'Mobile wallet'
  };

  /* ---------- Small DOM helpers (text only, never innerHTML) ---------- */

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function byId(id) { return document.getElementById(id); }

  function query(name) {
    var match = new RegExp('[?&]' + name + '=([^&#]*)').exec(window.location.search);
    if (!match) return null;
    try { return decodeURIComponent(match[1]); } catch (e) { return null; }
  }

  /* ---------- Data ---------- */

  function readOrder() {
    try {
      var raw = window.localStorage.getItem(LAST_ORDER_KEY);
      var order = raw ? JSON.parse(raw) : null;
      if (!order || !Array.isArray(order.items) || !order.items.length) return null;
      order.items = order.items.map(enrichItem);
      var wanted = query('id');
      if (wanted && String(order.id) !== wanted) return null;
      return order;
    } catch (e) {
      return null;
    }
  }

  /* Fill in name / price / image from PRODUCTS (M9) when the order only stores id + qty. */
  function enrichItem(item) {
    var catalog = Array.isArray(window.PRODUCTS) ? window.PRODUCTS : [];
    var product = catalog.filter(function (p) { return String(p.id) === String(item.id); })[0];
    if (!product) return item;
    return {
      id: item.id,
      qty: item.qty,
      name: item.name || product.name,
      price: typeof item.price === 'number' ? item.price : product.price,
      image: item.image || product.image
    };
  }

  function demoOrder() {
    return {
      id: 'TN-000000',
      placedAt: new Date().toISOString(),
      currency: DEFAULT_CURRENCY,
      items: [
        { id: 9, qty: 1, name: 'WH-1000XM5', price: 349 },
        { id: 10, qty: 2, name: 'AirPods Pro 2', price: 249 },
        { id: 5, qty: 1, name: 'MacBook Air M2', price: 999 }
      ],
      shipping: {
        fullName: 'Sample Customer',
        email: 'sample@example.com',
        phone: '+20 100 000 0000',
        address: '14 Kafr Abdu Street, Roushdy',
        city: 'Alexandria'
      },
      payment: { method: 'card', last4: '4242' }
    };
  }

  function computeTotals(order) {
    var t = order.totals || {};
    var subtotal = typeof t.subtotal === 'number' ? t.subtotal : order.items.reduce(function (sum, item) {
      return sum + (Number(item.price) || 0) * (Number(item.qty) || 0);
    }, 0);
    var shipping = Number(t.shipping) || 0;
    var tax = Number(t.tax) || 0;
    var discount = Number(t.discount) || 0;
    var total = typeof t.total === 'number' ? t.total : subtotal + shipping + tax - discount;
    return { subtotal: subtotal, shipping: shipping, tax: tax, discount: discount, total: total };
  }

  /* ---------- Formatting ---------- */

  function moneyFormatter(currency) {
    try {
      return new Intl.NumberFormat('en-US', { style: 'currency', currency: currency || DEFAULT_CURRENCY });
    } catch (e) {
      return new Intl.NumberFormat('en-US', { style: 'currency', currency: DEFAULT_CURRENCY });
    }
  }

  function formatDate(date, withYear) {
    return date.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: withYear ? 'long' : 'short',
      year: withYear ? 'numeric' : undefined
    });
  }

  function resolveImage(path) {
    if (!path) return '';
    if (/^(https?:|data:|\/|\.\.\/)/i.test(path)) return path;
    return '../' + path;
  }

  /* ---------- Rendering ---------- */

  function renderHeader(order, money, totals, placed) {
    var shipping = order.shipping || {};
    var firstName = String(shipping.fullName || '').trim().split(/\s+/)[0];

    byId('order-lead').textContent =
      (firstName ? 'Thanks, ' + firstName + '. ' : 'Thanks. ') +
      'We\u2019ve received your order and will start preparing it.' +
      (shipping.email ? ' Updates for this order go to ' + shipping.email + '.' : '');
    byId('order-number').textContent = String(order.id);
    byId('order-date').textContent = formatDate(placed, true);
    byId('order-total-meta').textContent = money.format(totals.total);
    document.title = 'Order ' + order.id + ' confirmed | TechNest';
  }

  function renderSteps(placed) {
    var list = byId('order-steps');
    var from = new Date(placed.getTime() + DELIVERY_MIN_DAYS * DAY_MS);
    var to = new Date(placed.getTime() + DELIVERY_MAX_DAYS * DAY_MS);
    var steps = [
      { title: 'Order placed', note: formatDate(placed, true), done: true },
      { title: 'Packed', note: 'We check and pack each item.', done: false },
      { title: 'Shipped', note: 'You\u2019ll get a tracking number.', done: false },
      { title: 'Delivered', note: 'Estimated ' + formatDate(from, false) + ' \u2013 ' + formatDate(to, false), done: false }
    ];

    steps.forEach(function (step) {
      var item = el('li', 'order-steps__item');
      item.setAttribute('data-state', step.done ? 'done' : 'upcoming');
      item.appendChild(el('span', 'order-steps__title', step.title));
      if (step.done) item.appendChild(el('span', 'visually-hidden', ' (completed)'));
      item.appendChild(el('span', 'order-steps__note', step.note));
      list.appendChild(item);
    });
  }

  function renderAddress(shipping) {
    var box = byId('order-address');
    [shipping.fullName, shipping.address, shipping.city, shipping.phone].forEach(function (line, index) {
      if (!line) return;
      box.appendChild(el('span', index === 0 ? 'order__address-name' : 'order__address-line', line));
    });
    if (shipping.notes) {
      box.appendChild(el('span', 'order__address-line', 'Note: ' + shipping.notes));
    }
  }

  function renderPayment(payment) {
    var p = payment || {};
    var label = PAYMENT_LABELS[p.method] || (p.method ? String(p.method) : 'Not specified');
    if (p.method === 'card' && p.last4) label += ' ending in ' + p.last4;
    byId('order-payment').textContent = label;
  }

  function renderItems(order, money) {
    var list = byId('order-items');
    order.items.forEach(function (item) {
      var qty = Number(item.qty) || 1;
      var price = Number(item.price) || 0;
      var row = el('li', 'order-items__row');

      var src = resolveImage(item.image);
      if (src) {
        var img = el('img', 'order-items__image');
        img.src = src;
        img.alt = '';
        img.loading = 'lazy';
        img.addEventListener('error', function () {
          img.remove();
          row.classList.add('order-items__row--no-image');
        });
        row.appendChild(img);
      }

      var info = el('div', 'order-items__info');
      info.appendChild(el('span', 'order-items__name', item.name));
      info.appendChild(el('span', 'order-items__qty', 'Qty ' + qty + ' \u00D7 ' + money.format(price)));
      row.appendChild(info);

      row.appendChild(el('span', 'order-items__price', money.format(price * qty)));
      if (!src) row.classList.add('order-items__row--no-image');
      list.appendChild(row);
    });
  }

  function renderTotals(totals, money) {
    var box = byId('order-totals');
    function row(label, value, modifier) {
      var wrap = el('div', 'order-totals__row' + (modifier ? ' order-totals__row--' + modifier : ''));
      wrap.appendChild(el('dt', null, label));
      wrap.appendChild(el('dd', null, value));
      box.appendChild(wrap);
    }
    row('Subtotal', money.format(totals.subtotal));
    row('Shipping', totals.shipping ? money.format(totals.shipping) : 'Free');
    row('Tax', money.format(totals.tax));
    if (totals.discount) row('Discount', '\u2212' + money.format(totals.discount));
    row('Total', money.format(totals.total), 'grand');
  }

  /* ---------- Init ---------- */

  function show(order, isDemo) {
    var money = moneyFormatter(order.currency);
    var totals = computeTotals(order);
    var parsed = new Date(order.placedAt);
    var placed = isNaN(parsed.getTime()) ? new Date() : parsed;

    renderHeader(order, money, totals, placed);
    renderSteps(placed);
    renderAddress(order.shipping || {});
    renderPayment(order.payment);
    renderItems(order, money);
    renderTotals(totals, money);

    byId('order-demo').hidden = !isDemo;
    byId('order-content').hidden = false;
    byId('order-title').focus();
  }

  function init() {
    byId('order-loading').hidden = true;
    var isDemo = query('demo') === '1';
    var order = isDemo ? demoOrder() : readOrder();

    if (order) show(order, isDemo);
    else byId('order-empty').hidden = false;

    byId('order-print').addEventListener('click', function () { window.print(); });
  }

  init();
})();
