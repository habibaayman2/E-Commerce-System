/* checkout.js (M10): shipping form, payment (UI only), summary, validation */
(function () {
  'use strict';
  // Keep these the same as the cart page (js/cart.js)
  var SHIPPING = 10, FREE_SHIPPING_FROM = 500, TAX_RATE = 0.14;
  var ORDER_KEY = 'electra-last-order'; // M8 can read the order from here
  var products = typeof PRODUCTS !== 'undefined' ? PRODUCTS : [];
  var placed = false;

  var $ = function (id) { return document.getElementById(id); };
  var money = function (n) { return '$' + n.toFixed(2); };
  var form = $('checkout-form');

  function lines() {
    return Cart.get().map(function (item) {
      var p = products.find(function (x) { return String(x.id) === String(item.id); });
      return p ? { p: p, qty: item.qty } : null;
    }).filter(Boolean);
  }
  function totals(list) {
    var subtotal = list.reduce(function (s, l) { return s + l.p.price * l.qty; }, 0);
    var shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING;
    var tax = subtotal * TAX_RATE;
    return { subtotal: subtotal, shipping: shipping, tax: tax, total: subtotal + shipping + tax };
  }

  function render() {
    if (placed) return;
    var list = lines();
    $('checkout-empty').hidden = list.length > 0;
    $('checkout-layout').hidden = list.length === 0;
    var ul = $('summary-items');
    ul.textContent = '';
    list.forEach(function (l) {
      var li = document.createElement('li');
      var name = document.createElement('span');
      name.textContent = l.p.name + ' × ' + l.qty;
      var price = document.createElement('span');
      price.textContent = money(l.p.price * l.qty);
      li.append(name, price);
      ul.appendChild(li);
    });
    var t = totals(list);
    Object.keys(t).forEach(function (k) { $(k).textContent = money(t[k]); });
  }

  // ---------- validation ----------
  function expiryOk(v) {
    var m = /^(0[1-9]|1[0-2])\s*\/\s*(\d{2})$/.exec(v);
    return !!m && new Date(2000 + Number(m[2]), Number(m[1]), 1) > new Date();
  }
  var RULES = {
    name: function (v) { return v.length >= 3 || 'Please enter your full name.'; },
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || 'Please enter a valid email address.'; },
    phone: function (v) { return /^\d{8,15}$/.test(v.replace(/[\s()+-]/g, '')) || 'Please enter a valid phone number.'; },
    address: function (v) { return v.length >= 5 || 'Please enter your street address.'; },
    city: function (v) { return v.length >= 2 || 'Please enter your city.'; },
    postal: function (v) { return v === '' || /^[\w -]{3,10}$/.test(v) || 'Please enter a valid postal code.'; },
    cardNumber: function (v) { return /^\d{13,19}$/.test(v.replace(/\s/g, '')) || 'Please enter a valid card number.'; },
    expiry: function (v) { return expiryOk(v) || 'Use MM/YY, and make sure the card has not expired.'; },
    cvc: function (v) { return /^\d{3,4}$/.test(v) || 'Please enter the 3 or 4 digit CVC.'; }
  };
  var CARD_FIELDS = ['cardNumber', 'expiry', 'cvc'];
  var payment = function () { return form.elements.payment.value; };

  function check(id) {
    var input = $(id), error = $(id + '-error');
    var result = RULES[id](input.value.trim());
    var ok = result === true;
    input.setAttribute('aria-invalid', String(!ok));
    error.textContent = ok ? '' : result;
    return ok;
  }
  function activeFields() {
    return Object.keys(RULES).filter(function (id) {
      return payment() === 'card' || CARD_FIELDS.indexOf(id) < 0;
    });
  }

  Object.keys(RULES).forEach(function (id) {
    $(id).addEventListener('blur', function () {
      if (activeFields().indexOf(id) >= 0) check(id);
    });
  });
  form.addEventListener('change', function (e) {
    if (e.target.name === 'payment') $('card-fields').hidden = payment() !== 'card';
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = activeFields().filter(function (id) { return !check(id); });
    if (bad.length) { $(bad[0]).focus(); return; }

    var list = lines();
    if (!list.length) { render(); return; }
    var t = totals(list);
    var order = {
      id: 'TN-' + Date.now().toString(36).toUpperCase(),
      date: new Date().toISOString(),
      items: list.map(function (l) { return { id: l.p.id, name: l.p.name, price: l.p.price, qty: l.qty }; }),
      subtotal: t.subtotal, shipping: t.shipping, tax: t.tax, total: t.total,
      payment: payment(), // never the card details
      customer: {
        name: $('name').value.trim(), email: $('email').value.trim(), phone: $('phone').value.trim(),
        address: $('address').value.trim(), city: $('city').value.trim(), postal: $('postal').value.trim()
      }
    };
    try { localStorage.setItem(ORDER_KEY, JSON.stringify(order)); } catch (err) {}

    placed = true;
    Cart.clear();
    $('checkout-layout').hidden = true;
    $('checkout-empty').hidden = true;
    $('done-text').textContent = 'Your order number is ' + order.id + '. We sent the details to ' + order.customer.email + '.';
    $('checkout-done').hidden = false;
    // M8: to use the confirmation page instead, replace the lines above with
    // location.href = 'order-confirmation.html';
  });

  document.addEventListener('cart:updated', render);
  render();
})();
