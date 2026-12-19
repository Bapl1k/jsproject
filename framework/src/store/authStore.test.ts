import { describe, expect, it } from 'vitest';

import { createAuthStore } from './authStore';
import { STORAGE_KEY } from '../lib/types';
import type { StorageLike } from '../lib/types';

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

const PAIR = { login: 'jsproject@gmail.com', password: 'jsproject' };

describe('Zustand auth store', () => {
  it('starts with empty fields and no message', () => {
    const store = createAuthStore(new MemoryStorage());
    const state = store.getState();

    expect(state.login).toBe('');
    expect(state.password).toBe('');
    expect(state.message).toBe('');
    expect(state.messageKind).toBeNull();
    expect(state.remember).toBe(false);
  });

  it('accepts the valid pair and shows the success banner', () => {
    const store = createAuthStore(new MemoryStorage());
    store.getState().setLogin(PAIR.login);
    store.getState().setPassword(PAIR.password);
    store.getState().submit();

    expect(store.getState().message).toBe('Успешный вход.');
    expect(store.getState().messageKind).toBe('success');
    expect(store.getState().loginError).toBe('');
    expect(store.getState().passwordError).toBe('');
  });

  it('rejects wrong credentials and increments errorVersion for animation', () => {
    const store = createAuthStore(new MemoryStorage());
    store.getState().setLogin('wrong@example.com');
    store.getState().setPassword('jsproject');
    store.getState().submit();

    expect(store.getState().message).toBe('неверный ввод!');
    expect(store.getState().messageKind).toBe('error');
    expect(store.getState().errorVersion).toBe(1);

    store.getState().submit();
    expect(store.getState().errorVersion).toBe(2);
  });

  it('exposes field validation errors and clears each error on edit', () => {
    const store = createAuthStore(new MemoryStorage());
    store.getState().setLogin('bad-email');
    store.getState().setPassword('123');
    store.getState().submit();

    expect(store.getState().loginError).not.toBe('');
    expect(store.getState().passwordError).not.toBe('');

    store.getState().setLogin('jsproject@gmail.com');
    expect(store.getState().loginError).toBe('');
    expect(store.getState().passwordError).not.toBe('');

    store.getState().setPassword('jsproject');
    expect(store.getState().passwordError).toBe('');
  });

  it('persists the pair only when remember is enabled', () => {
    const storage = new MemoryStorage();
    const store = createAuthStore(storage);
    store.getState().setLogin(PAIR.login);
    store.getState().setPassword(PAIR.password);
    store.getState().submit();
    expect(storage.getItem(STORAGE_KEY)).toBeNull();

    store.getState().setRemember(true);
    store.getState().submit();
    expect(storage.getItem(STORAGE_KEY)).toBe(JSON.stringify(PAIR));

    store.getState().setRemember(false);
    expect(storage.getItem(STORAGE_KEY)).toBeNull();
  });

  it('restores a saved pair and shows the success banner', () => {
    const storage = new MemoryStorage();
    storage.setItem(STORAGE_KEY, JSON.stringify(PAIR));
    const store = createAuthStore(storage);

    store.getState().restore();

    expect(store.getState().login).toBe(PAIR.login);
    expect(store.getState().password).toBe(PAIR.password);
    expect(store.getState().remember).toBe(true);
    expect(store.getState().message).toBe('Успешный вход.');
    expect(store.getState().messageKind).toBe('success');
  });

  it('shows informational messages and can reset state', () => {
    const store = createAuthStore(new MemoryStorage());
    store.getState().showInfo('Вход через VK пока недоступен в учебном проекте.');
    expect(store.getState().messageKind).toBe('info');

    store.getState().setLogin('someone@example.com');
    store.getState().reset();
    expect(store.getState().login).toBe('');
    expect(store.getState().message).toBe('');
    expect(store.getState().messageKind).toBeNull();
  });
});
