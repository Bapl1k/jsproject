(function () {
  'use strict';

  var form = document.querySelector('[data-login-form]');

  if (!form) {
    return;
  }

  /* Оставляем введённые данные на месте: отправка формы никуда не ведёт. */
  form.addEventListener('submit', function (event) {
    event.preventDefault();
  });
})();
