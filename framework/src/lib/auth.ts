import { VALID_CREDENTIALS } from './types';
import type { AuthOutcome, Credentials, ValidationErrors } from './types';

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PASSWORD_PATTERN = /^[A-Za-z0-9!@#$%^&*._-]{6,32}$/;

const NO_FIELD_ERRORS: ValidationErrors = Object.freeze({ login: '', password: '' });

export function normalizeCredentials(credentials: Credentials): Credentials {
  return Object.freeze({
    login: credentials.login.trim(),
    password: credentials.password,
  });
}

export function validateLogin(login: string): string {
  const normalized = login.trim();

  if (!normalized) {
    return 'Введите e-mail.';
  }

  if (!EMAIL_PATTERN.test(normalized)) {
    return 'Проверьте формат e-mail: например, name@example.com.';
  }

  return '';
}

export function validatePassword(password: string): string {
  if (!password) {
    return 'Введите пароль.';
  }

  if (!PASSWORD_PATTERN.test(password)) {
    return 'Пароль: от 6 до 32 латинских букв, цифр или символов !@#$%^&*._-';
  }

  return '';
}

export function validateCredentials(credentials: Credentials): ValidationErrors {
  const normalized = normalizeCredentials(credentials);

  return Object.freeze({
    login: validateLogin(normalized.login),
    password: validatePassword(normalized.password),
  });
}

export function authenticate(input: Credentials): AuthOutcome {
  const credentials = normalizeCredentials(input);
  const fieldErrors = validateCredentials(credentials);

  if (fieldErrors.login || fieldErrors.password) {
    return Object.freeze({
      status: 'error',
      message: 'неверный ввод!',
      credentials,
      fieldErrors,
    });
  }

  const isCorrect =
    credentials.login === VALID_CREDENTIALS.login &&
    credentials.password === VALID_CREDENTIALS.password;

  return Object.freeze({
    status: isCorrect ? 'success' : 'error',
    message: isCorrect ? 'Успешный вход.' : 'неверный ввод!',
    credentials,
    fieldErrors: NO_FIELD_ERRORS,
  });
}
