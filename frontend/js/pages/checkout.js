(function () {
  'use strict';
  var SHIPPING = 10, FREE_SHIPPING_FROM = 500, TAX_RATE = 0.14;
  var ORDER_KEY = 'electra-last-order';
  var API_BASE = window.API_BASE.replace(/\/api\/?$/, ''); // checkout code adds '/api/...' itself
  var placed = false;
  var submitting = false;
  var catalog = [];

  var $ = function (id) { return document.getElementById(id); };
  var money = function (n) { return '$' + Number(n || 0).toFixed(2); };
  var form = $('checkout-form');
  var submitBtn = form ? form.querySelector('button[type="submit"]') || document.querySelector('button[form="checkout-form"]') : null;

  function normalizeProduct(raw) {
    if (!raw) return null;
    var rawId = raw.id !== undefined ? raw.id : (raw._id !== undefined ? raw._id : raw.productId);
    if (rawId === undefined || rawId === null) return null;
    return {
      id: String(rawId),
      altId: raw._id ? String(raw._id) : '',
      name: raw.name || raw.title || 'Unnamed product',
      price: Number(raw.price) || 0
    };
  }

  function loadCatalog() {
    var fallback = (typeof PRODUCTS !== 'undefined' && Array.isArray(PRODUCTS) ? PRODUCTS : [])
      .map(normalizeProduct).filter(Boolean);

    return fetch(API_BASE + '/api/products')
      .then(function (res) {
        if (!res.ok) throw new Error('Failed to fetch products');
        return res.json();
      })
      .then(function (data) {
        var arr = Array.isArray(data) ? data : (data.products || data.data || []);
        var mapped = arr.map(normalizeProduct).filter(Boolean);
        return mapped.length ? mapped : fallback;
      })
      .catch(function () { return fallback; });
  }

  function findProduct(id) {
    var target = String(id);
    return catalog.find(function (x) {
      return String(x.id) === target || (x.altId && String(x.altId) === target);
    });
  }

  function lines() {
    return Cart.get().map(function (item) {
      var p = findProduct(item.id);
      return p ? { p: p, qty: Number(item.qty) || 1 } : null;
    }).filter(Boolean);
  }

  function totals(list) {
    var subtotal = list.reduce(function (s, l) { return s + l.p.price * l.qty; }, 0);
    var baseShipping = subtotal === 0 || subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING;
    var discInfo = Cart.getDiscount ? Cart.getDiscount() : { code: '', discountAmount: 0, freeShipping: false };
    var discountAmount = discInfo.code ? Math.min(Number(discInfo.discountAmount) || 0, subtotal) : 0;
    var shipping = discInfo.freeShipping ? 0 : baseShipping;

    var discountedSubtotal = Math.max(0, subtotal - discountAmount);
    var tax = discountedSubtotal * TAX_RATE;
    var total = discountedSubtotal + shipping + tax;

    return {
      subtotal: subtotal,
      discount: discountAmount,
      shipping: shipping,
      tax: tax,
      total: total,
      discountCode: discInfo.code || ''
    };
  }

  function ensureCheckoutDiscountRow(subtotal, discountAmount, code) {
    var totalEl = $('total');
    var discountEl = $('discount');
    if (!discountEl && totalEl && totalEl.parentElement) {
      var row = document.createElement('div');
      row.id = 'checkout-discount-row';
      row.style.display = 'flex';
      row.style.justifyContent = 'space-between';
      row.style.margin = '6px 0';
      var lbl = document.createElement('span');
      lbl.textContent = code ? 'Discount (' + code + ')' : 'Discount';
      var val = document.createElement('span');
      val.id = 'discount';
      row.append(lbl, val);
      totalEl.parentElement.insertBefore(row, totalEl);
      discountEl = val;
    }
    if (discountEl) {
      discountEl.textContent = '-' + money(discountAmount);
      if (discountEl.parentElement) {
        discountEl.parentElement.hidden = subtotal === 0 && discountAmount === 0;
      }
    }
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
    ['subtotal', 'shipping', 'tax', 'total'].forEach(function (k) {
      if ($(k)) $(k).textContent = money(t[k]);
    });
    ensureCheckoutDiscountRow(t.subtotal, t.discount, t.discountCode);
  }

  function luhnValid(digits) {
    var sum = 0, alt = false;
    for (var i = digits.length - 1; i >= 0; i--) {
      var n = Number(digits.charAt(i));
      if (alt) {
        n *= 2;
        if (n > 9) n -= 9;
      }
      sum += n;
      alt = !alt;
    }
    return sum % 10 === 0;
  }

  function expiryOk(v) {
    var m = /^(0[1-9]|1[0-2])\s*\/\s*(\d{2})$/.exec(v);
    if (!m) return false;
    var month = Number(m[1]);
    var year = 2000 + Number(m[2]);
    var now = new Date();
    var expEnd = new Date(year, month, 1);
    return expEnd > new Date(now.getFullYear(), now.getMonth(), 1);
  }

  var RULES = {
    name: function (v) {
      if (v.length < 3 || v.length > 100) return 'Please enter your full name (at least 3 characters).';
      if (!/^[a-zA-Z\u0600-\u06FF\s.'-]+$/.test(v)) return 'Name should contain letters only.';
      return true;
    },
    email: function (v) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || v.length > 150) {
        return 'Please enter a valid email address.';
      }
      return true;
    },
    phone: function (v) {
      var digits = v.replace(/[\s()+-]/g, '');
      if (!/^\d{8,15}$/.test(digits)) return 'Please enter a valid phone number (8 to 15 digits).';
      return true;
    },
    address: function (v) {
      if (v.length < 5 || v.length > 200) return 'Please enter a valid street address (at least 5 characters).';
      return true;
    },
    city: function (v) {
      if (v.length < 2 || v.length > 80) return 'Please enter a valid city.';
      if (!/^[a-zA-Z\u0600-\u06FF\s.'-]+$/.test(v)) return 'City name should contain letters only.';
      return true;
    },
    postal: function (v) {
      if (v === '') return true;
      if (!/^[A-Za-z0-9\s-]{3,10}$/.test(v)) return 'Please enter a valid postal code.';
      return true;
    },
    cardNumber: function (v) {
      var digits = v.replace(/[\s-]/g, '');
      if (!/^\d{13,19}$/.test(digits)) return 'Card number must be 13 to 19 digits.';
      if (!luhnValid(digits)) return 'Please enter a valid card number.';
      return true;
    },
    expiry: function (v) {
      return expiryOk(v) || 'Use MM/YY format and make sure the card is not expired.';
    },
    cvc: function (v) {
      var digits = v.trim();
      if (!/^\d{3,4}$/.test(digits)) return 'CVC must be 3 or 4 digits.';
      return true;
    }
  };

  var CARD_FIELDS = ['cardNumber', 'expiry', 'cvc'];
  var payment = function () { return form.elements.payment.value; };

  function clearCardErrors() {
    CARD_FIELDS.forEach(function (id) {
      var input = $(id), error = $(id + '-error');
      if (input) input.removeAttribute('aria-invalid');
      if (error) error.textContent = '';
    });
  }

  function check(id) {
    var input = $(id), error = $(id + '-error');
    if (!input || !error) return true;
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

  function setSubmitting(state) {
    submitting = state;
    if (submitBtn) {
      submitBtn.disabled = state;
      if (!submitBtn.dataset.origText) submitBtn.dataset.origText = submitBtn.textContent;
      submitBtn.textContent = state ? 'Processing...' : submitBtn.dataset.origText;
    }
  }

  Object.keys(RULES).forEach(function (id) {
    var elInput = $(id);
    if (!elInput) return;
    elInput.addEventListener('blur', function () {
      if (activeFields().indexOf(id) >= 0) check(id);
    });
    elInput.addEventListener('input', function () {
      if (id === 'cardNumber' || id === 'cvc') {
        elInput.value = elInput.value.replace(/[^\d\s-]/g, '');
      }
      if (elInput.getAttribute('aria-invalid') === 'true' && activeFields().indexOf(id) >= 0) {
        check(id);
      }
    });
  });

  form.addEventListener('change', function (e) {
    if (e.target.name === 'payment') {
      var isCard = payment() === 'card';
      $('card-fields').hidden = !isCard;
      if (!isCard) clearCardErrors();
    }
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (submitting) return;

    var bad = activeFields().filter(function (id) { return !check(id); });
    if (bad.length) {
      $(bad[0]).focus();
      return;
    }

    var list = lines();
    if (!list.length) {
      render();
      return;
    }

    var t = totals(list);

    var schemaItems = list.map(function (l) {
      return {
        productId: String(l.p.id),
        name: l.p.name,
        price: Number(l.p.price),
        quantity: Number(l.qty)
      };
    });

    var itemsTotal = schemaItems.reduce(function (sum, item) {
      return sum + item.price * item.quantity;
    }, 0);
    var discountedItemsTotal = Math.max(0, itemsTotal - t.discount);

    var street = $('address').value.trim();
    var city = $('city').value.trim();
    var postal = $('postal').value.trim();
    var fullAddress = [street, city, postal].filter(Boolean).join(', ');

    var payload = {
      customerName: $('name').value.trim(),
      email: $('email').value.trim(),
      phone: $('phone').value.trim(),
      address: fullAddress,
      items: schemaItems,
      discountCode: t.discountCode || '',
      discountAmount: Number(t.discount.toFixed(2)),
      total: Number(discountedItemsTotal.toFixed(2))
    };

    setSubmitting(true);

    fetch(API_BASE + '/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(function (res) {
        if (!res.ok) {
          return res.json().then(function (errData) {
            throw new Error(errData.message || ('Order request failed (' + res.status + ')'));
          }).catch(function () {
            throw new Error('Order request failed (' + res.status + ')');
          });
        }
        return res.json();
      })
      .then(function (data) {
        var orderId = (data && (data.id || data.orderId || (data.order && (data.order.id || data.order._id))))
          || ('TN-' + Date.now().toString(36).toUpperCase());

        var localOrder = {
          id: orderId,
          date: new Date().toISOString(),
          items: list.map(function (l) {
            return { id: l.p.id, name: l.p.name, price: l.p.price, qty: l.qty };
          }),
          subtotal: t.subtotal,
          discount: t.discount,
          discountCode: t.discountCode,
          shipping: t.shipping,
          tax: t.tax,
          total: t.total,
          payment: payment(),
          customer: {
            name: payload.customerName,
            email: payload.email,
            phone: payload.phone,
            address: street,
            city: city,
            postal: postal
          }
        };
        try { localStorage.setItem(ORDER_KEY, JSON.stringify(localOrder)); } catch (err) {}

        placed = true;
        setSubmitting(false);
        Cart.clear();
        $('checkout-layout').hidden = true;
        $('checkout-empty').hidden = true;
        $('done-text').textContent = 'Your order number is ' + orderId + '. We sent the details to ' + payload.email + '.';
        $('checkout-done').hidden = false;
      })
      .catch(function (err) {
        setSubmitting(false);
        alert(err.message || 'try again');
      });
  });

  document.addEventListener('cart:updated', render);

  render();
  loadCatalog().then(function (items) {
    catalog = items;
    render();
  });
})();

