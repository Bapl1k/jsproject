import { STORAGE_KEY, VALID_CREDENTIALS } from './types';
import type { Credentials, StorageLike } from './types';

export function isStoredCredentials(value: unknown): value is Credentials {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  return typeof candidate.login === 'string' && typeof candidate.password === 'string';
}

export function saveCredentials(storage: StorageLike | null, credentials: Credentials): boolean {
  if (!storage) {
    return false;
  }

  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(credentials));
    return true;
  } catch {
    return false;
  }
}

export function loadCredentials(storage: StorageLike | null): Credentials | null {
  if (!storage) {
    return null;
  }

  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }

    const parsed: unknown = JSON.parse(raw);
    if (!isStoredCredentials(parsed)) {
      clearCredentials(storage);
      return null;
    }

    return Object.freeze({ login: parsed.login, password: parsed.password });
  } catch {
    clearCredentials(storage);
    return null;
  }
}

export function clearCredentials(storage: StorageLike | null): void {
  if (!storage) {
    return;
  }

  try {
    storage.removeItem(STORAGE_KEY);
  } catch {
    // Хранилище может быть недоступно в приватном режиме — форма продолжит работать без него.
  }
}

export function restoreAccount(storage: StorageLike | null): Credentials | null {
  const saved = loadCredentials(storage);

  if (!saved) {
    return null;
  }

  const matches =
    saved.login === VALID_CREDENTIALS.login && saved.password === VALID_CREDENTIALS.password;

  if (!matches) {
    clearCredentials(storage);
    return null;
  }

  return saved;
}
