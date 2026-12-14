/* auth.js (M8) - Login + Register
 *
 * One script for both pages. The page chooses its mode with
 *   <form data-auth-form="login">  or  <form data-auth-form="register">
 *
 * TEMPORARY BACKEND: until the real backend exists, users are kept in
 * localStorage ("electra-users"). Passwords are hashed (SHA-256) before they are
 * stored, but this is a front-end stand-in, NOT real security. Replace the
 * `store` functions below with API calls when the backend is ready.
 *
 * Storage keys (same "electra-" prefix as theme.js):
 *   electra-users    -> [{ id, name, email, passwordHash, createdAt }]
 *   electra-session  -> { id, name, email }   (localStorage if "keep me signed in",
 *                                              otherwise sessionStorage)
 *
 * Query parameters:
 *   ?next=<relative path>   where to go after success (relative paths only)
 *   ?simulate=error         forces the "server unreachable" error state (for QA)
 *
 * No globals are created; everything lives in this closure.
 */
(function () {
  'use strict';

  var USERS_KEY = 'electra-users';
  var SESSION_KEY = 'electra-session';
  var DEFAULT_REDIRECT = '../index.html';
  var REQUEST_DELAY_MS = 700;
  var REDIRECT_DELAY_MS = 1200;
  var MIN_PASSWORD_LENGTH = 8;
  var EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;
  var COMMON_PASSWORDS = [
    'password', 'password1', 'password123', '12345678', '123456789',
    'qwerty123', 'iloveyou', 'admin123', 'welcome1', 'letmein123'
  ];
  var STRENGTH_LABELS = ['', 'Weak', 'Fair', 'Good', 'Strong'];

  var form = document.getElementById('auth-form');
  if (!form) return;

  var mode = form.getAttribute('data-auth-form'); // 'login' | 'register'
  var submitButton = document.getElementById('auth-submit');
  var submitLabel = submitButton.querySelector('.auth__submit-label');
  var idleLabel = submitLabel.textContent;
  var errorBox = document.getElementById('auth-error');
  var successBox = document.getElementById('auth-success');
  var isBusy = false;

  /* ---------- Storage (guarded: storage can be blocked) ---------- */

  function getStore(kind) {
    try {
      return kind === 'session' ? window.sessionStorage : window.localStorage;
    } catch (e) {
      return null;
    }
  }

  function readJSON(store, key, fallback) {
    if (!store) return fallback;
    try {
      var raw = store.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function writeJSON(store, key, value) {
    if (!store) return false;
    try {
      store.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      return false;
    }
  }

  function getUsers() {
    var users = readJSON(getStore('local'), USERS_KEY, []);
    return Array.isArray(users) ? users : [];
  }

  function getSession() {
    var data = readJSON(getStore('local'), SESSION_KEY, null) ||
               readJSON(getStore('session'), SESSION_KEY, null);
    return data && data.email ? data : null;
  }

  function saveSession(user, remember) {
    clearSession();
    var session = { id: user.id, name: user.name, email: user.email };
    var ok = writeJSON(getStore(remember ? 'local' : 'session'), SESSION_KEY, session);
    if (!ok) throw makeError('storage');
  }

  function clearSession() {
    [getStore('local'), getStore('session')].forEach(function (store) {
      try { if (store) store.removeItem(SESSION_KEY); } catch (e) { /* ignore */ }
    });
  }

  /* ---------- Helpers ---------- */

  function makeError(code) {
    var err = new Error(code);
    err.code = code;
    return err;
  }

  function delay(ms) {
    return new Promise(function (resolve) { window.setTimeout(resolve, ms); });
  }

  function hashPassword(email, password) {
    var input = 'electra:' + email + ':' + password;
    function fallback() {
      var h = 5381;
      for (var i = 0; i < input.length; i++) h = ((h << 5) + h + input.charCodeAt(i)) | 0;
      return 'd' + (h >>> 0).toString(16);
    }
    if (window.crypto && window.crypto.subtle && window.TextEncoder) {
      return window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(input))
        .then(function (buffer) {
          return 's' + Array.prototype.map.call(new Uint8Array(buffer), function (b) {
            return ('0' + b.toString(16)).slice(-2);
          }).join('');
        })
        .catch(fallback);
    }
    return Promise.resolve(fallback());
  }

  /* Only relative, same-site paths are allowed as redirect targets. */
  function getRedirectTarget() {
    var match = /[?&]next=([^&#]*)/.exec(window.location.search);
    if (!match) return DEFAULT_REDIRECT;
    var next;
    try { next = decodeURIComponent(match[1]); } catch (e) { return DEFAULT_REDIRECT; }
    var unsafe = !next ||
      /^[a-z][a-z0-9+.\-]*:/i.test(next) ||
      next.indexOf('//') !== -1 ||
      next.indexOf('\\') !== -1 ||
      next.charAt(0) === '/';
    return unsafe ? DEFAULT_REDIRECT : next;
  }

  function shouldSimulateError() {
    return /[?&]simulate=error(&|$)/.test(window.location.search);
  }

  /* ---------- Field and message UI ---------- */

  function errorElementFor(input) {
    var wrapper = input.closest('.auth-field');
    return wrapper ? wrapper.querySelector('.auth-field__error') : null;
  }

  function setFieldError(input, message) {
    var box = errorElementFor(input);
    if (message) {
      input.setAttribute('aria-invalid', 'true');
      if (box) { box.textContent = message; box.hidden = false; }
    } else {
      input.removeAttribute('aria-invalid');
      if (box) { box.textContent = ''; box.hidden = true; }
    }
  }

  function showBox(box, title, message) {
    box.textContent = '';
    var strong = document.createElement('span');
    strong.className = 'auth__alert-title';
    strong.textContent = title;
    box.appendChild(strong);
    box.appendChild(document.createTextNode(message));
    box.hidden = false;
  }

  function hideMessages() {
    errorBox.hidden = true;
    successBox.hidden = true;
  }

  function setBusy(busy, label) {
    isBusy = busy;
    submitButton.classList.toggle('is-loading', busy);
    submitButton.setAttribute('aria-busy', busy ? 'true' : 'false');
    if (busy) submitButton.setAttribute('aria-disabled', 'true');
    else submitButton.removeAttribute('aria-disabled');
    submitLabel.textContent = busy ? label : idleLabel;
  }

  /* ---------- Validation (each returns an error message or '') ---------- */

  function passwordChecks(pw) {
    return {
      length: pw.length >= MIN_PASSWORD_LENGTH,
      lower: /[a-z]/.test(pw),
      upper: /[A-Z]/.test(pw),
      number: /\d/.test(pw),
      symbol: /[^A-Za-z0-9]/.test(pw)
    };
  }

  function passwordLevel(pw) {
    if (!pw) return 0;
    var c = passwordChecks(pw);
    var score = 0;
    if (c.length) score++;
    if (c.lower && c.upper) score++;
    if (c.number) score++;
    if (c.symbol || pw.length >= 12) score++;
    return Math.max(1, score);
  }

  function validateEmail(value) {
    if (!value) return 'Enter your email address.';
    if (!EMAIL_PATTERN.test(value)) return 'Enter a valid email, like name@example.com.';
    return '';
  }

  function validateName(value) {
    if (!value) return 'Enter your full name.';
    if (value.length < 2) return 'Your name needs at least 2 characters.';
    if (!/[A-Za-z\u00C0-\u024F\u0600-\u06FF]/.test(value)) return 'Your name must include letters.';
    return '';
  }

  function validatePassword(value) {
    if (!value) return mode === 'login' ? 'Enter your password.' : 'Create a password.';
    if (mode === 'login') return '';
    var c = passwordChecks(value);
    if (!(c.length && c.lower && c.upper && c.number)) {
      return 'Use at least 8 characters with an uppercase letter, a lowercase letter, and a number.';
    }
    if (COMMON_PASSWORDS.indexOf(value.toLowerCase()) !== -1) {
      return 'That password is too common. Choose one that is harder to guess.';
    }
    return '';
  }

  function validateConfirm(value) {
    var password = form.elements.password.value;
    if (!value) return 'Re-enter your password.';
    if (value !== password) return 'The passwords don\u2019t match. Re-enter them to continue.';
    return '';
  }

  function validateTerms(input) {
    return input.checked ? '' : 'Accept the terms to create your account.';
  }

  function validateField(input) {
    var value = input.type === 'password' ? input.value : input.value.trim();
    var message = '';
    switch (input.name) {
      case 'name': message = validateName(value); break;
      case 'email': message = validateEmail(value); break;
      case 'password': message = validatePassword(value); break;
      case 'confirm': message = validateConfirm(value); break;
      case 'terms': message = validateTerms(input); break;
      default: return true;
    }
    setFieldError(input, message);
    return !message;
  }

  function fieldsToValidate() {
    var names = mode === 'login'
      ? ['email', 'password']
      : ['name', 'email', 'password', 'confirm', 'terms'];
    return names.map(function (name) { return form.elements[name]; });
  }

  /* ---------- Register-only: strength meter + rules ---------- */

  function updateStrength() {
    var meter = document.getElementById('register-strength');
    if (!meter) return;
    var pw = form.elements.password.value;
    var level = passwordLevel(pw);
    var c = passwordChecks(pw);
    var met = { length: c.length, 'case': c.lower && c.upper, number: c.number };

    meter.setAttribute('data-level', String(level));
    document.getElementById('register-strength-label').textContent =
      pw ? 'Password strength: ' + STRENGTH_LABELS[level] : '';

    Array.prototype.forEach.call(meter.querySelectorAll('[data-rule]'), function (item) {
      var isMet = !!met[item.getAttribute('data-rule')];
      item.setAttribute('data-met', isMet ? 'true' : 'false');
      item.querySelector('.auth-rules__state').textContent = isMet ? 'Met: ' : 'Not met: ';
    });
  }

  /* ---------- Actions (swap these for API calls later) ---------- */

  function runLogin(values) {
    return delay(REQUEST_DELAY_MS).then(function () {
      if (shouldSimulateError()) throw makeError('network');
      return hashPassword(values.email, values.password);
    }).then(function (hash) {
      var user = getUsers().filter(function (u) { return u.email === values.email; })[0];
      if (!user || user.passwordHash !== hash) throw makeError('invalid');
      saveSession(user, values.remember);
      return user;
    });
  }

  function runRegister(values) {
    return delay(REQUEST_DELAY_MS).then(function () {
      if (shouldSimulateError()) throw makeError('network');
      var exists = getUsers().some(function (u) { return u.email === values.email; });
      if (exists) throw makeError('exists');
      return hashPassword(values.email, values.password);
    }).then(function (hash) {
      var user = {
        id: 'u_' + Date.now().toString(36),
        name: values.name,
        email: values.email,
        passwordHash: hash,
        createdAt: new Date().toISOString()
      };
      var users = getUsers();
      users.push(user);
      if (!writeJSON(getStore('local'), USERS_KEY, users)) throw makeError('storage');
      saveSession(user, true);
      return user;
    });
  }

  /* ---------- Submit ---------- */

  function collectValues() {
    return {
      name: form.elements.name ? form.elements.name.value.trim() : '',
      email: form.elements.email.value.trim().toLowerCase(),
      password: form.elements.password.value,
      remember: form.elements.remember ? form.elements.remember.checked : true
    };
  }

  function handleFailure(err) {
    var code = err && err.code;
    if (code === 'invalid') {
      showBox(errorBox, 'Sign in failed. ', 'The email or password is incorrect. Check both and try again.');
    } else if (code === 'exists') {
      setFieldError(form.elements.email, 'An account with this email already exists. Sign in instead.');
      form.elements.email.focus();
    } else if (code === 'network') {
      showBox(errorBox, 'Can\u2019t reach the server. ', 'Check your connection and try again in a moment.');
    } else if (code === 'storage') {
      showBox(errorBox, 'Can\u2019t save your details. ', 'Your browser is blocking storage. Allow site data for this page, or use another browser.');
    } else {
      showBox(errorBox, 'Something went wrong. ', 'Try again. If it keeps happening, contact support.');
    }
    if (errorBox.hidden === false) errorBox.scrollIntoView({ block: 'nearest' });
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    if (isBusy) return;
    hideMessages();

    var firstInvalid = null;
    fieldsToValidate().forEach(function (input) {
      if (!validateField(input) && !firstInvalid) firstInvalid = input;
    });
    if (firstInvalid) { firstInvalid.focus(); return; }

    var values = collectValues();
    setBusy(true, mode === 'login' ? 'Signing in\u2026' : 'Creating account\u2026');

    (mode === 'login' ? runLogin(values) : runRegister(values)).then(function (user) {
      var firstName = user.name.split(' ')[0];
      showBox(
        successBox,
        mode === 'login' ? 'Welcome back, ' + firstName + '. ' : 'Account created. ',
        mode === 'login' ? 'Taking you to the store\u2026' : 'You\u2019re signed in. Taking you to the store\u2026'
      );
      submitLabel.textContent = 'Redirecting\u2026';
      window.setTimeout(function () { window.location.assign(getRedirectTarget()); }, REDIRECT_DELAY_MS);
    }).catch(function (err) {
      setBusy(false);
      handleFailure(err);
    });
  });

  /* ---------- Live validation ---------- */

  fieldsToValidate().forEach(function (input) {
    var isCheckbox = input.type === 'checkbox';
    input.addEventListener(isCheckbox ? 'change' : 'blur', function () {
      if (isCheckbox || input.value !== '') validateField(input);
    });
    if (!isCheckbox) {
      input.addEventListener('input', function () {
        if (input.getAttribute('aria-invalid') === 'true') validateField(input);
        if (mode === 'register' && input.name === 'password') {
          updateStrength();
          var confirm = form.elements.confirm;
          if (confirm.value) validateField(confirm);
        }
      });
    }
  });

  /* ---------- Show / hide password ---------- */

  Array.prototype.forEach.call(document.querySelectorAll('[data-toggle-password]'), function (button) {
    var input = document.getElementById(button.getAttribute('aria-controls'));
    button.addEventListener('click', function () {
      var reveal = input.type === 'password';
      input.type = reveal ? 'text' : 'password';
      button.setAttribute('aria-pressed', reveal ? 'true' : 'false');
      button.setAttribute('aria-label', reveal ? 'Hide password' : 'Show password');
    });
  });

  /* ---------- Already signed in ---------- */

  function renderSessionState() {
    var panel = document.getElementById('auth-session');
    var switchLine = document.getElementById('auth-switch');
    var session = getSession();
    var signedIn = !!session;

    panel.hidden = !signedIn;
    form.hidden = signedIn;
    if (switchLine) switchLine.hidden = signedIn;
    if (!signedIn) return;

    document.getElementById('auth-session-text').textContent =
      'You\u2019re signed in as ' + session.name + ' (' + session.email + ').';
    document.getElementById('auth-session-continue').setAttribute('href', getRedirectTarget());
  }

  document.getElementById('auth-signout').addEventListener('click', function () {
    clearSession();
    renderSessionState();
    hideMessages();
    var first = form.querySelector('input:not([type="checkbox"])');
    if (first) first.focus();
  });

  renderSessionState();
  if (mode === 'register') updateStrength();
})();
