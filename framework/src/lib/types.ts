export type MessageKind = 'error' | 'success' | 'info';

export interface Credentials {
  readonly login: string;
  readonly password: string;
}

export interface ValidationErrors {
  readonly login: string;
  readonly password: string;
}

export interface AuthOutcome {
  readonly status: 'success' | 'error';
  readonly message: string;
  readonly credentials: Credentials;
  readonly fieldErrors: ValidationErrors;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export const STORAGE_KEY = 'dipol-remembered-account';

export const VALID_CREDENTIALS: Readonly<Credentials> = Object.freeze({
  login: 'jsproject@gmail.com',
  password: 'jsproject',
});
