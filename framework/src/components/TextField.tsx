import type { ReactNode } from 'react';

interface TextFieldProps {
  id: string;
  label: string;
  type: 'email' | 'password' | 'text';
  value: string;
  onChange: (value: string) => void;
  error: string;
  placeholder: string;
  autoComplete: string;
  icon: ReactNode;
  autoFocus?: boolean;
  minLength?: number;
  maxLength?: number;
  inputMode?: 'email';
  spellCheck?: boolean;
  labelAction?: ReactNode;
}

export function TextField({
  id,
  label,
  type,
  value,
  onChange,
  error,
  placeholder,
  autoComplete,
  icon,
  autoFocus,
  minLength,
  maxLength,
  inputMode,
  spellCheck,
  labelAction,
}: TextFieldProps) {
  return (
    <div className="form-field">
      <div className="form-field__top">
        <label className="form-field__label" htmlFor={id}>
          {label}
        </label>
        {labelAction}
      </div>
      <div className="input-shell">
        {icon}
        <input
          className="form-input"
          id={id}
          name={id}
          type={type}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          aria-describedby={`${id}-error`}
          aria-invalid={error ? 'true' : undefined}
          autoFocus={autoFocus}
          minLength={minLength}
          maxLength={maxLength}
          inputMode={inputMode}
          spellCheck={spellCheck}
          required
        />
      </div>
      <p className="field-error" id={`${id}-error`} hidden={!error}>
        {error}
      </p>
    </div>
  );
}
