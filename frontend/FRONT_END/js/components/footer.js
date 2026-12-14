/* footer.js  (M7)
 * Shared footer. Usage in ANY page:
 *   <div id="footer"></div>
 *   <script src="js/components/footer.js"></script>      (from the root)
 *   <script src="../js/components/footer.js"></script>   (from /pages)
 * It builds its own HTML (no fetch) so it also works when a page is opened via file://
 * Layout follows the Figma footer: logo | 2 link columns | Contact Info | 3 emails, then a copyright bar.
 */
(function () {
  // 1) Project root from this script's own URL -> links work from / and from /pages/
  var me = document.currentScript;
  var ROOT = me.src.replace(/js\/components\/footer\.js.*$/, '');

  // 2) Load footer.css only if the page did not already link it (index.html does)
  if (!document.querySelector('link[href*="footer.css"]')) {
    var link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = ROOT + 'css/sections/footer.css';
    document.head.appendChild(link);
  }

  // 3) Text content - only this block changes when the wording changes
  var BRAND = 'TechNest';
  var LINKS_A = [['Home', 'index.html'], ['Services', 'index.html#services'], ['About Us', 'pages/about.html']];
  var LINKS_B = [['Contact Us', 'pages/about.html#contact'], ['Locations', 'index.html#areas'], ['Privacy policy', '#']];
  var PHONE = '+20 3 555 0100';
  var ADDRESS = 'Alexandria, Egypt';
  var EMAILS = ['support@technest.com', 'sales@technest.com', 'info@technest.com'];
  var SOCIAL = [['LinkedIn', 'in'], ['Instagram', 'ig'], ['Facebook', 'fb']];

  // 4) Inline SVG icons (stroke = currentColor, so they follow the CSS color)
  var ICON = {
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
    pin: '<path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/>',
    in: '<path d="M8 10v7M8 7v.01M12 17v-4a2.5 2.5 0 0 1 5 0v4M12 10v7"/>',
    ig: '<rect x="5" y="5" width="14" height="14" rx="4"/><circle cx="12" cy="12" r="3.2"/><circle cx="16.3" cy="7.7" r=".6"/>',
    fb: '<path d="M14 8h2V5h-2.5A3.5 3.5 0 0 0 10 8.5V11H8v3h2v6h3v-6h2.2l.5-3H13V8.8c0-.5.3-.8 1-.8z"/>'
  };
  function svg(name) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[name] + '</svg>';
  }
  function bullets(items, isLink) {
    return items.map(function (x) {
      return '<li class="footer__item footer__item--bullet">' +
        (isLink ? '<a href="' + ROOT + x[1] + '">' + x[0] + '</a>' : '<span>' + x + '</span>') + '</li>';
    }).join('');
  }

  // 5) HTML (BEM, prefix footer__)
  var html =
    '<footer class="footer" aria-label="Site footer">' +
    '<div class="footer__top"><div class="footer__grid">' +
    '<a class="footer__logo" href="' + ROOT + 'index.html">' + BRAND + '</a>' +
    '<ul class="footer__col">' + bullets(LINKS_A, true) + '</ul>' +
    '<ul class="footer__col">' + bullets(LINKS_B, true) + '</ul>' +
    '<div class="footer__col footer__contact">' +
    '<h3 class="footer__heading footer__item">Contact Info</h3>' +
    '<p class="footer__item"><span class="footer__icon">' + svg('phone') + '</span><span>' + PHONE + '</span></p>' +
    '<p class="footer__item"><span class="footer__icon footer__icon--pin">' + svg('pin') + '</span><span>' + ADDRESS + '</span></p>' +
    '</div>' +
    '<ul class="footer__col">' + bullets(EMAILS, false) + '</ul>' +
    '</div></div>' +
    '<div class="footer__bar"><div class="footer__bar-inner">' +
    '<p class="footer__copy">&copy; 2026 ' + BRAND + '. All Rights Reserved.</p>' +
    '<div class="footer__social">' +
    SOCIAL.map(function (s) { return '<a class="footer__social-link" href="#" aria-label="' + s[0] + '">' + svg(s[1]) + '</a>'; }).join('') +
    '</div>' +
    '</div></div>' +
    '</footer>';

  var host = document.getElementById('footer');
  if (host) host.innerHTML = html;
})();
