import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';

import App from './App';
import { STORAGE_KEY } from './lib/types';
import { authStore } from './store/authStore';

const PAIR = { login: 'jsproject@gmail.com', password: 'jsproject' };

function messageElement(): HTMLElement {
  const element = document.getElementById('login-message');
  if (!(element instanceof HTMLElement)) {
    throw new Error('Сообщение не отрендерено');
  }
  return element;
}

beforeEach(() => {
  window.localStorage.clear();
  authStore.getState().reset();
});

describe('App', () => {
  it('renders the semantic layout and reusable login controls', () => {
    render(<App />);

    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('С возвращением!');
    expect(screen.getByLabelText('E-mail')).toBeInTheDocument();
    expect(screen.getByLabelText('Пароль')).toBeInTheDocument();
    expect(screen.getByLabelText('Сохранять сессию')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Войти' })).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /VK ID|Яндекс|Google/ })).toHaveLength(3);
    expect(document.querySelectorAll('.snowflakes span')).toHaveLength(12);
    expect(messageElement().hidden).toBe(true);
  });

  it('shows the required error banner for wrong credentials without clearing fields', async () => {
    const user = userEvent.setup();
    render(<App />);
    const email = screen.getByLabelText('E-mail');
    const password = screen.getByLabelText('Пароль');

    await user.type(email, 'wrong@example.com');
    await user.type(password, 'jsproject');
    await user.click(screen.getByRole('button', { name: 'Войти' }));

    expect(messageElement()).toBeVisible();
    expect(messageElement()).toHaveTextContent('неверный ввод!');
    expect(messageElement()).toHaveClass('login-message--error');
    expect(email).toHaveValue('wrong@example.com');
    expect(password).toHaveValue('jsproject');
  });

  it('validates e-mail format and password restrictions in JavaScript', async () => {
    const user = userEvent.setup();
    render(<App />);
    const email = screen.getByLabelText('E-mail');
    const password = screen.getByLabelText('Пароль');

    await user.type(email, 'bad-email');
    await user.type(password, '123');
    await user.click(screen.getByRole('button', { name: 'Войти' }));

    expect(email).toHaveAttribute('aria-invalid', 'true');
    expect(password).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText(/Проверьте формат e-mail/)).toBeVisible();
    expect(screen.getByText(/Пароль: от 6 до 32/)).toBeVisible();
    expect(messageElement()).toHaveTextContent('неверный ввод!');
  });

  it('shows the success banner for the correct credential pair', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText('E-mail'), PAIR.login);
    await user.type(screen.getByLabelText('Пароль'), PAIR.password);
    await user.click(screen.getByRole('button', { name: 'Войти' }));

    expect(messageElement()).toBeVisible();
    expect(messageElement()).toHaveTextContent('Успешный вход.');
    expect(messageElement()).toHaveClass('login-message--success');
    expect(screen.getByLabelText('E-mail')).not.toHaveAttribute('aria-invalid');
  });

  it('saves and clears the credential pair with the remember checkbox', async () => {
    const user = userEvent.setup();
    render(<App />);
    const remember = screen.getByLabelText('Сохранять сессию');

    await user.type(screen.getByLabelText('E-mail'), PAIR.login);
    await user.type(screen.getByLabelText('Пароль'), PAIR.password);
    await user.click(screen.getByRole('button', { name: 'Войти' }));
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();

    await user.click(remember);
    await user.click(screen.getByRole('button', { name: 'Войти' }));
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe(JSON.stringify(PAIR));

    await user.click(remember);
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it('restores a remembered pair after mounting', async () => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(PAIR));
    render(<App />);

    expect(await screen.findByRole('status')).toHaveTextContent('Успешный вход.');
    expect(screen.getByLabelText('E-mail')).toHaveValue(PAIR.login);
    expect(screen.getByLabelText('Пароль')).toHaveValue(PAIR.password);
    expect(screen.getByLabelText('Сохранять сессию')).toBeChecked();
  });

  it('toggles password visibility', async () => {
    const user = userEvent.setup();
    render(<App />);
    const password = screen.getByLabelText('Пароль');
    const showButton = screen.getByRole('button', { name: 'Показать' });

    expect(password).toHaveAttribute('type', 'password');
    await user.click(showButton);
    expect(password).toHaveAttribute('type', 'text');
    expect(showButton).toHaveAttribute('aria-pressed', 'true');
    expect(showButton).toHaveTextContent('Скрыть');

    await user.click(showButton);
    expect(password).toHaveAttribute('type', 'password');
    expect(showButton).toHaveAttribute('aria-pressed', 'false');
  });

  it('shows an info banner for a social login button', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'VK ID' }));

    expect(messageElement()).toHaveTextContent('Вход через VK пока недоступен в учебном проекте.');
    expect(messageElement()).toHaveClass('login-message--info');
  });
});
