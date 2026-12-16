(function () {
  'use strict';

  var API_BASE = window.API_BASE || 'http://localhost:5000/api';
  var SESSION_KEY = 'electra-session';
  var DEFAULT_REDIRECT = '../index.html';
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

  var mode = form.getAttribute('data-auth-form');

  var submitButton = document.getElementById('auth-submit');
  var submitLabel = submitButton.querySelector('.auth__submit-label');
  var idleLabel = submitLabel.textContent;

  var errorBox = document.getElementById('auth-error');
  var successBox = document.getElementById('auth-success');

  var isBusy = false;
  var avatarData = ''; // the chosen profile picture (small data URL), empty if none

  /* ---------- Storage ---------- */

  function getStore(kind) {
    try {
      return kind === 'session'
        ? window.sessionStorage
        : window.localStorage;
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

  function getSession() {
    var data =
      readJSON(getStore('local'), SESSION_KEY, null) ||
      readJSON(getStore('session'), SESSION_KEY, null);

    return data && data.email ? data : null;
  }

  function saveSession(user, remember) {
    clearSession();

   var session = {
   id: user.id,
   name: user.name,
   email: user.email,
   avatar: user.avatar || '',
    token: user.token || ''
};

    var ok = writeJSON(
      getStore(remember ? 'local' : 'session'),
      SESSION_KEY,
      session
    );

    if (!ok) {
      throw makeError('storage');
    }
  }

  function clearSession() {
    [getStore('local'), getStore('session')].forEach(function (store) {
      try {
        if (store) {
          store.removeItem(SESSION_KEY);
        }
      } catch (e) {
        // Ignore storage errors while clearing the session.
      }
    });
  }

  /* ---------- Helpers ---------- */

  function makeError(code) {
    var err = new Error(code);
    err.code = code;
    return err;
  }

  /* Only relative, same-site paths are allowed as redirect targets. */

  function getRedirectTarget() {
    var match = /[?&]next=([^&#]*)/.exec(window.location.search);

    if (!match) {
      return DEFAULT_REDIRECT;
    }

    var next;

    try {
      next = decodeURIComponent(match[1]);
    } catch (e) {
      return DEFAULT_REDIRECT;
    }

    var unsafe =
      !next ||
      /^[a-z][a-z0-9+.\-]*:/i.test(next) ||
      next.indexOf('//') !== -1 ||
      next.indexOf('\\') !== -1 ||
      next.charAt(0) === '/';

    return unsafe ? DEFAULT_REDIRECT : next;
  }

  /* ---------- Backend API ---------- */

  function normalizeUser(user) {
  return {
    id: user.id || user._id,
    name: user.fullName || user.name,
    email: user.email,
    avatar: user.avatar || ''
  };
}

  function sendAuthRequest(endpoint, payload) {
    return fetch(API_BASE + '/auth/' + endpoint, {
      method: 'POST',

      headers: {
        'Content-Type': 'application/json'
      },

      body: JSON.stringify(payload)

    }).then(function (response) {

      return response.json().catch(function () {
        return {};
      }).then(function (data) {

        if (!response.ok) {
          var message = data.message || '';

          if (response.status === 401) {
            throw makeError('invalid');
          }

          if (/already|exists|registered/i.test(message)) {
            throw makeError('exists');
          }

          var error = makeError('server');
          error.message = message;

          throw error;
        }

        return data;
      });

    }).catch(function (error) {

      if (error.code) {
        throw error;
      }

      throw makeError('network');
    });
  }

  /* ---------- Login ---------- */

  function runLogin(values) {
    return sendAuthRequest('login', {
      email: values.email,
      password: values.password

    }).then(function (data) {

      if (!data.user) {
        throw makeError('server');
      }

      var user = normalizeUser(data.user);
      user.token = data.token || '';

      if (!user.id || !user.name || !user.email || !user.token) {
        throw makeError('server');
      }

      saveSession(user, values.remember);

      return user;
    });
  }

  /* ---------- Register ---------- */

  function runRegister(values) {
    return sendAuthRequest('register', {
      fullName: values.name,
      email: values.email,
      password: values.password,
      confirmPassword: values.confirm,
      acceptedTerms: true,
      avatar: avatarData

    }).then(function (data) {

      var user = normalizeUser(data.user || data);
      user.token = data.token || '';

      if (!user.id || !user.name || !user.email || !user.token) {
        throw makeError('server');
      }

      // Registration keeps the original behavior:
      // the newly registered user is remembered automatically.
      saveSession(user, true);

      return user;
    });
  }

  /* ---------- Field and message UI ---------- */

  function errorElementFor(input) {
    var wrapper = input.closest('.auth-field');

    return wrapper
      ? wrapper.querySelector('.auth-field__error')
      : null;
  }

  function setFieldError(input, message) {
    var box = errorElementFor(input);

    if (message) {
      input.setAttribute('aria-invalid', 'true');

      if (box) {
        box.textContent = message;
        box.hidden = false;
      }

    } else {
      input.removeAttribute('aria-invalid');

      if (box) {
        box.textContent = '';
        box.hidden = true;
      }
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

    submitButton.setAttribute(
      'aria-busy',
      busy ? 'true' : 'false'
    );

    if (busy) {
      submitButton.setAttribute('aria-disabled', 'true');
    } else {
      submitButton.removeAttribute('aria-disabled');
    }

    submitLabel.textContent = busy ? label : idleLabel;
  }

  /* ---------- Validation ---------- */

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
    if (!value) {
      return 'Enter your email address.';
    }

    if (!EMAIL_PATTERN.test(value)) {
      return 'Enter a valid email, like name@example.com.';
    }

    return '';
  }

  function validateName(value) {
    if (!value) {
      return 'Enter your full name.';
    }

    if (value.length < 2) {
      return 'Your name needs at least 2 characters.';
    }

    if (!/[A-Za-z\u00C0-\u024F\u0600-\u06FF]/.test(value)) {
      return 'Your name must include letters.';
    }

    return '';
  }

  function validatePassword(value) {
    if (!value) {
      return mode === 'login'
        ? 'Enter your password.'
        : 'Create a password.';
    }

    if (mode === 'login') {
      return '';
    }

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

    if (!value) {
      return 'Re-enter your password.';
    }

    if (value !== password) {
      return 'The passwords don\u2019t match. Re-enter them to continue.';
    }

    return '';
  }

  function validateTerms(input) {
    return input.checked
      ? ''
      : 'Accept the terms to create your account.';
  }

  function validateField(input) {
    var value =
      input.type === 'password'
        ? input.value
        : input.value.trim();

    var message = '';

    switch (input.name) {
      case 'name':
        message = validateName(value);
        break;

      case 'email':
        message = validateEmail(value);
        break;

      case 'password':
        message = validatePassword(value);
        break;

      case 'confirm':
        message = validateConfirm(value);
        break;

      case 'terms':
        message = validateTerms(input);
        break;

      default:
        return true;
    }

    setFieldError(input, message);

    return !message;
  }

  function fieldsToValidate() {
    var names = mode === 'login'
      ? ['email', 'password']
      : ['name', 'email', 'password', 'confirm', 'terms'];

    return names.map(function (name) {
      return form.elements[name];
    });
  }

  /* ---------- Register-only: strength meter + rules ---------- */

  function updateStrength() {
    var meter = document.getElementById('register-strength');

    if (!meter) return;

    var pw = form.elements.password.value;
    var level = passwordLevel(pw);
    var c = passwordChecks(pw);

    var met = {
      length: c.length,
      'case': c.lower && c.upper,
      number: c.number
    };

    meter.setAttribute('data-level', String(level));

    document.getElementById('register-strength-label').textContent =
      pw
        ? 'Password strength: ' + STRENGTH_LABELS[level]
        : '';

    Array.prototype.forEach.call(
      meter.querySelectorAll('[data-rule]'),
      function (item) {

        var isMet = !!met[item.getAttribute('data-rule')];

        item.setAttribute(
          'data-met',
          isMet ? 'true' : 'false'
        );

        item.querySelector('.auth-rules__state').textContent =
          isMet ? 'Met: ' : 'Not met: ';
      }
    );
  }

  /* ---------- Collect Form Values ---------- */

  function collectValues() {
    return {
      name: form.elements.name
        ? form.elements.name.value.trim()
        : '',

      email: form.elements.email.value.trim().toLowerCase(),

      password: form.elements.password.value,

      confirm: form.elements.confirm
        ? form.elements.confirm.value
        : '',

      remember: form.elements.remember
        ? form.elements.remember.checked
        : true
    };
  }

  /* ---------- Error Handling ---------- */

  function handleFailure(err) {
    var code = err && err.code;

    if (code === 'invalid') {

      showBox(
        errorBox,
        'Sign in failed. ',
        'The email or password is incorrect. Check both and try again.'
      );

    } else if (code === 'exists') {

      setFieldError(
        form.elements.email,
        'An account with this email already exists. Sign in instead.'
      );

      form.elements.email.focus();

    } else if (code === 'network') {

      showBox(
        errorBox,
        'Can\u2019t reach the server. ',
        'Check your connection and try again in a moment.'
      );

    } else if (code === 'server') {

      showBox(
        errorBox,
        'Request failed. ',
        err.message || 'The server could not process your request. Try again.'
      );

    } else if (code === 'storage') {

      showBox(
        errorBox,
        'Can\u2019t save your details. ',
        'Your browser is blocking storage. Allow site data for this page, or use another browser.'
      );

    } else {

      showBox(
        errorBox,
        'Something went wrong. ',
        'Try again. If it keeps happening, contact support.'
      );
    }

    if (errorBox.hidden === false) {
      errorBox.scrollIntoView({
        block: 'nearest'
      });
    }
  }

  /* ---------- Submit ---------- */

  form.addEventListener('submit', function (event) {
    event.preventDefault();

    if (isBusy) return;

    hideMessages();

    var firstInvalid = null;

    fieldsToValidate().forEach(function (input) {
      if (!validateField(input) && !firstInvalid) {
        firstInvalid = input;
      }
    });

    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    var values = collectValues();

    setBusy(
      true,
      mode === 'login'
        ? 'Signing in\u2026'
        : 'Creating account\u2026'
    );

    var request = mode === 'login'
      ? runLogin(values)
      : runRegister(values);

    request.then(function (user) {

      var firstName = user.name.split(' ')[0];

      showBox(
        successBox,

        mode === 'login'
          ? 'Welcome back, ' + firstName + '. '
          : 'Account created. ',

        mode === 'login'
          ? 'Taking you to the store\u2026'
          : 'You\u2019re signed in. Taking you to the store\u2026'
      );

      submitLabel.textContent = 'Redirecting\u2026';

      window.setTimeout(function () {
        window.location.assign(getRedirectTarget());
      }, REDIRECT_DELAY_MS);

    }).catch(function (err) {

      setBusy(false);
      handleFailure(err);

    });
  });

  /* ---------- Live Validation ---------- */

  fieldsToValidate().forEach(function (input) {
    var isCheckbox = input.type === 'checkbox';

    input.addEventListener(
      isCheckbox ? 'change' : 'blur',
      function () {
        if (isCheckbox || input.value !== '') {
          validateField(input);
        }
      }
    );

    if (!isCheckbox) {
      input.addEventListener('input', function () {

        if (input.getAttribute('aria-invalid') === 'true') {
          validateField(input);
        }

        if (mode === 'register' && input.name === 'password') {

          updateStrength();

          var confirm = form.elements.confirm;

          if (confirm.value) {
            validateField(confirm);
          }
        }
      });
    }
  });

  /* ---------- Show / Hide Password ---------- */

  Array.prototype.forEach.call(
    document.querySelectorAll('[data-toggle-password]'),
    function (button) {

      var input = document.getElementById(
        button.getAttribute('aria-controls')
      );

      button.addEventListener('click', function () {

        var reveal = input.type === 'password';

        input.type = reveal ? 'text' : 'password';

        button.setAttribute(
          'aria-pressed',
          reveal ? 'true' : 'false'
        );

        button.setAttribute(
          'aria-label',
          reveal ? 'Hide password' : 'Show password'
        );
      });
    }
  );

  /* ---------- Register-only: profile picture ---------- */

  function setupAvatar() {
    var input = document.getElementById('register-avatar');
    var preview = document.getElementById('register-avatar-preview');

    input.addEventListener('change', function () {
      var file = input.files[0];

      avatarData = '';
      preview.hidden = true;
      setFieldError(input, '');

      if (!file) return;

      if (file.type.indexOf('image/') !== 0) {
        setFieldError(input, 'Please choose an image file.');
        return;
      }

      var img = new Image();

      img.onload = function () {
        // Draw the photo on a small 150x150 canvas so the saved picture stays tiny
        var canvas = document.createElement('canvas');
        var ctx = canvas.getContext('2d');
        var side = Math.min(img.width, img.height); // square crop from the centre

        canvas.width = 150;
        canvas.height = 150;
        ctx.fillStyle = '#fff'; // white behind transparent PNGs
        ctx.fillRect(0, 0, 150, 150);
        ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 150, 150);

        avatarData = canvas.toDataURL('image/jpeg', 0.8);
        preview.src = avatarData;
        preview.hidden = false;
      };

      img.onerror = function () {
        setFieldError(input, 'We could not read that image. Try another one.');
      };

      img.src = URL.createObjectURL(file);
    });
  }

  /* ---------- Already Signed In ---------- */

  function renderSessionState() {
    var panel = document.getElementById('auth-session');
    var switchLine = document.getElementById('auth-switch');

    var session = getSession();
    var signedIn = !!session;

    panel.hidden = !signedIn;
    form.hidden = signedIn;

    if (switchLine) {
      switchLine.hidden = signedIn;
    }

    if (!signedIn) return;

    document.getElementById('auth-session-text').textContent =
      'You\u2019re signed in as ' +
      session.name +
      ' (' +
      session.email +
      ').';

    document.getElementById('auth-session-continue').setAttribute(
      'href',
      getRedirectTarget()
    );
  }

  /* ---------- Sign Out ---------- */

  document.getElementById('auth-signout').addEventListener(
    'click',
    function () {

      clearSession();

      renderSessionState();
      hideMessages();

      var first = form.querySelector('input:not([type="checkbox"])');

      if (first) {
        first.focus();
      }
    }
  );

  /* ---------- Initialization ---------- */

  renderSessionState();

  if (mode === 'register') {
    updateStrength();
    setupAvatar();
  }

})();