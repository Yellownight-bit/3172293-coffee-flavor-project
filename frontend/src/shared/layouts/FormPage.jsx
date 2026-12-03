// Componente FormPage

import { useId, useState } from "react";
import { ArrowLeft } from "lucide-react";
import Button from "../components/Button";

// Tarjeta interna de los paneles
const PANEL = "rounded-xl border border-border-soft bg-panel p-5 sm:p-6";

export default function FormPage({
  title,
  description,
  icon: Icon,          // Componente de ícono de lucide-react, ej. UserPlus
  onBack,             // Función del botón "Atrás" (puede pedir confirmación)
  backLabel = "Atrás",
  actions,            // Botones de la cabecera (Cancelar / Guardar)
  children,
}) {
  return (
    <div className="p-4 sm:p-6">
      <section
        aria-labelledby="form-page-title"
        className="mx-auto w-full max-w-6xl min-w-0 rounded-2xl border border-border-soft bg-panel p-4 text-text-primary shadow-lg sm:p-6"
      >
        {onBack && (
          <Button variant="cancel" size="sm" onClick={onBack}>
            <ArrowLeft aria-hidden="true" className="size-4" />
            {backLabel}
          </Button>
        )}

        <header className="mb-6 mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            {Icon && (
              <div
                aria-hidden="true"
                className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-strong"
              >
                <Icon className="size-6" />
              </div>
            )}

            <div className="min-w-0">
              <h1 id="form-page-title" className="text-title font-heading">
                {title}
              </h1>

              {description && (
                <p className="mt-1 text-medium text-text-secondary">{description}</p>
              )}
            </div>
          </div>

          {actions && (
            <div className="flex flex-col-reverse gap-3 sm:shrink-0 sm:flex-row">
              {actions}
            </div>
          )}
        </header>

        {children}
      </section>
    </div>
  );
}

// Distribución del formulario.
// - Con `media` o `side`: dos paneles. Izquierda (5/12): la imagen y debajo lo
//   que identifica o administra el registro (rol, estado…). Derecha (7/12): los campos.
//   En tableta y móvil la izquierda va arriba.
// - Sin ellos: un solo panel con los campos (ej. órdenes).
// - reverse: en escritorio el panel de 5/12 pasa a la derecha (ej. acciones de una orden);
//   en móvil sigue arriba.
export function FormLayout({ media, side, reverse = false, children }) {
  if (!media && !side) {
    return <div className={`${PANEL} space-y-6`}>{children}</div>;
  }

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
      <div className={`min-w-0 space-y-6 lg:col-span-5 ${reverse ? "lg:order-last" : ""}`}>
        {media && <div className={PANEL}>{media}</div>}
        {side && <div className={`${PANEL} space-y-5`}>{side}</div>}
      </div>

      <div className={`${PANEL} min-w-0 space-y-8 lg:col-span-7`}>{children}</div>
    </div>
  );
}

// Grupo de campos con rótulo compacto. El lector de pantalla anuncia la región con su h2.
// Los campos van en 2 columnas desde 640 px; para ocupar todo el ancho,
// el campo usa className="sm:col-span-2".
export function FormSection({ title, description, children }) {
  const titleId = useId();

  return (
    <section aria-labelledby={titleId} className="space-y-4">
      <div>
        <h2
          id={titleId}
          className="text-small font-semibold uppercase tracking-wide text-text-secondary"
        >
          {title}
        </h2>

        {description && (
          <p className="mt-1 text-small text-text-muted">{description}</p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2">{children}</div>
    </section>
  );
}

// Fila de botones al final de un formulario (Cancelar / Guardar).
// En móvil quedan en columna con la acción principal arriba.
export function FormActions({ children }) {
  return (
    <div className="flex flex-col-reverse gap-3 border-t border-border-soft pt-6 sm:flex-row sm:justify-end">
      {children}
    </div>
  );
}

// ================== VISTAS DE DETALLE ==================
// Se usan dentro de FormLayout: DetailMedia en `media`, DetailStatus en `side`
// y DetailSection (con filas DetailItem) en el panel de datos.

// Imagen 1:1 del registro con su nombre. Si no hay imagen o no carga, muestra las iniciales.
export function DetailMedia({ imageUrl, alt, title, subtitle }) {
  const [imageError, setImageError] = useState(false);

  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <div className="flex aspect-square w-full max-w-60 items-center justify-center overflow-hidden rounded-xl bg-panel-muted">
        {imageUrl && !imageError ? (
          <img
            src={imageUrl}
            alt={alt}
            className="h-full w-full object-cover"
            onError={() => setImageError(true)}
          />
        ) : (
          <span aria-hidden="true" className="text-display font-heading uppercase text-text-secondary">
            {title?.trim().slice(0, 2)}
          </span>
        )}
      </div>

      <div>
        <h2 className="text-subtitle font-heading text-text-primary">{title}</h2>

        {subtitle && (
          <p className="mt-1 text-medium text-text-secondary">{subtitle}</p>
        )}
      </div>
    </div>
  );
}

// Estado del registro. Con children (ej. StatusSwitch) se puede cambiar;
// sin children se muestra solo como punto de color y texto.
export function DetailStatus({ active, activeText, inactiveText, children }) {
  const text = active ? activeText : inactiveText;

  return (
    <div className="flex min-h-12 items-center justify-between gap-4">
      <div>
        <p className="text-medium font-semibold text-text-primary">Estado</p>
        {children && <p className="text-small text-text-secondary">{text}</p>}
      </div>

      {children || (
        <span className="inline-flex items-center gap-2 text-medium text-text-primary">
          <span
            aria-hidden="true"
            className={`size-2.5 rounded-full ${active ? "bg-success" : "bg-border-strong"}`}
          />
          {text}
        </span>
      )}
    </div>
  );
}

// Grupo de datos con rótulo compacto (mismo estilo que FormSection).
export function DetailSection({ title, children }) {
  const titleId = useId();

  return (
    <section aria-labelledby={titleId}>
      <h2
        id={titleId}
        className="text-small font-semibold uppercase tracking-wide text-text-secondary"
      >
        {title}
      </h2>

      <div className="mt-2">{children}</div>
    </section>
  );
}