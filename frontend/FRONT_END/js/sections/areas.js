(function () {
  'use strict';

  var BRANCHES = [
    { name: 'Alexandria', image: 'assets/img/areas/alexandria.jpg', alt: 'Our Alexandria store front' },
    { name: 'Cairo',  image: 'assets/img/areas/cairo.jpg',      alt: 'Our flagship store location' },
    { name: 'Giza',       image: 'assets/img/areas/giza.jpg',       alt: 'Our Giza store' },
    { name: 'Mansoura',   image: 'assets/img/areas/mansoura.jpg',   alt: 'Our Mansoura store' },
    { name: 'Tanta',      image: 'assets/img/areas/tanta.jpg',      alt: 'Our Tanta store' }
  ];

  var slider = document.getElementById('areas-slider');
  var track = slider ? slider.querySelector('.areas__track') : null;
  var root = document.getElementById('areas') || slider;
  var activeTitleEl = document.getElementById('areas-active-title');
  if (!slider || !track) { return; }

  if (!slider.hasAttribute('tabindex')) {
    slider.setAttribute('tabindex', '0');
  }

  var index = Math.min(1, BRANCHES.length - 1);  
  var slides = [];

  function esc(str) {
    return String(str).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function clamp(i) {
    return Math.min(Math.max(i, 0), BRANCHES.length - 1);
  }

  function slotFor(i) {
    var d = i - index;
    return d < -2 ? -2 : (d > 2 ? 2 : d);
  }

  function render() {
    track.innerHTML = BRANCHES.map(function (b, i) {
      return '' +
        '<figure class="areas__slide" data-index="' + i + '" data-slot="' + slotFor(i) + '">' +
          '<img class="areas__img" src="' + esc(b.image) + '" alt="' + esc(b.alt) + '" draggable="false">' +
          '<figcaption class="areas__name">' + esc(b.name) + '</figcaption>' +
        '</figure>';
    }).join('');
    slides = Array.prototype.slice.call(track.children);
  }

  function announce() {
    var currentName = BRANCHES[index].name;
    slider.setAttribute('data-active-index', String(index));
    if (activeTitleEl) {
      activeTitleEl.textContent = currentName;
    }
    document.dispatchEvent(new CustomEvent('areas:change', {
      detail: { index: index, total: BRANCHES.length, name: currentName }
    }));
  }

  function update(silent) {
    slides.forEach(function (s, i) {
      var slot = slotFor(i);
      var active = slot === 0;
      s.setAttribute('data-slot', String(slot));
      s.classList.toggle('areas__slide--active', active);
      s.setAttribute('aria-hidden', active ? 'false' : 'true');
    });
    root.style.setProperty('--areas-index', String(index));
    if (!silent) { announce(); }
  }

  function goTo(i) {
    var next = clamp(i);
    if (next === index) { return; }
    index = next;
    update(false);
  }

  slider.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { goTo(index - 1); e.preventDefault(); }
    if (e.key === 'ArrowRight') { goTo(index + 1); e.preventDefault(); }
  });

  var startX = 0;
  var deltaX = 0;
  var dragging = false;
  var moved = false;

  slider.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse' && e.button !== 0) { return; }
    dragging = true;
    moved = false;
    startX = e.clientX;
    deltaX = 0;
    slider.classList.add('is-dragging');
  });

  slider.addEventListener('pointermove', function (e) {
    if (!dragging) { return; }
    deltaX = e.clientX - startX;
    if (Math.abs(deltaX) > 5) { moved = true; }
  });

  function endDrag() {
    if (!dragging) { return; }
    dragging = false;
    slider.classList.remove('is-dragging');
    if (deltaX < -50) { goTo(index + 1); }
    else if (deltaX > 50) { goTo(index - 1); }
  }

  slider.addEventListener('pointerup', endDrag);
  slider.addEventListener('pointercancel', endDrag);
  slider.addEventListener('pointerleave', endDrag);

  slider.addEventListener('click', function (e) {
    if (moved) { moved = false; return; }
    var slide = e.target.closest('.areas__slide');
    if (slide) { goTo(Number(slide.getAttribute('data-index'))); }
  });

  document.addEventListener('areas:goto', function (e) {
    if (e && e.detail && typeof e.detail.index === 'number') { goTo(e.detail.index); }
  });

  render();
  update(false);
})();