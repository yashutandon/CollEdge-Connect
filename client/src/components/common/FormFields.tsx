import { forwardRef } from 'react';
import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';
import clsx from 'clsx';

interface FieldWrapperProps {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: ReactNode;
}

function FieldWrapper({ label, htmlFor, error, hint, required, children }: FieldWrapperProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-medium text-ink">
        {label}
        {required && <span className="text-signal ml-0.5">*</span>}
      </label>
      {children}
      {error ? (
        <p className="text-xs text-signal" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-ink-faint">{hint}</p>
      ) : null}
    </div>
  );
}

const baseControlClasses =
  'w-full rounded-[var(--radius-control)] border bg-canvas-raised px-3 py-2 text-sm text-ink placeholder:text-ink-faint transition-colors focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed';

interface InputFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
}

export const InputField = forwardRef<HTMLInputElement, InputFieldProps>(
  ({ label, error, hint, id, required, className, ...rest }, ref) => {
    const fieldId = id ?? `field-${label.toLowerCase().replace(/\s+/g, '-')}`;
    return (
      <FieldWrapper label={label} htmlFor={fieldId} error={error} hint={hint} required={required}>
        <input
          ref={ref}
          id={fieldId}
          aria-invalid={Boolean(error)}
          className={clsx(
            baseControlClasses,
            error ? 'border-signal focus:border-signal' : 'border-border-strong focus:border-info',
            className,
          )}
          {...rest}
        />
      </FieldWrapper>
    );
  },
);
InputField.displayName = 'InputField';

interface TextAreaFieldProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
  hint?: string;
}

export const TextAreaField = forwardRef<HTMLTextAreaElement, TextAreaFieldProps>(
  ({ label, error, hint, id, required, className, ...rest }, ref) => {
    const fieldId = id ?? `field-${label.toLowerCase().replace(/\s+/g, '-')}`;
    return (
      <FieldWrapper label={label} htmlFor={fieldId} error={error} hint={hint} required={required}>
        <textarea
          ref={ref}
          id={fieldId}
          aria-invalid={Boolean(error)}
          className={clsx(
            baseControlClasses,
            'resize-none min-h-[88px]',
            error ? 'border-signal focus:border-signal' : 'border-border-strong focus:border-info',
            className,
          )}
          {...rest}
        />
      </FieldWrapper>
    );
  },
);
TextAreaField.displayName = 'TextAreaField';

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}

export const SelectField = forwardRef<HTMLSelectElement, SelectFieldProps>(
  ({ label, error, hint, id, required, className, children, ...rest }, ref) => {
    const fieldId = id ?? `field-${label.toLowerCase().replace(/\s+/g, '-')}`;
    return (
      <FieldWrapper label={label} htmlFor={fieldId} error={error} hint={hint} required={required}>
        <select
          ref={ref}
          id={fieldId}
          aria-invalid={Boolean(error)}
          className={clsx(
            baseControlClasses,
            'cursor-pointer',
            error ? 'border-signal focus:border-signal' : 'border-border-strong focus:border-info',
            className,
          )}
          {...rest}
        >
          {children}
        </select>
      </FieldWrapper>
    );
  },
);
SelectField.displayName = 'SelectField';
