(function () {
  'use strict';

  const CONTAINER_SELECTOR = '[data-navbar]';
  const STYLE_ELEMENT_ID = 'navbar-styles';
  const CART_UPDATED_EVENT = 'cart:updated';
  const MAX_DISPLAYED_COUNT = 99;
  const DESKTOP_MEDIA_QUERY = '(min-width: 1024px)';
  const SESSION_STORAGE_KEY = 'electra-session';

  const LANDING_LINKS = [
    { key: "home", label: "Home", path: "index.html#home" },
    { key: "services", label: "Services", path: "index.html#services" },
    { key: "about", label: "About us", path: "pages/about.html" },
    {
      key: "contact",
      label: "Contact us",
      path: "pages/about.html#contact-box",
    },
    { key: "location", label: "Location", path: "index.html#location" },
  ];

  const APP_LINKS = [
    { key: "home", label: "Home", path: "index.html" },
    { key: "products", label: "Products", path: "pages/products.html" },
    { key: "about", label: "About us", path: "pages/about.html" },
    {
      key: "contact",
      label: "Contact us",
      path: "pages/about.html#contact-box",
    },
  ];

  const ADMIN_EMAILS = [
    "basmalamaher154@gmail.com"
  ];

  const CART_PAGE_PATH = 'pages/cart.html';
  const LOGIN_PAGE_PATH = 'pages/login.html';
  const REGISTER_PAGE_PATH = 'pages/register.html';
  const MANAGE_PAGE_PATH = 'pages/manage.html';
  const DEFAULT_LOGO_TEXT = 'LOGO';
  const DEFAULT_CTA_LABEL = 'Shop Now';
  const DEFAULT_CTA_PATH = 'pages/products.html';

  const CART_ICON_MARKUP =
    '<svg class="navbar__cart-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"  stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
    '<path d="M3 4h2.2l2.1 10.2a1.5 1.5 0 0 0 1.5 1.2h8.4a1.5 1.5 0 0 0 1.5-1.1L20.4 8H6.1"/>' +
    '<circle cx="9.5" cy="19.5" r="1.4"/>' +
    '<circle cx="17" cy="19.5" r="1.4"/>' +
    '</svg>';

  const ACCOUNT_ICON_MARKUP =
    '<svg class="navbar__account-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
    '<circle cx="12" cy="8" r="4"/>' +
    '<path d="M4 20c0-3.5 3.6-6 8-6s8 2.5 8 6"/>' +
    '</svg>';

  const NAVBAR_STYLES = `
.navbar {
  position: relative;
  z-index: var(--z-navbar);
  color: var(--navbar-foreground);
  font-family: var(--font-nav);
}

.navbar--landing {
  --navbar-foreground: var(--color-text-on-image);
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
}

.navbar--app {
  --navbar-foreground: var(--color-text-primary);
  position: sticky;
  top: 0;
  background-color: var(--color-background);
  border-bottom: var(--border-line);
}

.navbar__inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  max-width: var(--container-width);
  min-height: var(--navbar-mobile-height);
  margin-inline: auto;
  padding-inline: var(--navbar-mobile-gutter);
}
.navbar__brand {
    display: inline-flex;
    align-items: center;
    justify-content: flex-start;
    width: 150px;
    height: 55px;
    overflow: hidden;
    text-decoration: none;
}


.navbar__actions {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.navbar__toggle {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--navbar-toggle-gap);
  width: var(--navbar-toggle-size);
  height: var(--navbar-toggle-size);
  padding: 0;
  background: transparent;
  border: 0;
  color: inherit;
  cursor: pointer;
}

.navbar__toggle-bar {
  display: block;
  width: var(--navbar-toggle-bar-width);
  height: var(--navbar-toggle-bar-height);
  background-color: currentColor;
  transition: transform var(--transition-fast), opacity var(--transition-fast);
}

.navbar__toggle[aria-expanded="true"] .navbar__toggle-bar:nth-child(1) {
  transform: translateY(var(--navbar-toggle-open-offset)) rotate(45deg);
}

.navbar__toggle[aria-expanded="true"] .navbar__toggle-bar:nth-child(2) {
  opacity: 0;
}

.navbar__toggle[aria-expanded="true"] .navbar__toggle-bar:nth-child(3) {
  transform: translateY(calc(-1 * var(--navbar-toggle-open-offset))) rotate(-45deg);
}

.navbar__menu {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  display: none;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-6);
  padding: var(--space-6) var(--navbar-mobile-gutter);
  background-color: var(--navbar-menu-background);
  color: var(--color-text-on-image);
}

.navbar--app .navbar__menu {
  background-color: var(--color-background);
  border-bottom: var(--border-line);
  color: var(--color-text-primary);
}

.navbar__menu--open {
  display: flex;
}

.navbar__links {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
  margin: 0;
  padding: 0;
  list-style: none;
}

.navbar__link {
  color: inherit;
  font-size: var(--font-size-nav);
  line-height: var(--line-height-nav);
  letter-spacing: var(--letter-spacing-nav);
  text-decoration: none;
  white-space: nowrap;
  transition: color var(--transition-fast);
}

.navbar__link:hover,
.navbar__link[aria-current="page"] {
  color: var(--color-accent);
}

.navbar .navbar__cta {
  letter-spacing: var(--letter-spacing-nav);
  line-height: var(--line-height-navbar-button);
}

.navbar__cart {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--navbar-cart-size);
  height: var(--navbar-cart-size);
  color: inherit;
  text-decoration: none;
  transition: color var(--transition-fast);
}

.navbar__cart:hover {
  color: var(--color-accent);
}

.navbar__cart-icon {
  width: var(--navbar-cart-icon-size);
  height: var(--navbar-cart-icon-size);
  stroke-width: var(--navbar-cart-icon-stroke-width);
}

.navbar__cart-count {
  position: absolute;
  top: var(--navbar-cart-badge-offset);
  right: 0;
  min-width: var(--navbar-cart-badge-size);
  height: var(--navbar-cart-badge-size);
  padding-inline: var(--navbar-cart-badge-padding-inline);
  background-color: var(--color-accent);
  border-radius: var(--radius-full);
  color: var(--color-on-accent);
  font-family: var(--font-body);
  font-size: var(--font-size-badge);
  font-weight: var(--font-weight-bold);
  line-height: var(--navbar-cart-badge-size);
  text-align: center;
}

.navbar__cart-count[hidden] {
  display: none;
}

.navbar__account {
  position: relative;
}

.navbar__account-toggle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--navbar-cart-size);
  height: var(--navbar-cart-size);
  padding: 0;
  background: transparent;
  border: 0;
  color: inherit;
  cursor: pointer;
  transition: color var(--transition-fast);
}

.navbar__account-toggle:hover,
.navbar__account-toggle[aria-expanded="true"] {
  color: var(--color-accent);
}

.navbar__account-icon {
  width: var(--navbar-cart-icon-size);
  height: var(--navbar-cart-icon-size);
  stroke-width: var(--navbar-cart-icon-stroke-width);
}

.navbar__account-menu {
  position: absolute;
  top: calc(100% + var(--space-2));
  right: 0;
  display: none;
  min-width: 160px;
  margin: 0;
  padding: var(--space-2);
  list-style: none;
  background-color: var(--color-background);
  border: var(--border-width) solid var(--input-border);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-md);
}

.navbar__account-menu--open {
  display: block;
}

.navbar__account-link {
  display: block;
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-md);
  color: var(--color-text-primary);
  font-family: var(--font-body);
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-medium);
  line-height: var(--line-height-body-sm);
  text-decoration: none;
  transition: background-color var(--transition-fast), color var(--transition-fast);
}

.navbar__account-link:hover {
  background-color: var(--color-surface-subtle);
  color: var(--color-accent);
}

.navbar a:focus-visible,
.navbar button:focus-visible {
  outline: var(--focus-outline-width) solid var(--color-focus);
  outline-offset: var(--focus-outline-offset-navbar);
}

@media (min-width: 1024px) {
  .navbar__inner {
    display: block;
    position: relative;
    height: var(--navbar-height);
    min-height: 0;
    padding-inline: 0;
  }

  .navbar__brand {
    position: absolute;
    top: var(--navbar-logo-top);
    left: var(--navbar-gutter);
    font-size: var(--font-size-logo);
  }

  .navbar__toggle {
    display: none;
  }

  .navbar__menu {
    display: contents;
  }

  .navbar__links {
    position: absolute;
    top: var(--navbar-links-top);
    left: var(--navbar-links-left);
    flex-direction: row;
    gap: var(--navbar-link-gap);
  }

  .navbar .navbar__cta {
    position: absolute;
    top: var(--navbar-cta-top);
    right: var(--navbar-gutter);
  }

  .navbar--landing .navbar__cta {
    width: var(--navbar-cta-width);
    height: var(--navbar-cta-height);
  }

  .navbar--landing .navbar__inner::after {
    content: "";
    position: absolute;
    top: var(--navbar-height);
    right: var(--navbar-gutter);
    left: var(--navbar-gutter);
    height: var(--border-width);
    background-color: var(--navbar-divider-color);
  }

  .navbar--app .navbar__inner {
    display: flex;
    height: var(--navbar-app-height);
    padding-inline: var(--navbar-gutter);
  }

  .navbar--app .navbar__brand {
    position: static;
  }

  .navbar--app .navbar__menu {
    display: flex;
    margin-left: var(--space-16);
    background: transparent;
    border-bottom: 0;
    padding: 0;
    position: static;
  }

  .navbar--app .navbar__links {
    position: static;
    flex-direction: row;
  }

  .navbar--app .navbar__actions {
    margin-left: auto;
  }
}
`;

  const cartDisplays = [];

  function readActiveSessionEmail() {
    const storages = [window.localStorage, window.sessionStorage];
    for (let i = 0; i < storages.length; i += 1) {
      try {
        const raw = storages[i] && storages[i].getItem(SESSION_STORAGE_KEY);
        if (!raw) continue;
        const parsed = JSON.parse(raw);
        const email = parsed && parsed.email ? String(parsed.email).trim().toLowerCase() : '';
        if (email) return email;
      } catch (error) {
      }
    }
    return '';
  }

  function isAdminUser() {
    const email = readActiveSessionEmail();
    if (!email) return false;
    const allowed = ADMIN_EMAILS.map(function (addr) {
      return String(addr).trim().toLowerCase();
    });
    return allowed.includes(email);
  }

  function createElement(tagName, className, attributes) {
    const element = document.createElement(tagName);
    if (className) {
      element.className = className;
    }
    Object.keys(attributes || {}).forEach(function (name) {
      element.setAttribute(name, attributes[name]);
    });
    return element;
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ELEMENT_ID)) {
      return;
    }
    const styleElement = createElement('style', '', { id: STYLE_ELEMENT_ID });
    styleElement.textContent = NAVBAR_STYLES;
    document.head.appendChild(styleElement);
  }

  function readCartCount() {
    try {
      if (typeof Cart !== 'undefined' && Cart && typeof Cart.count === 'function') {
        const count = Number(Cart.count());
        return Number.isFinite(count) && count > 0 ? Math.floor(count) : 0;
      }
    } catch (error) {
      return 0;
    }
    return 0;
  }

  function renderCartCount() {
    const count = readCartCount();
    const displayedCount = count > MAX_DISPLAYED_COUNT ? MAX_DISPLAYED_COUNT + '+' : String(count);
    const itemWord = count === 1 ? 'item' : 'items';

    cartDisplays.forEach(function (display) {
      display.countElement.textContent = displayedCount;
      display.countElement.hidden = count === 0;
      display.linkElement.setAttribute('aria-label', 'Cart, ' + count + ' ' + itemWord);
    });
  }

  function buildLinkItem(linkData, basePath, currentKey) {
    const item = createElement('li', 'navbar__item');
    const link = createElement('a', 'navbar__link', { href: basePath + linkData.path });
    link.textContent = linkData.label;
    if (linkData.key === currentKey) {
      link.setAttribute('aria-current', 'page');
    }
    item.appendChild(link);
    return item;
  }

  function buildLinkList(linksData, basePath, currentKey) {
    const list = createElement('ul', 'navbar__links');
    linksData.forEach(function (linkData) {
      list.appendChild(buildLinkItem(linkData, basePath, currentKey));
    });
    return list;
  }

