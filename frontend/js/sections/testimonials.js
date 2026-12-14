(function () {
  'use strict';

  var REVIEWS = [
    {
      name: 'Stephen',
      rating: 4.3,
      ratingLabel: '4.3 · Verified',
      date: 'November 12, 2026 · 6:40 PM',
      avatar: 'assets/img/testimonials/avatar-1.jpg',
      text: 'Ordered a laptop on Sunday and it arrived Tuesday, perfectly packed. The warranty paperwork was already inside the box. Great service.'
    },
    {
      name: 'Robert',
      rating: 5.0,
      ratingLabel: '5.0 · Verified',
      date: 'November 3, 2026 · 2:15 PM',
      avatar: 'assets/img/testimonials/avatar-2.jpg',
      text: 'The staff helped me compare three smartphones and I ended up with the right one for my budget. Easy return policy gave me confidence.'
    },
    {
      name: 'Karim Fouad',
      rating: 3.2,
      ratingLabel: '3.2 · Verified',
      date: 'October 27, 2026 · 9:05 PM',
      avatar: 'assets/img/testimonials/avatar-3.jpg',
      text: 'Good prices on gaming gear and they matched a competitor offer without any fuss. Delivery took one day longer than promised.'
    },
    {
      name: 'Nour El-Sayed',
      rating: 2.8,
      ratingLabel: '2.8 · Verified',
      date: 'October 15, 2026 · 11:30 AM',
      avatar: 'assets/img/testimonials/avatar-4.jpg',
      text: 'My headphones had a defect and the replacement was sent within two days. Support answered on chat at midnight. Impressive.'
    },
    {
      name: 'Youssef Mahmoud',
      rating: 1.5,
      ratingLabel: '1.5 · Verified',
      date: 'September 30, 2026 · 4:50 PM',
      avatar: 'assets/img/testimonials/avatar-5.jpg',
      text: 'They installed and calibrated my new TV at home. Clean work, friendly technician, and a fair price. Will buy again.'
    }
  ];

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

  renderCards();
  applyPerView();

  if (mobileQuery.addEventListener) { mobileQuery.addEventListener('change', applyPerView); }
  else if (mobileQuery.addListener) { mobileQuery.addListener(applyPerView); }
  window.addEventListener('resize', update);
})();