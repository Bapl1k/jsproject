export function SiteHeader() {
  return (
    <header className="site-header">
      <a className="brand" href="#login-form" aria-label="Диполь — перейти к форме входа">
        <span className="brand__mark" aria-hidden="true">
          Д
        </span>
        <span className="brand__text">
          <span className="brand__name">ДИПОЛЬ</span>
          <span className="brand__tagline">сервисный центр</span>
        </span>
      </a>

      <nav className="site-nav" aria-label="Основная навигация">
        <a className="site-nav__link" href="#login-form">
          Войти
        </a>
      </nav>
    </header>
  );
}
