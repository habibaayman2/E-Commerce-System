/* orders.js (M6)
 * Read-only Orders view. Fetches GET /api/orders and renders the result.
 * Response shape (routes/orders.js, models/Order.js): a JSON array, newest first, of
 *   { _id, customerName, email, phone, address,
 *     items: [{ productId, name, price, quantity }], total, status, createdAt }
 * No orders are hard-coded and nothing is cached in localStorage.
 */
(function () {
  'use strict';

  // Shared Contract base URL. A page may override it with window.API_BASE before this script.
  var API_BASE = window.API_BASE || 'http://localhost:5000/api';

  var el = {
    loading: document.getElementById('orders-loading'),
    error: document.getElementById('orders-error'),
    errorMessage: document.getElementById('orders-error-message'),
    empty: document.getElementById('orders-empty'),
    wrap: document.getElementById('orders-table-wrap'),
    body: document.getElementById('orders-body'),
    count: document.getElementById('orders-count'),
    refresh: document.getElementById('orders-refresh'),
    retry: document.getElementById('orders-retry')
  };

  function money(n) {
    var v = Number(n);
    return '$' + (isFinite(v) ? v.toFixed(2) : '0.00');
  }

  function formatDate(value) {
    var d = new Date(value);
    if (!value || isNaN(d.getTime())) return '-';
    return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) +
      ' ' + d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
  }

  function text(value) {
    return value === undefined || value === null || value === '' ? '-' : String(value);
  }

  // Builds nodes with textContent only, so order data can never inject HTML.
  function node(tag, className, content) {
    var n = document.createElement(tag);
    if (className) n.className = className;
    if (content !== undefined) n.textContent = content;
    return n;
  }

  function cell(label) {
    var td = document.createElement('td');
    td.setAttribute('data-label', label);
    return td;
  }

  function buildRow(order) {
    var tr = document.createElement('tr');

    var idCell = cell('Order');
    idCell.appendChild(node('span', 'orders__id', '#' + String(order._id || '').slice(-6).toUpperCase()));
    tr.appendChild(idCell);

    tr.appendChild(cell('Date')).textContent = formatDate(order.createdAt);

    tr.appendChild(cell('Customer')).textContent = text(order.customerName);

    var contact = cell('Contact');
    contact.appendChild(node('span', '', text(order.email)));
    contact.appendChild(node('span', 'orders__muted', text(order.phone)));
    tr.appendChild(contact);

    tr.appendChild(cell('Address')).textContent = text(order.address);

    var items = cell('Items');
    var list = node('ul', 'orders__items');
    (Array.isArray(order.items) ? order.items : []).forEach(function (item) {
      var qty = Number(item.quantity) || 0;
      var li = node('li', 'orders__item', text(item.name) + ' \u00D7 ' + qty);
      li.appendChild(node('span', 'orders__muted', money(item.price) + ' each'));
      list.appendChild(li);
    });
    if (!list.children.length) list.appendChild(node('li', 'orders__item', '-'));
    items.appendChild(list);
    tr.appendChild(items);

    tr.appendChild(cell('Total')).appendChild(node('span', 'orders__total', money(order.total)));

    var status = String(order.status || 'pending');
    var statusCell = cell('Status');
    statusCell.appendChild(node('span', 'orders__status orders__status--' + status.toLowerCase().replace(/[^a-z0-9-]/g, ''), status));
    tr.appendChild(statusCell);

    return tr;
  }

  function show(state) {
    el.loading.hidden = state !== 'loading';
    el.error.hidden = state !== 'error';
    el.empty.hidden = state !== 'empty';
    el.wrap.hidden = state !== 'table';
  }

  function render(orders) {
    el.body.textContent = '';
    if (!orders.length) {
      el.count.textContent = '';
      show('empty');
      return;
    }
    orders.forEach(function (order) { el.body.appendChild(buildRow(order)); });
    el.count.textContent = orders.length + (orders.length === 1 ? ' order' : ' orders') + ', newest first';
    show('table');
  }

  function fail(message) {
    el.count.textContent = '';
    el.errorMessage.textContent = message;
    show('error');
  }

  function load() {
    show('loading');
    el.refresh.disabled = true;

    fetch(API_BASE + '/orders')
      .then(function (res) {
        return res.json().catch(function () { return null; }).then(function (data) {
          if (!res.ok) {
            var msg = data && data.message ? data.message : 'The server answered with status ' + res.status + '.';
            throw new Error(msg);
          }
          return data;
        });
      })
      .then(function (data) {
        if (!Array.isArray(data)) throw new Error('Unexpected response from the server (expected a list of orders).');
        render(data);
      })
      .catch(function (err) {
        var network = err instanceof TypeError;
        fail(network
          ? 'Could not reach the server at ' + API_BASE + '. Make sure the backend is running and try again.'
          : 'Could not load orders: ' + err.message);
      })
      .then(function () { el.refresh.disabled = false; });
  }

  el.refresh.addEventListener('click', load);
  el.retry.addEventListener('click', load);
  load();
})();
