import { useId } from 'react';
import type { TextareaHTMLAttributes } from 'react';

interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  hint?: string;
  error?: string;
  minLength?: number;
  currentLength: number;
}

export function TextArea({
  label,
  hint,
  error,
  minLength,
  currentLength,
  id,
  className,
  ...rest
}: TextAreaProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const meetsMin = minLength === undefined || currentLength >= minLength;

  return (
    <div className="field">
      <label className="field__label" htmlFor={fieldId}>
        {label}
      </label>
      <textarea
        id={fieldId}
        className={['textarea', error ? 'textarea--invalid' : '', className ?? '']
          .join(' ')
          .trim()}
        aria-invalid={Boolean(error)}
        aria-describedby={`${fieldId}-count${error ? ` ${fieldId}-error` : ''}`}
        {...rest}
      />
      <span
        id={`${fieldId}-count`}
        className={['char-count', meetsMin ? 'char-count--ok' : 'char-count--invalid'].join(' ')}
      >
        {currentLength}
        {minLength !== undefined ? ` / 최소 ${minLength}자` : ''}
      </span>
      {error ? (
        <span id={`${fieldId}-error`} className="field__error">
          {error}
        </span>
      ) : hint ? (
        <span className="field__hint">{hint}</span>
      ) : null}
    </div>
  );
}
