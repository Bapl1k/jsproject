import { authenticate } from './auth';
import { clearCredentials, restoreAccount, saveCredentials } from './session';
import type { MessageKind, StorageLike } from './types';

const MESSAGE_CLASSES: readonly string[] = [
  'login-message--error',
  'login-message--success',
  'login-message--info',
];

function requireElement<T extends HTMLElement>(doc: Document, selector: string): T {
  const element = doc.querySelector<T>(selector);

  if (!element) {
    throw new Error(`Не найден обязательный элемент интерфейса: ${selector}`);
  }

  return element;
}

export function getBrowserStorage(): StorageLike | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function initLoginPage(
  doc: Document = document,
  storage: StorageLike | null = getBrowserStorage(),
): void {
  const form = requireElement<HTMLFormElement>(doc, '#login-form');
  const loginInput = requireElement<HTMLInputElement>(doc, '#login');
  const passwordInput = requireElement<HTMLInputElement>(doc, '#password');
  const rememberInput = requireElement<HTMLInputElement>(doc, '#remember');
  const message = requireElement<HTMLElement>(doc, '#login-message');
  const card = requireElement<HTMLElement>(doc, '.login-card');
  const toggleButton = doc.querySelector<HTMLButtonElement>('[data-toggle-password]');
  const socialButtons = Array.from(doc.querySelectorAll<HTMLButtonElement>('[data-provider]'));

  function setMessage(text: string, kind: MessageKind): void {
    for (const className of MESSAGE_CLASSES) {
      message.classList.remove(className);
    }

    message.textContent = text;
    message.classList.add(`login-message--${kind}`);
    message.hidden = false;
  }

  function setFieldError(input: HTMLInputElement, errorId: string, text: string): void {
    const error = doc.getElementById(errorId);

    if (!(error instanceof HTMLElement)) {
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

  function shakeCard(): void {
    card.classList.remove('is-shaking');
    void card.offsetWidth;
    card.classList.add('is-shaking');
  }

  const handleSubmit = (event: SubmitEvent): void => {
    event.preventDefault();

    const outcome = authenticate({
      login: loginInput.value,
      password: passwordInput.value,
    });

    setFieldError(loginInput, 'login-error', outcome.fieldErrors.login);
    setFieldError(passwordInput, 'password-error', outcome.fieldErrors.password);

    if (outcome.status === 'error') {
      setMessage(outcome.message, 'error');
      shakeCard();
      return;
    }

    if (rememberInput.checked) {
      saveCredentials(storage, outcome.credentials);
    } else {
      clearCredentials(storage);
    }

    setMessage(outcome.message, 'success');
  };

  const handleLoginInput = (): void => {
    setFieldError(loginInput, 'login-error', '');
  };

  const handlePasswordInput = (): void => {
    setFieldError(passwordInput, 'password-error', '');
  };

  const handleRememberChange = (): void => {
    if (!rememberInput.checked) {
      clearCredentials(storage);
    }
  };

  const handlePasswordToggle = (): void => {
    const isVisible = passwordInput.type === 'text';
    passwordInput.type = isVisible ? 'password' : 'text';

    if (toggleButton) {
      toggleButton.textContent = isVisible ? 'Показать' : 'Скрыть';
      toggleButton.setAttribute('aria-pressed', String(!isVisible));
    }
  };

  const handleSocialClick = (event: MouseEvent): void => {
    const button = event.currentTarget;

    if (!(button instanceof HTMLButtonElement)) {
      return;
    }

    const provider = button.dataset.provider ?? 'соцсети';
    setMessage(`Вход через ${provider} пока недоступен в учебном проекте.`, 'info');
  };

  const saved = restoreAccount(storage);
  if (saved) {
    loginInput.value = saved.login;
    passwordInput.value = saved.password;
    rememberInput.checked = true;
    setMessage('Успешный вход.', 'success');
  }

  form.addEventListener('submit', handleSubmit);
  loginInput.addEventListener('input', handleLoginInput);
  passwordInput.addEventListener('input', handlePasswordInput);
  rememberInput.addEventListener('change', handleRememberChange);
  card.addEventListener('animationend', () => card.classList.remove('is-shaking'));

  if (toggleButton) {
    toggleButton.addEventListener('click', handlePasswordToggle);
  }

  for (const button of socialButtons) {
    button.addEventListener('click', handleSocialClick);
  }
}
