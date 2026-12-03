// Componente PageMessage
// Mensaje centrado para los estados de una vista: cargando, sin resultados o error.
// - loading: ícono giratorio anunciado al lector de pantalla (role="status");
//   respeta "reducir movimiento".
// - Con onAction muestra un botón (ej. volver al listado).
import { LoaderCircle } from "lucide-react";
import Button from "./Button";

export default function PageMessage({
  icon: Icon,          // Ícono de lucide-react; con loading se usa el giratorio
  title,
  description,
  loading = false,
  actionLabel,
  actionIcon: ActionIcon,
  onAction,
}) {
  const StateIcon = loading ? LoaderCircle : Icon;

  return (
    <div
      role={loading ? "status" : undefined}
      className="flex min-h-96 flex-col items-center justify-center gap-4 p-6 text-center"
    >
      {StateIcon && (
        <div
          aria-hidden="true"
          className="flex size-14 items-center justify-center rounded-2xl bg-brand-soft text-brand-strong"
        >
          <StateIcon className={`size-7 ${loading ? "animate-spin motion-reduce:animate-none" : ""}`} />
        </div>
      )}

      <div>
        <p className="text-subtitle font-heading text-text-primary">{title}</p>

        {description && (
          <p className="mt-1 text-medium text-text-secondary">{description}</p>
        )}
      </div>

      {onAction && (
        <Button variant="cancel" size="sm" onClick={onAction}>
          {ActionIcon && <ActionIcon aria-hidden="true" className="size-4" />}
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
