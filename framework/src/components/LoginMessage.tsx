import type { MessageKind } from '../lib/types';

interface LoginMessageProps {
  text: string;
  kind: MessageKind | null;
}

export function LoginMessage({ text, kind }: LoginMessageProps) {
  const className = kind ? `login-message login-message--${kind}` : 'login-message';

  return (
    <p
      id="login-message"
      className={className}
      role="status"
      aria-live="polite"
      aria-atomic="true"
      hidden={kind === null}
    >
      {text}
    </p>
  );
}
