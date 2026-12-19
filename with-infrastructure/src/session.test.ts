import { describe, expect, it } from 'vitest';

import {
  clearCredentials,
  isStoredCredentials,
  loadCredentials,
  restoreAccount,
  saveCredentials,
} from './session';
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

class BrokenStorage implements StorageLike {
  getItem(): string | null {
    throw new Error('Storage is blocked');
  }

  setItem(): void {
    throw new Error('Storage is blocked');
  }

  removeItem(): void {
    throw new Error('Storage is blocked');
  }
}

describe('session storage', () => {
  it('saves and loads a credential pair as JSON', () => {
    const storage = new MemoryStorage();
    const credentials = { login: 'jsproject@gmail.com', password: 'jsproject' };

    expect(saveCredentials(storage, credentials)).toBe(true);
    expect(storage.getItem(STORAGE_KEY)).toBe(JSON.stringify(credentials));
    expect(loadCredentials(storage)).toEqual(credentials);
  });

  it('clears credentials on demand', () => {
    const storage = new MemoryStorage();
    storage.setItem(STORAGE_KEY, JSON.stringify({ login: 'a', password: 'b' }));

    clearCredentials(storage);

    expect(loadCredentials(storage)).toBeNull();
  });

  it('rejects malformed JSON and removes it', () => {
    const storage = new MemoryStorage();
    storage.setItem(STORAGE_KEY, '{not json');

    expect(loadCredentials(storage)).toBeNull();
    expect(storage.getItem(STORAGE_KEY)).toBeNull();
  });

  it('validates the shape of stored data', () => {
    expect(isStoredCredentials(null)).toBe(false);
    expect(isStoredCredentials('text')).toBe(false);
    expect(isStoredCredentials({ login: 'only-login' })).toBe(false);
    expect(isStoredCredentials({ login: 'a', password: 'b' })).toBe(true);
  });

  it('restores only the valid pair and clears anything else', () => {
    const storage = new MemoryStorage();
    saveCredentials(storage, { login: 'jsproject@gmail.com', password: 'jsproject' });

    expect(restoreAccount(storage)).toEqual({
      login: 'jsproject@gmail.com',
      password: 'jsproject',
    });

    saveCredentials(storage, { login: 'jsproject@gmail.com', password: 'another' });
    expect(restoreAccount(storage)).toBeNull();
    expect(storage.getItem(STORAGE_KEY)).toBeNull();
  });

  it('works gracefully when storage is missing or unavailable', () => {
    expect(saveCredentials(null, { login: 'a', password: 'b' })).toBe(false);
    expect(loadCredentials(null)).toBeNull();
    expect(restoreAccount(null)).toBeNull();
    expect(() => clearCredentials(null)).not.toThrow();

    const broken = new BrokenStorage();
    expect(saveCredentials(broken, { login: 'a', password: 'b' })).toBe(false);
    expect(loadCredentials(broken)).toBeNull();
    expect(() => clearCredentials(broken)).not.toThrow();
  });
});
