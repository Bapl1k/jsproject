(function () {
  'use strict';

  var VALID_LOGIN = 'jsproject@gmail.com';
  var VALID_PASSWORD = 'jsproject';

  var form = document.querySelector('[data-login-form]');

  if (!form) {
    return;
  }

  var loginInput = form.querySelector('#login');
  var passwordInput = form.querySelector('#password');
  var message = form.querySelector('[data-login-message]');

  function showMessage(text, kind) {
    message.textContent = text;
    message.classList.remove('login-message--error', 'login-message--success');
    message.classList.add('login-message--' + kind);
    message.hidden = false;
  }

  /* Проверяем введённые данные и остаёмся на странице в любом случае. */
  var handleSubmit = (event) => {
    event.preventDefault();

    var login = loginInput.value.trim();
    var password = passwordInput.value;

    if (login === VALID_LOGIN && password === VALID_PASSWORD) {
      showMessage('Успешный вход.', 'success');
    } else {
      showMessage('неверный ввод!', 'error');
    }
  };

  form.addEventListener('submit', handleSubmit);
})();
