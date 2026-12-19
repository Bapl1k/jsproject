(function () {
  'use strict';

  var VALID_LOGIN = 'jsproject@gmail.com';
  var VALID_PASSWORD = 'jsproject';
  var STORAGE_KEY = 'dipol-remembered-account';
  var EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  var PASSWORD_PATTERN = /^[A-Za-z0-9!@#$%^&*._-]{6,32}$/;
  var MESSAGE_CLASSES = [
    'login-message--error',
    'login-message--success',
    'login-message--info',
  ];

  var form = document.getElementById('login-form');
  var loginInput = document.getElementById('login');
  var passwordInput = document.getElementById('password');
  var rememberInput = document.getElementById('remember');
  var message = document.getElementById('login-message');
  var card = document.querySelector('.login-card');
  var toggleButton = document.querySelector('[data-toggle-password]');

  if (!form || !loginInput || !passwordInput || !rememberInput || !message || !card) {
    return;
  }

  function setMessage(text, kind) {
    MESSAGE_CLASSES.forEach(function (className) {
      message.classList.remove(className);
    });
    message.textContent = text;
    message.classList.add('login-message--' + kind);
    message.hidden = false;
  }

  function setFieldError(input, errorId, text) {
    var error = document.getElementById(errorId);

    if (!error) {
      return;
    }

    if (text) {
      input.setAttribute('aria-invalid', 'true');
      error.textContent = text;
      error.hidden = false;
    } else {
      input.removeAttribute('aria-invalid');
      error.textContent = '';
      error.hidden = true;
    }
  }

  function validateLogin(login) {
    if (!login) {
      return 'Введите e-mail.';
    }
    if (!EMAIL_PATTERN.test(login)) {
      return 'Проверьте формат e-mail: например, name@example.com.';
    }
    return '';
  }

  function validatePassword(password) {
    if (!password) {
      return 'Введите пароль.';
    }
    if (!PASSWORD_PATTERN.test(password)) {
      return 'Пароль: от 6 до 32 латинских букв, цифр или символов !@#$%^&*._-';
    }
    return '';
  }

  function readStoredAccount() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return null;
      }
      var parsed = JSON.parse(raw);
      if (
        parsed &&
        typeof parsed.login === 'string' &&
        typeof parsed.password === 'string'
      ) {
        return parsed;
      }
    } catch (error) {
      console.warn('Не удалось прочитать сохранённую сессию.', error);
    }
    return null;
  }

  function storeAccount(login, password) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ login: login, password: password }));
    } catch (error) {
      console.warn('Не удалось сохранить сессию в localStorage.', error);
    }
  }

  function clearStoredAccount() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.warn('Не удалось очистить сохранённую сессию.', error);
    }
  }

  function shakeCard() {
    card.classList.remove('is-shaking');
    void card.offsetWidth;
    card.classList.add('is-shaking');
  }

  function showInvalidInput() {
    setMessage('неверный ввод!', 'error');
    shakeCard();
  }

  var handleSubmit = (event) => {
    event.preventDefault();

    var login = loginInput.value.trim();
    var password = passwordInput.value;
    var loginError = validateLogin(login);
    var passwordError = validatePassword(password);

    setFieldError(loginInput, 'login-error', loginError);
    setFieldError(passwordInput, 'password-error', passwordError);

    if (loginError || passwordError) {
      showInvalidInput();
      return;
    }

    if (login !== VALID_LOGIN || password !== VALID_PASSWORD) {
      showInvalidInput();
      return;
    }

    if (rememberInput.checked) {
      storeAccount(login, password);
    } else {
      clearStoredAccount();
    }

    setMessage('Успешный вход.', 'success');
  };

  var handleLoginInput = () => {
    setFieldError(loginInput, 'login-error', '');
  };

  var handlePasswordInput = () => {
    setFieldError(passwordInput, 'password-error', '');
  };

  var handleRememberChange = () => {
    if (!rememberInput.checked) {
      clearStoredAccount();
    }
  };

  var handlePasswordToggle = () => {
    var isPasswordVisible = passwordInput.type === 'text';
    passwordInput.type = isPasswordVisible ? 'password' : 'text';

    if (toggleButton) {
      toggleButton.textContent = isPasswordVisible ? 'Показать' : 'Скрыть';
      toggleButton.setAttribute('aria-pressed', String(!isPasswordVisible));
    }
  };

  var handleSocialClick = (event) => {
    var button = event.currentTarget;
    var provider = button.getAttribute('data-provider');
    setMessage('Вход через ' + provider + ' пока недоступен в учебном проекте.', 'info');
  };

  function restoreStoredAccount() {
    var saved = readStoredAccount();

    if (!saved) {
      return;
    }

    if (saved.login === VALID_LOGIN && saved.password === VALID_PASSWORD) {
      loginInput.value = saved.login;
      passwordInput.value = saved.password;
      rememberInput.checked = true;
      setMessage('Успешный вход.', 'success');
    } else {
      clearStoredAccount();
    }
  }

  form.addEventListener('submit', handleSubmit);
  loginInput.addEventListener('input', handleLoginInput);
  passwordInput.addEventListener('input', handlePasswordInput);
  rememberInput.addEventListener('change', handleRememberChange);
  card.addEventListener('animationend', function () {
    card.classList.remove('is-shaking');
  });

  if (toggleButton) {
    toggleButton.addEventListener('click', handlePasswordToggle);
  }

  document.querySelectorAll('[data-provider]').forEach(function (button) {
    button.addEventListener('click', handleSocialClick);
  });

  restoreStoredAccount();
})();
