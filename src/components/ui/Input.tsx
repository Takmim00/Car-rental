import {
  forwardRef,
  useId,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";

interface FieldWrapperProps {
  label?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  htmlFor: string;
  hintId: string;
  errorId: string;
  children: ReactNode;
  className?: string;
}

function FieldWrapper({
  label,
  hint,
  error,
  required,
  htmlFor,
  hintId,
  errorId,
  children,
  className = "",
}: FieldWrapperProps) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label
          htmlFor={htmlFor}
          className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted"
        >
          {label}
          {required && (
            <span className="ml-1 text-ember-text" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      {children}
      {error ? (
        <p
          id={errorId}
          role="alert"
          className="font-sans text-xs text-status-danger"
        >
          {error}
        </p>
      ) : (
        hint && (
          <p id={hintId} className="font-sans text-xs text-muted">
            {hint}
          </p>
        )
      )}
    </div>
  );
}

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  leftIcon?: ReactNode;
  rightSlot?: ReactNode;
  containerClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    label,
    hint,
    error,
    leftIcon,
    rightSlot,
    required,
    id,
    className = "",
    containerClassName = "",
    ...props
  },
  ref
) {
  const autoId = useId();
  const fieldId = id || autoId;
  const hintId = `${fieldId}-hint`;
  const errorId = `${fieldId}-error`;
  const describedBy = error ? errorId : hint ? hintId : undefined;

  return (
    <FieldWrapper
      label={label}
      hint={hint}
      error={error}
      required={required}
      htmlFor={fieldId}
      hintId={hintId}
      errorId={errorId}
      className={containerClassName}
    >
      <div className="relative flex items-center">
        {leftIcon && (
          <span
            className="pointer-events-none absolute left-3.5 text-muted"
            aria-hidden="true"
          >
            {leftIcon}
          </span>
        )}
        <input
          ref={ref}
          id={fieldId}
          required={required}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={describedBy}
          className={`h-11 w-full border bg-inset px-3.5 text-sm text-ink placeholder:text-muted transition-colors focus:border-ember focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 ${
            error ? "border-status-danger" : "border-hairline"
          } ${leftIcon ? "pl-10" : ""} ${rightSlot ? "pr-10" : ""} ${className}`}
          {...props}
        />
        {rightSlot && (
          <span className="absolute right-2.5 flex items-center">
            {rightSlot}
          </span>
        )}
      </div>
    </FieldWrapper>
  );
});

export interface SelectOption {
  label: string;
  value: string;
  disabled?: boolean;
}

export interface SelectFieldProps
  extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  hint?: string;
  error?: string;
  options: SelectOption[];
  placeholder?: string;
  containerClassName?: string;
}

export const SelectField = forwardRef<HTMLSelectElement, SelectFieldProps>(
  function SelectField(
    {
      label,
      hint,
      error,
      options,
      placeholder,
      required,
      id,
      className = "",
      containerClassName = "",
      ...props
    },
    ref
  ) {
    const autoId = useId();
    const fieldId = id || autoId;
    const hintId = `${fieldId}-hint`;
    const errorId = `${fieldId}-error`;
    const describedBy = error ? errorId : hint ? hintId : undefined;

    return (
      <FieldWrapper
        label={label}
        hint={hint}
        error={error}
        required={required}
        htmlFor={fieldId}
        hintId={hintId}
        errorId={errorId}
        className={containerClassName}
      >
        <select
          ref={ref}
          id={fieldId}
          required={required}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={describedBy}
          className={`h-11 w-full border bg-inset px-3.5 text-sm text-ink transition-colors focus:border-ember focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 ${
            error ? "border-status-danger" : "border-hairline"
          } ${className}`}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value} disabled={opt.disabled}>
              {opt.label}
            </option>
          ))}
        </select>
      </FieldWrapper>
    );
  }
);

export interface TextareaFieldProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  hint?: string;
  error?: string;
  containerClassName?: string;
}

export const TextareaField = forwardRef<
  HTMLTextAreaElement,
  TextareaFieldProps
>(function TextareaField(
  {
    label,
    hint,
    error,
    required,
    id,
    rows = 4,
    className = "",
    containerClassName = "",
    ...props
  },
  ref
) {
  const autoId = useId();
  const fieldId = id || autoId;
  const hintId = `${fieldId}-hint`;
  const errorId = `${fieldId}-error`;
  const describedBy = error ? errorId : hint ? hintId : undefined;

  return (
    <FieldWrapper
      label={label}
      hint={hint}
      error={error}
      required={required}
      htmlFor={fieldId}
      hintId={hintId}
      errorId={errorId}
      className={containerClassName}
    >
      <textarea
        ref={ref}
        id={fieldId}
        rows={rows}
        required={required}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={describedBy}
        className={`w-full border bg-inset p-3.5 text-sm text-ink placeholder:text-muted transition-colors focus:border-ember focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 ${
          error ? "border-status-danger" : "border-hairline"
        } ${className}`}
        {...props}
      />
    </FieldWrapper>
  );
});

export interface CheckboxFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: ReactNode;
  description?: string;
  error?: string;
}

export const CheckboxField = forwardRef<HTMLInputElement, CheckboxFieldProps>(
  function CheckboxField(
    { label, description, error, id, className = "", ...props },
    ref
  ) {
    const autoId = useId();
    const fieldId = id || autoId;
    const errorId = `${fieldId}-error`;

    return (
      <div className={`flex flex-col gap-1 ${className}`}>
        <label
          htmlFor={fieldId}
          className="inline-flex cursor-pointer items-start gap-3 select-none"
        >
          <input
            ref={ref}
            id={fieldId}
            type="checkbox"
            aria-invalid={Boolean(error) || undefined}
            aria-describedby={error ? errorId : undefined}
            className="mt-0.5 h-4 w-4 shrink-0 border border-hairline bg-inset accent-[var(--accent)]"
            {...props}
          />
          <span className="flex flex-col">
            <span className="text-sm text-ink">{label}</span>
            {description && (
              <span className="text-xs text-muted">{description}</span>
            )}
          </span>
        </label>
        {error && (
          <p
            id={errorId}
            role="alert"
            className="pl-7 text-xs text-status-danger"
          >
            {error}
          </p>
        )}
      </div>
    );
  }
);
