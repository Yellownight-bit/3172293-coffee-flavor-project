// Componente ViewModeToggle
// Botones segmentados para elegir cómo se ven los productos: lista o tarjetas pequeñas, medianas o grandes.
// - Cada botón lleva aria-pressed; en móvil solo se ve el ícono (el nombre queda en aria-label).
// - Área táctil de 48 px y foco visible con el anillo del sistema.

const VIEW_MODES = [
  { id: "list", label: "Lista" },
  { id: "small", label: "Pequeños" },
  { id: "medium", label: "Medianos" },
  { id: "large", label: "Grandes" },
];

// Íconos simples dibujados en SVG (sin dependencias)
function ViewIcon({ type }) {
  const columns = { small: 3, medium: 2, large: 1 }[type];

  if (!columns) {
    return (
      <svg viewBox="0 0 20 20" className="size-4" fill="currentColor" aria-hidden="true">
        <rect x="2" y="3" width="16" height="3" rx="1" />
        <rect x="2" y="8.5" width="16" height="3" rx="1" />
        <rect x="2" y="14" width="16" height="3" rx="1" />
      </svg>
    );
  }

  const gap = 2;
  const size = (16 - gap * (columns - 1)) / columns;
  const cells = [];

  for (let row = 0; row < columns; row += 1) {
    for (let col = 0; col < columns; col += 1) {
      cells.push(
        <rect
          key={`${row}-${col}`}
          x={2 + col * (size + gap)}
          y={2 + row * (size + gap)}
          width={size}
          height={size}
          rx="1"
        />
      );
    }
  }

  return (
    <svg viewBox="0 0 20 20" className="size-4" fill="currentColor" aria-hidden="true">
      {cells}
    </svg>
  );
}

export default function ViewModeToggle({
  value,
  onChange,
  ariaLabel = "Tamaño de los productos",
}) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="flex shrink-0 gap-1 rounded-full border border-border-soft bg-surface p-1"
    >
      {VIEW_MODES.map((mode) => {
        const isActive = value === mode.id;

        return (
          <button
            key={mode.id}
            type="button"
            title={mode.label}
            aria-label={mode.label}
            aria-pressed={isActive}
            onClick={() => onChange(mode.id)}
            className={`
              relative flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full px-3
              text-small font-semibold transition-colors
              before:absolute before:-inset-1 before:content-['']
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring
              focus-visible:ring-offset-2 focus-visible:ring-offset-background
              ${isActive
                ? "bg-brand-strong text-on-brand"
                : "text-text-secondary hover:bg-brand-subtle"}
            `}
          >
            <ViewIcon type={mode.id} />
            <span aria-hidden="true" className="hidden md:inline">
              {mode.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
