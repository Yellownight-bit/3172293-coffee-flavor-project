// Componente CheckboxGroup

import { Checkbox } from "@/shared";

export default function CheckboxGroup({
  label,
  name,
  options = [],
  value = [],
  onChange,
  error,
}) {
  const errorId = `${name}-error`;

  return (
    <fieldset
      className="flex flex-col gap-1"
      aria-describedby={error ? errorId : undefined}
      aria-invalid={error ? true : undefined}
    >
      {/* Título del grupo: mismo estilo que el rótulo de FormSection */}
      <legend className="mb-2 text-small font-semibold uppercase tracking-wide text-text-secondary">
        {label}
      </legend>

      {/* Casillas */}
      <div className="grid grid-cols-2 gap-x-4">
        {options.map((option) => (
          <Checkbox
            key={option.value}
            id={`${name}-${option.value}`}
            name={name}
            value={option.value}
            label={option.label}
            checked={value.includes(option.value)}
            onChange={onChange}
          />
        ))}
      </div>

      {/* Mensaje de error */}
      {error && (
        <p id={errorId} role="alert" className="text-small text-error">
          {error}
        </p>
      )}
    </fieldset>
  );
}