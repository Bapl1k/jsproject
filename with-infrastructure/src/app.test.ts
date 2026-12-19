import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { beforeEach, describe, expect, it } from 'vitest';

import { initLoginPage } from './app';
import { STORAGE_KEY } from './types';
import type { StorageLike } from './types';

class MemoryStorage implements StorageLike {
  private readonly values = new Map<string, string>();

  getItem(key: string): string | null {
    return this.values.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.values.set(key, value);
  }

  removeItem(key: string): void {
    this.values.delete(key);
  }
}

const pageHtml = readFileSync(resolve(process.cwd(), 'index.html'), 'utf8');
let storage: MemoryStorage;

function mount(): void {
  document.documentElement.innerHTML = pageHtml
    .replace(/^<!doctype html>/i, '')
    .replace(/<script[^>]*src="\/src\/main\.ts"[^>]*><\/script>/i, '');
  initLoginPage(document, storage);
}

function input(id: string): HTMLInputElement {
  const element = document.getElementById(id);
  if (!(element instanceof HTMLInputElement)) {
    throw new Error(`Нет поля ${id}`);
  }
  return element;
}

function fill(login: string, password: string): void {
  const loginInput = input('login');
  const passwordInput = input('password');
  loginInput.value = login;
  passwordInput.value = password;
  loginInput.dispatchEvent(new Event('input', { bubbles: true }));
  passwordInput.dispatchEvent(new Event('input', { bubbles: true }));
}

function submit(): Event {
  const form = document.getElementById('login-form');
  if (!(form instanceof HTMLFormElement)) {
    throw new Error('Нет формы');
  }
  const event = new Event('submit', { bubbles: true, cancelable: true });
  form.dispatchEvent(event);
  return event;
}

function message(): HTMLElement {
  const element = document.getElementById('login-message');
  if (!(element instanceof HTMLElement)) {
    throw new Error('Нет сообщения');
  }
  return element;
}

beforeEach(() => {
  storage = new MemoryStorage();
  mount();
});

describe('login page wiring', () => {
  it('renders the initial page with a hidden message', () => {
    expect(message().hidden).toBe(true);
    expect(document.querySelectorAll('[data-provider]')).toHaveLength(3);
    expect(document.querySelector('header.site-header')).not.toBeNull();
    expect(document.querySelector('footer.site-footer')).not.toBeNull();
  });

  it('shows the error banner for wrong credentials and prevents navigation', () => {
    fill('other@gmail.com', 'jsproject');
    const event = submit();

    expect(event.defaultPrevented).toBe(true);
    expect(message().hidden).toBe(false);
    expect(message().textContent).toBe('неверный ввод!');
    expect(message().className).toContain('login-message--error');
    expect(input('login').value).toBe('other@gmail.com');
  });

  it('shows field errors for invalid e-mail and short password', () => {
    fill('bad-email', '123');
    submit();

    expect(message().textContent).toBe('неверный ввод!');
    expect(input('login').getAttribute('aria-invalid')).toBe('true');
    expect(input('password').getAttribute('aria-invalid')).toBe('true');
    expect(document.getElementById('login-error')?.hidden).toBe(false);
    expect(document.getElementById('password-error')?.hidden).toBe(false);
  });

  it('shows the success banner for correct credentials', () => {
    fill('jsproject@gmail.com', 'jsproject');
    submit();

    expect(message().hidden).toBe(false);
    expect(message().textContent).toBe('Успешный вход.');
    expect(message().className).toContain('login-message--success');
    expect(input('login').getAttribute('aria-invalid')).toBeNull();
  });

  it('saves the pair only when the session checkbox is checked', () => {
    fill('jsproject@gmail.com', 'jsproject');
    submit();
    expect(storage.getItem(STORAGE_KEY)).toBeNull();

    input('remember').checked = true;
    input('remember').dispatchEvent(new Event('change', { bubbles: true }));
    submit();

    expect(storage.getItem(STORAGE_KEY)).toBe(
      JSON.stringify({ login: 'jsproject@gmail.com', password: 'jsproject' }),
    );
  });

  it('restores fields, checkbox and success banner from storage', () => {
    storage.setItem(
      STORAGE_KEY,
      JSON.stringify({ login: 'jsproject@gmail.com', password: 'jsproject' }),
    );
    mount();

    expect(input('login').value).toBe('jsproject@gmail.com');
    expect(input('password').value).toBe('jsproject');
    expect(input('remember').checked).toBe(true);
    expect(message().textContent).toBe('Успешный вход.');
    expect(message().className).toContain('login-message--success');
  });

  it('clears remembered credentials when the checkbox is unchecked', () => {
    input('remember').checked = true;
    fill('jsproject@gmail.com', 'jsproject');
    submit();
    expect(storage.getItem(STORAGE_KEY)).not.toBeNull();

    input('remember').checked = false;
    input('remember').dispatchEvent(new Event('change', { bubbles: true }));

    expect(storage.getItem(STORAGE_KEY)).toBeNull();
  });

  it('toggles password visibility and accessible text', () => {
    const toggle = document.querySelector<HTMLButtonElement>('[data-toggle-password]');
    if (!toggle) {
      throw new Error('Нет кнопки показа пароля');
    }

    toggle.click();
    expect(input('password').type).toBe('text');
    expect(toggle.textContent?.trim()).toBe('Скрыть');
    expect(toggle.getAttribute('aria-pressed')).toBe('true');

    toggle.click();
    expect(input('password').type).toBe('password');
    expect(toggle.textContent?.trim()).toBe('Показать');
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
  });

  it('shows an informational message when a social login button is clicked', () => {
    const vk = document.querySelector<HTMLButtonElement>('[data-provider="VK"]');
    vk?.click();

    expect(message().textContent).toBe('Вход через VK пока недоступен в учебном проекте.');
    expect(message().className).toContain('login-message--info');
  });

  it('clears a field error as soon as the user edits that field', () => {
    fill('bad-email', 'jsproject');
    submit();
    expect(input('login').getAttribute('aria-invalid')).toBe('true');

    input('login').value = 'jsproject@gmail.com';
    input('login').dispatchEvent(new Event('input', { bubbles: true }));

    expect(input('login').getAttribute('aria-invalid')).toBeNull();
  });
});
