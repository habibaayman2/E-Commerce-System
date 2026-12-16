(function () {
  'use strict';

  // Reviews come from GET /api/website-reviews (MongoDB). Nothing is hard-coded here.
  var REVIEWS_URL = (window.API_BASE || 'http://localhost:5000/api') + '/website-reviews?limit=20';
  var REVIEWS = [];

  var STAR_PATH = 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z';
  var ARROW_LEFT = 'M20 12H4M10 18l-6-6 6-6';
  var ARROW_RIGHT = 'M4 12h16M14 6l6 6-6 6';

  var GOOGLE_LOGO_SVG =
    '<svg viewBox="0 0 24 24" aria-hidden="true">' +
      '<path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/>' +
      '<path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/>' +
      '<path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/>' +
      '<path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/>' +
    '</svg>';

  var root = document.getElementById('testimonials');
  if (!root) { return; }

  var viewport = root.querySelector('.testimonials__viewport');
  var track = root.querySelector('.testimonials__track');
  var dotsBox = root.querySelector('.testimonials__dots');
  var prevBtn = root.querySelector('.testimonials__arrow--prev');
  var nextBtn = root.querySelector('.testimonials__arrow--next');
  if (!viewport || !track || !dotsBox || !prevBtn || !nextBtn) { return; }

  var mobileQuery = window.matchMedia('(max-width: 768px)');
  var perView = 2;
  var index = 0;

  function esc(str) {
    return String(str).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  var starUid = 0; 

  function starSvg(fillRatio) {
    var ratio = Math.max(0, Math.min(1, fillRatio));
    var pct = (ratio * 100).toFixed(2) + '%';
    var gradId = 'star-grad-' + (++starUid);

    return '<svg class="testimonials__star" viewBox="0 0 24 24" aria-hidden="true">' +
      '<defs>' +
        '<linearGradient id="' + gradId + '">' +
          '<stop offset="' + pct + '" stop-color="#f59e0b"/>' + 
          '<stop offset="' + pct + '" stop-color="#888888"/>' + 
        '</linearGradient>' +
      '</defs>' +
      '<path fill="url(#' + gradId + ')" d="' + STAR_PATH + '"/>' +
    '</svg>';
  }

  function stars(rating) {
    var out = '';
    for (var i = 1; i <= 5; i++) {
      var fillRatio = rating - (i - 1);
      out += starSvg(fillRatio);
    }
    return '<div class="testimonials__stars" role="img" aria-label="' + rating + ' out of 5 stars">' + out + '</div>';
  }

function arrowSvg(path) {
  return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
    'stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + path + '"/></svg>';
}
  function maxIndex() { return Math.max(0, REVIEWS.length - perView); }

  function gapPx() {
    var g = parseFloat(window.getComputedStyle(track).columnGap);
    return isNaN(g) ? 0 : g;
  }

  function stepPx() {
    var card = track.children[0];
    return card ? card.getBoundingClientRect().width + gapPx() : 0;
  }

  function formatDate(value) {
    var d = new Date(value);
    if (isNaN(d.getTime())) { return ''; }
    return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) +
      ' \u00b7 ' + d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  }

  function initialAvatar(name) {
    var letter = String(name || '?').trim().charAt(0).toUpperCase() || '?';
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80">' +
      '<rect width="80" height="80" fill="#64748b"/>' +
      '<text x="40" y="53" font-size="38" font-family="Arial, sans-serif" fill="#ffffff" text-anchor="middle">' +
      letter.replace(/[<>&]/g, '') + '</text></svg>';
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }

  // API review { name, rating, comment, avatar, verified, createdAt } -> card data
  function normalizeReview(r) {
    var rating = Math.max(0, Math.min(5, Number(r.rating) || 0));
    return {
      name: r.name || 'Customer',
      rating: rating,
      ratingLabel: rating.toFixed(1) + (r.verified === false ? '' : ' \u00b7 Verified'),
      date: formatDate(r.createdAt),
      avatar: r.avatar || initialAvatar(r.name),
      text: r.comment || ''
    };
  }

  var statusEl = document.createElement('p');
  statusEl.className = 'testimonials__state';
  statusEl.setAttribute('role', 'status');
  statusEl.setAttribute('aria-live', 'polite');
  viewport.parentNode.insertBefore(statusEl, viewport);

  function setStatus(message) { statusEl.textContent = message || ''; statusEl.hidden = !message; }

  function loadReviews() {
    setStatus('Loading reviews\u2026');
    fetch(REVIEWS_URL, { headers: { Accept: 'application/json' } })
      .then(function (res) {
        return res.json().catch(function () { return null; }).then(function (data) {
          if (!res.ok) { throw new Error((data && data.message) || 'Could not load reviews.'); }
          return data;
        });
      })
      .then(function (data) {
        REVIEWS = (Array.isArray(data) ? data : []).map(normalizeReview);
        index = 0;
        dotsBox.innerHTML = '';
        renderCards();
        applyPerView();
        setStatus(REVIEWS.length ? '' : 'No reviews yet. Be the first to leave one!');
      })
      .catch(function (err) {
        REVIEWS = [];
        track.innerHTML = '';
        dotsBox.innerHTML = '';
        applyPerView();
        setStatus('Could not load reviews right now. ' + (err && err.message ? err.message : ''));
      });
  }

  function renderCards() {
    track.innerHTML = REVIEWS.map(function (r) {
      return '' +
        '<article class="testimonials__card">' +
          '<div class="testimonials__badge" aria-label="Google Review">' + GOOGLE_LOGO_SVG + '</div>' +
          '<img class="testimonials__avatar" src="' + esc(r.avatar) + '" alt="Photo of ' + esc(r.name) + '" loading="lazy">' +
          '<div class="testimonials__content">' +
            '<h3 class="testimonials__name">' + esc(r.name) + '</h3>' +
            '<span class="testimonials__date">' + esc(r.date) + '</span>' +
            '<div class="testimonials__rating-row">' +
              stars(r.rating) +
              '<span class="testimonials__rating-meta">' + esc(r.ratingLabel || '') + '</span>' +
            '</div>' +
            '<p class="testimonials__text">' + esc(r.text) + '</p>' +
          '</div>' +
        '</article>';
    }).join('');
  }

  function renderDots() {
    var html = '';
    for (var i = 0; i <= maxIndex(); i++) {
      html += '<button type="button" class="testimonials__dot" data-index="' + i +
        '" aria-label="Go to slide ' + (i + 1) + '"></button>';
    }
    dotsBox.innerHTML = html;
  }

  function update() {
    index = Math.min(Math.max(index, 0), maxIndex());
    track.style.transform = 'translateX(' + (-index * stepPx()) + 'px)';

    var dots = dotsBox.children;
    for (var i = 0; i < dots.length; i++) {
      var active = i === index;
      dots[i].classList.toggle('testimonials__dot--active', active);
      if (active) { dots[i].setAttribute('aria-current', 'true'); }
      else { dots[i].removeAttribute('aria-current'); }
    }
    prevBtn.disabled = index === 0;
    nextBtn.disabled = index === maxIndex();
  }

  function goTo(i) { index = i; update(); }

  function applyPerView() {
    var next = mobileQuery.matches ? 1 : 2;
    var changed = next !== perView || !dotsBox.children.length;
    perView = next;
    root.style.setProperty('--testimonials-per-view', String(perView));
    if (changed) { renderDots(); }
    update();
  }

  prevBtn.innerHTML = arrowSvg(ARROW_LEFT);
  nextBtn.innerHTML = arrowSvg(ARROW_RIGHT);
  prevBtn.addEventListener('click', function () { goTo(index - 1); });
  nextBtn.addEventListener('click', function () { goTo(index + 1); });

  dotsBox.addEventListener('click', function (e) {
    var dot = e.target.closest('.testimonials__dot');
    if (dot) { goTo(Number(dot.getAttribute('data-index'))); }
  });

  viewport.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { goTo(index - 1); e.preventDefault(); }
    if (e.key === 'ArrowRight') { goTo(index + 1); e.preventDefault(); }
  });

  var startX = 0;
  var deltaX = 0;
  var dragging = false;

  viewport.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse' && e.button !== 0) { return; }
    dragging = true;
    startX = e.clientX;
    deltaX = 0;
    viewport.classList.add('is-dragging');
    track.classList.add('is-dragging');
    if (viewport.setPointerCapture) { viewport.setPointerCapture(e.pointerId); }
  });

  viewport.addEventListener('pointermove', function (e) {
    if (!dragging) { return; }
    deltaX = e.clientX - startX;
    track.style.transform = 'translateX(' + (-index * stepPx() + deltaX) + 'px)';
  });

  function endDrag() {
    if (!dragging) { return; }
    dragging = false;
    viewport.classList.remove('is-dragging');
    track.classList.remove('is-dragging');
    var threshold = Math.min(80, stepPx() / 4);
    if (deltaX < -threshold) { index += 1; }
    else if (deltaX > threshold) { index -= 1; }
    update();
  }
  viewport.addEventListener('pointerup', endDrag);
  viewport.addEventListener('pointercancel', endDrag);

  loadReviews();

  if (mobileQuery.addEventListener) { mobileQuery.addEventListener('change', applyPerView); }
  else if (mobileQuery.addListener) { mobileQuery.addListener(applyPerView); }
  window.addEventListener('resize', update);
})();
