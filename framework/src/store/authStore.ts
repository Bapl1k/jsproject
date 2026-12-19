import { useStore } from 'zustand';
import { createStore } from 'zustand/vanilla';
import type { StoreApi } from 'zustand/vanilla';

import { authenticate } from '../lib/auth';
import { clearCredentials, restoreAccount, saveCredentials } from '../lib/session';
import type { MessageKind, StorageLike } from '../lib/types';

interface AuthSnapshot {
  login: string;
  password: string;
  remember: boolean;
  message: string;
  messageKind: MessageKind | null;
  loginError: string;
  passwordError: string;
  errorVersion: number;
}

export interface AuthActions {
  setLogin: (login: string) => void;
  setPassword: (password: string) => void;
  setRemember: (remember: boolean) => void;
  showInfo: (message: string) => void;
  submit: () => void;
  restore: () => void;
  reset: () => void;
}

export type AuthState = AuthSnapshot & AuthActions;

const INITIAL_STATE: AuthSnapshot = Object.freeze({
  login: '',
  password: '',
  remember: false,
  message: '',
  messageKind: null,
  loginError: '',
  passwordError: '',
  errorVersion: 0,
});

function getBrowserStorage(): StorageLike | null {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function createAuthStore(storage: StorageLike | null): StoreApi<AuthState> {
  return createStore<AuthState>((set, get) => ({
    ...INITIAL_STATE,

    setLogin: (login) => set({ login, loginError: '' }),
    setPassword: (password) => set({ password, passwordError: '' }),

    setRemember: (remember) => {
      if (!remember) {
        clearCredentials(storage);
      }
      set({ remember });
    },

    showInfo: (message) => set({ message, messageKind: 'info' }),

    submit: () => {
      const outcome = authenticate({ login: get().login, password: get().password });

      if (outcome.status === 'error') {
        set({
          loginError: outcome.fieldErrors.login,
          passwordError: outcome.fieldErrors.password,
          message: outcome.message,
          messageKind: 'error',
          errorVersion: get().errorVersion + 1,
        });
        return;
      }

      if (get().remember) {
        saveCredentials(storage, outcome.credentials);
      } else {
        clearCredentials(storage);
      }

      set({
        login: outcome.credentials.login,
        password: outcome.credentials.password,
        loginError: '',
        passwordError: '',
        message: outcome.message,
        messageKind: 'success',
      });
    },

    restore: () => {
      const saved = restoreAccount(storage);
      if (!saved) {
        return;
      }

      set({
        login: saved.login,
        password: saved.password,
        remember: true,
        loginError: '',
        passwordError: '',
        message: 'Успешный вход.',
        messageKind: 'success',
      });
    },

    reset: () => set({ ...INITIAL_STATE }),
  }));
}

export const authStore = createAuthStore(getBrowserStorage());

export function useAuthStore<T>(selector: (state: AuthState) => T): T {
  return useStore(authStore, selector);
}