function buildBrand(settings) {
    const brand = createElement('a', 'navbar__brand', {
        href: settings.basePath + 'index.html',
        'aria-label': 'Electra Electronic - Home'
    });

    const logo = createElement('img', 'navbar__logo', {
        src: settings.basePath + 'assets/img/logo.jpg',
        alt: 'Electra Electronic',
        loading: 'eager'
    });

    brand.appendChild(logo);

    return brand;
}

  function buildCallToAction(settings) {
    const button = createElement('a', 'btn btn--light navbar__cta', { href: settings.ctaHref });
    button.textContent = settings.ctaLabel;
    return button;
  }

  function buildCartLink(settings) {
    const link = createElement('a', 'navbar__cart', {
      href: settings.basePath + CART_PAGE_PATH,
      'aria-label': 'Cart, 0 items'
    });
    link.insertAdjacentHTML('beforeend', CART_ICON_MARKUP);

    const countElement = createElement('span', 'navbar__cart-count', { 'aria-hidden': 'true' });
    countElement.textContent = '0';
    countElement.hidden = true;
    link.appendChild(countElement);

    cartDisplays.push({ linkElement: link, countElement: countElement });
    return link;
  }

  function setAccountMenuOpen(button, list, isOpen) {
    button.setAttribute('aria-expanded', String(isOpen));
    list.classList.toggle('navbar__account-menu--open', isOpen);
  }

  function buildAccountMenu(settings, listId) {
    const wrapper = createElement('div', 'navbar__account');
    const button = createElement('button', 'navbar__account-toggle', {
      type: 'button',
      'aria-expanded': 'false',
      'aria-controls': listId,
      'aria-label': 'Account menu'
    });
    button.insertAdjacentHTML('beforeend', ACCOUNT_ICON_MARKUP);

    const list = createElement('ul', 'navbar__account-menu', { id: listId });
    [['Login', LOGIN_PAGE_PATH], ['Register', REGISTER_PAGE_PATH]].forEach(function (entry) {
      const item = createElement('li');
      const link = createElement('a', 'navbar__account-link', { href: settings.basePath + entry[1] });
      link.textContent = entry[0];
      item.appendChild(link);
      list.appendChild(item);
    });

    wrapper.appendChild(button);
    wrapper.appendChild(list);

    const isOpen = function () {
      return button.getAttribute('aria-expanded') === 'true';
    };

    button.addEventListener('click', function () {
      setAccountMenuOpen(button, list, !isOpen());
    });

    wrapper.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && isOpen()) {
        setAccountMenuOpen(button, list, false);
        button.focus();
      }
    });

    document.addEventListener('click', function (event) {
      if (isOpen() && !wrapper.contains(event.target)) {
        setAccountMenuOpen(button, list, false);
      }
    });

    return wrapper;
  }

  function buildToggle(menuId) {
    const toggle = createElement('button', 'navbar__toggle', {
      type: 'button',
      'aria-expanded': 'false',
      'aria-controls': menuId,
      'aria-label': 'Open menu'
    });
    for (let barIndex = 0; barIndex < 3; barIndex += 1) {
      toggle.appendChild(createElement('span', 'navbar__toggle-bar', { 'aria-hidden': 'true' }));
    }
    return toggle;
  }

  function setMenuOpen(toggle, menu, isOpen) {
    toggle.setAttribute('aria-expanded', String(isOpen));
    toggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
    menu.classList.toggle('navbar__menu--open', isOpen);
  }

  function connectMenuBehavior(navElement, toggle, menu) {
    const isMenuOpen = function () {
      return toggle.getAttribute('aria-expanded') === 'true';
    };

    toggle.addEventListener('click', function () {
      setMenuOpen(toggle, menu, !isMenuOpen());
    });

    menu.addEventListener('click', function (event) {
      if (event.target.closest('a')) {
        setMenuOpen(toggle, menu, false);
      }
    });

    navElement.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && isMenuOpen()) {
        setMenuOpen(toggle, menu, false);
        toggle.focus();
      }
    });

    document.addEventListener('click', function (event) {
      if (isMenuOpen() && !navElement.contains(event.target)) {
        setMenuOpen(toggle, menu, false);
      }
    });

    if (typeof window.matchMedia !== 'function') {
      return;
    }
    const mediaQuery = window.matchMedia(DESKTOP_MEDIA_QUERY);
    const closeOnDesktop = function (event) {
      if (event.matches) {
        setMenuOpen(toggle, menu, false);
      }
    };
    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', closeOnDesktop);
    } else if (typeof mediaQuery.addListener === 'function') {
      mediaQuery.addListener(closeOnDesktop);
    }
  }

  function readSettings(container) {
    const data = container.dataset;
    const variant = data.variant === 'landing' ? 'landing' : 'app';
    const basePath = data.basePath || '';

    return {
      variant: variant,
      basePath: basePath,
      currentKey: data.current || '',
      logoText: data.logoText || DEFAULT_LOGO_TEXT,
      ctaLabel: data.ctaLabel || DEFAULT_CTA_LABEL,
      ctaHref: data.ctaHref || basePath + DEFAULT_CTA_PATH
    };
  }

  function mountNavbar(container, index) {
    const settings = readSettings(container);
    const isLanding = settings.variant === 'landing';
    const menuId = 'navbar-menu-' + index;

    const navElement = createElement('nav', 'navbar navbar--' + settings.variant, { 'aria-label': 'Main navigation' });
    const inner = createElement('div', 'navbar__inner');
    const menu = createElement('div', 'navbar__menu', { id: menuId });
    const actions = createElement('div', 'navbar__actions');
    const toggle = buildToggle(menuId);

    const baseLinks = isLanding ? LANDING_LINKS : APP_LINKS;
    const linksData = isAdminUser()
      ? baseLinks.concat([{ key: 'manage', label: 'Manage', path: MANAGE_PAGE_PATH }])
      : baseLinks;
    menu.appendChild(buildLinkList(linksData, settings.basePath, settings.currentKey));

    if (isLanding) {
      menu.appendChild(buildCallToAction(settings));
    } else {
      actions.appendChild(buildCartLink(settings));
      actions.appendChild(buildAccountMenu(settings, 'navbar-account-menu-' + index));
    }

    actions.appendChild(toggle);
    inner.appendChild(buildBrand(settings));
    inner.appendChild(menu);
    inner.appendChild(actions);
    navElement.appendChild(inner);

    container.textContent = '';
    container.appendChild(navElement);

    connectMenuBehavior(navElement, toggle, menu);
  }

  function initializeNavbars() {
    const containers = document.querySelectorAll(CONTAINER_SELECTOR);
    if (containers.length === 0) {
      return;
    }

    injectStyles();
    containers.forEach(function (container, index) {
      if (container.dataset.navbarMounted === 'true') {
        return;
      }
      mountNavbar(container, index);
      container.dataset.navbarMounted = 'true';
    });

    if (document.documentElement.dataset.navbarCartListenerBound !== 'true') {
      document.addEventListener(CART_UPDATED_EVENT, renderCartCount);
      document.documentElement.dataset.navbarCartListenerBound = 'true';
    }
    renderCartCount();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeNavbars);
  } else {
    initializeNavbars();
  }
})();