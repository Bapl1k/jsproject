import { describe, expect, it } from 'vitest';

import { authenticate, validateCredentials, validateLogin, validatePassword } from './auth';

describe('validateLogin', () => {
  it('requires a non-empty e-mail', () => {
    expect(validateLogin('')).toBe('Введите e-mail.');
    expect(validateLogin('   ')).toBe('Введите e-mail.');
  });

  it('rejects a malformed e-mail', () => {
    expect(validateLogin('not-an-email')).toContain('Проверьте формат e-mail');
    expect(validateLogin('user@example')).toContain('Проверьте формат e-mail');
  });

  it('accepts a valid e-mail and trims spaces', () => {
    expect(validateLogin('  jsproject@gmail.com  ')).toBe('');
  });
});

describe('validatePassword', () => {
  it('requires a password', () => {
    expect(validatePassword('')).toBe('Введите пароль.');
  });

  it('checks length and allowed characters', () => {
    expect(validatePassword('abc')).toContain('от 6 до 32');
    expect(validatePassword('abc def')).toContain('от 6 до 32');
    expect(validatePassword('пароль')).toContain('от 6 до 32');
    expect(validatePassword('a'.repeat(33))).toContain('от 6 до 32');
  });

  it('accepts the demo password and allowed symbols', () => {
    expect(validatePassword('jsproject')).toBe('');
    expect(validatePassword('Strong_1!')).toBe('');
  });
});

describe('authenticate', () => {
  it('accepts only the configured credential pair', () => {
    expect(authenticate({ login: 'jsproject@gmail.com', password: 'jsproject' })).toEqual({
      status: 'success',
      message: 'Успешный вход.',
      credentials: { login: 'jsproject@gmail.com', password: 'jsproject' },
      fieldErrors: { login: '', password: '' },
    });
  });

  it('rejects a wrong login or password with the required message', () => {
    const wrongLogin = authenticate({ login: 'other@gmail.com', password: 'jsproject' });
    const wrongPassword = authenticate({ login: 'jsproject@gmail.com', password: 'wrong-pass' });

    expect(wrongLogin.status).toBe('error');
    expect(wrongLogin.message).toBe('неверный ввод!');
    expect(wrongLogin.fieldErrors).toEqual({ login: '', password: '' });
    expect(wrongPassword.status).toBe('error');
    expect(wrongPassword.message).toBe('неверный ввод!');
  });

  it('is case-sensitive and does not trim the password', () => {
    expect(authenticate({ login: 'JSPROJECT@gmail.com', password: 'jsproject' }).status).toBe(
      'error',
    );
    expect(authenticate({ login: 'jsproject@gmail.com', password: 'jsproject ' }).status).toBe(
      'error',
    );
  });

  it('normalizes e-mail spaces but keeps the password intact', () => {
    const outcome = authenticate({ login: '  jsproject@gmail.com  ', password: 'jsproject' });

    expect(outcome.status).toBe('success');
    expect(outcome.credentials.login).toBe('jsproject@gmail.com');
    expect(outcome.credentials.password).toBe('jsproject');
  });

  it('returns field errors for malformed input while keeping the common banner', () => {
    const outcome = authenticate({ login: 'bad', password: '123' });

    expect(outcome.status).toBe('error');
    expect(outcome.message).toBe('неверный ввод!');
    expect(outcome.fieldErrors.login).not.toBe('');
    expect(outcome.fieldErrors.password).not.toBe('');
  });
});

describe('validateCredentials', () => {
  it('returns both field results', () => {
    expect(validateCredentials({ login: 'bad', password: 'jsproject' })).toEqual({
      login: 'Проверьте формат e-mail: например, name@example.com.',
      password: '',
    });
  });
});
