// Componente Textarea

import { useId } from "react";

export default function Textarea({
  label,
  error,
  htmlFor,
  rows = 4,
  maxLength,
  value = "",
  className = "",
  ...props
}) {
  // El id conecta el label con el campo. Si la vista no envía htmlFor ni name, se genera uno único.
  const autoId = useId();
  const textareaId = htmlFor ?? props.name ?? autoId;
  const errorId = `${textareaId}-error`;
  const counterId = `${textareaId}-counter`;

  // Si no hay label visible, el lector de pantalla usa el aria-label o el placeholder.
  const ariaLabel = label ? undefined : (props["aria-label"] ?? props.placeholder);

  const describedBy =
    [error && errorId, maxLength && counterId].filter(Boolean).join(" ") || undefined;

  const length = String(value ?? "").length;

  return (
    <div className={`w-full min-w-0 ${className}`}>
      {label && (
        <label
          htmlFor={textareaId}
          className="mb-1 block text-small text-text-secondary"
        >
          {label}
        </label>
      )}

      <textarea
        {...props}
        id={textareaId}
        value={value}
        rows={rows}
        maxLength={maxLength}
        aria-label={ariaLabel}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={`
          min-h-24
          w-full
          resize-y
          rounded-sm
          border
          bg-panel
          px-4
          py-3
          text-body
          text-text-primary
          placeholder:text-text-muted
          transition-colors
          focus:outline-none
          focus:ring-1
          disabled:cursor-not-allowed
          disabled:bg-panel-muted
          disabled:text-text-muted
          ${
            error
              ? "border-error focus:ring-error"
              : "border-border enabled:hover:border-border-strong focus:border-focus-border focus:ring-focus-border"
          }
        `}
      />

      {(error || maxLength) && (
        <div className="mt-1 flex items-start justify-between gap-2">
          {error && (
            <p id={errorId} role="alert" className="text-small text-error">
              {error}
            </p>
          )}

          {maxLength && (
            <p id={counterId} className="ml-auto shrink-0 text-small text-text-secondary">
              {length} / {maxLength}
            </p>
          )}
        </div>
      )}
    </div>
  );
}