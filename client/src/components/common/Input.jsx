import { useId } from 'react';

const field =
  'w-full rounded-sm border bg-white px-3 text-sm placeholder:text-stone/70 focus:border-oak focus:outline-none focus:ring-1 focus:ring-oak';

function Wrapper({ id, label, error, hint, required, className, children }) {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
          {label}
          {required && <span className="text-red-700" aria-hidden="true"> *</span>}
        </label>
      )}
      {children}
      {hint && !error && <p id={`${id}-hint`} className="mt-1 text-xs text-stone">{hint}</p>}
      {error && <p id={`${id}-error`} role="alert" className="mt-1 text-xs text-red-700">{error}</p>}
    </div>
  );
}

const describedBy = (id, error, hint) => (error ? `${id}-error` : hint ? `${id}-hint` : undefined);

export function Input({ label, error, hint, className = '', id, required, ...props }) {
  const auto = useId();
  const inputId = id || auto;
  return (
    <Wrapper id={inputId} {...{ label, error, hint, required, className }}>
      <input
        id={inputId}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy(inputId, error, hint)}
        className={`h-11 ${field} ${error ? 'border-red-600' : 'border-beige'}`}
        {...props}
      />
    </Wrapper>
  );
}

export function Textarea({ label, error, hint, className = '', id, required, rows = 4, ...props }) {
  const auto = useId();
  const inputId = id || auto;
  return (
    <Wrapper id={inputId} {...{ label, error, hint, required, className }}>
      <textarea
        id={inputId}
        rows={rows}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy(inputId, error, hint)}
        className={`py-2.5 ${field} ${error ? 'border-red-600' : 'border-beige'}`}
        {...props}
      />
    </Wrapper>
  );
}

export function Select({ label, error, hint, className = '', id, required, children, ...props }) {
  const auto = useId();
  const inputId = id || auto;
  return (
    <Wrapper id={inputId} {...{ label, error, hint, required, className }}>
      <select
        id={inputId}
        required={required}
        aria-invalid={Boolean(error)}
        className={`h-11 ${field} ${error ? 'border-red-600' : 'border-beige'}`}
        {...props}
      >
        {children}
      </select>
    </Wrapper>
  );
}