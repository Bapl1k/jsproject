import { useState } from 'react';
import type { FormEvent } from 'react';

import { useAuthStore } from '../store/authStore';
import { ArrowIcon, LockIcon, MailIcon } from './icons';
import { LoginMessage } from './LoginMessage';
import { SocialButtons } from './SocialButtons';
import { TextField } from './TextField';

export function LoginCard() {
  const login = useAuthStore((state) => state.login);
  const password = useAuthStore((state) => state.password);
  const remember = useAuthStore((state) => state.remember);
  const message = useAuthStore((state) => state.message);
  const messageKind = useAuthStore((state) => state.messageKind);
  const loginError = useAuthStore((state) => state.loginError);
  const passwordError = useAuthStore((state) => state.passwordError);
  const errorVersion = useAuthStore((state) => state.errorVersion);
  const setLogin = useAuthStore((state) => state.setLogin);
  const setPassword = useAuthStore((state) => state.setPassword);
  const setRemember = useAuthStore((state) => state.setRemember);
  const showInfo = useAuthStore((state) => state.showInfo);
  const submit = useAuthStore((state) => state.submit);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    submit();
  };

  const handleSocialSelect = (provider: string) => {
    showInfo(`Вход через ${provider} пока недоступен в учебном проекте.`);
  };

  return (
    <section className="login-card" aria-labelledby="login-title">
      <div className="login-card__heading">
        <p className="login-card__eyebrow">Панель управления сайтом</p>
        <h1 className="login-card__title" id="login-title">
          С возвращением!
        </h1>
        <p className="login-card__lead">
          Войдите в аккаунт, чтобы управлять новостями и контентом «Диполя».
        </p>
      </div>

      <SocialButtons onSelect={handleSocialSelect} />

      <div className="divider" role="presentation">
        <span>или по e-mail</span>
      </div>

      <form id="login-form" noValidate autoComplete="on" onSubmit={handleSubmit}>
        <TextField
          id="login"
          label="E-mail"
          type="email"
          value={login}
          onChange={setLogin}
          error={loginError}
          placeholder="name@example.com"
          autoComplete="username"
          icon={<MailIcon />}
          autoFocus
          maxLength={254}
          inputMode="email"
          spellCheck={false}
        />

        <TextField
          id="password"
          label="Пароль"
          type={showPassword ? 'text' : 'password'}
          value={password}
          onChange={setPassword}
          error={passwordError}
          placeholder="Минимум 6 символов"
          autoComplete="current-password"
          icon={<LockIcon />}
          minLength={6}
          maxLength={32}
          labelAction={
            <button
              className="password-toggle"
              type="button"
              data-toggle-password
              aria-controls="password"
              aria-pressed={showPassword}
              onClick={() => setShowPassword((visible) => !visible)}
            >
              {showPassword ? 'Скрыть' : 'Показать'}
            </button>
          }
        />

        <label className="remember" htmlFor="remember">
          <input
            className="remember__input"
            id="remember"
            name="remember"
            type="checkbox"
            checked={remember}
            onChange={(event) => setRemember(event.target.checked)}
          />
          <span className="remember__mark" aria-hidden="true" />
          <span>Сохранять сессию</span>
        </label>

        <button className="submit-btn" type="submit">
          <span>Войти</span>
          <ArrowIcon />
        </button>

        <LoginMessage key={errorVersion} text={message} kind={messageKind} />
      </form>

      <p className="login-card__note">
        Доступ только для сотрудников. Если забыли пароль, то обратитесь к разработчикам.
      </p>
    </section>
  );
}
