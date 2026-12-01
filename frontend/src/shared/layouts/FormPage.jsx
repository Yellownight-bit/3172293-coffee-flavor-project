// Componente FormPage
// Marco común de los formularios de crear y editar (usuarios, productos,
// inventario, proveedores y órdenes).
// - Colores solo con tokens: la misma tarjeta bg-panel/80 de las listas y el detalle.
// - "Atrás" en la parte de arriba, dentro del flujo (sin absolute).
// - Un solo h1 por pantalla, con ícono lucide (decorativo) en lugar de emoji.
// Piezas del mismo archivo:
// - FormLayout: plantilla B (columna lateral + secciones) o A (solo secciones).
// - FormSection: grupo de campos con título h2 (24 px entre campos, MD3).
// - FormActions: fila de botones final.
// Se importa Button desde su archivo (no desde "@/shared") para no crear un ciclo de imports.
import { useId } from "react";
import { ArrowLeft } from "lucide-react";
import Button from "../components/Button";

export default function FormPage({
  title,
  description,
  icon: Icon,          // Componente de ícono de lucide-react, ej. UserPlus
  onBack,             // Función del botón "Atrás" (puede pedir confirmación)
  backLabel = "Atrás",
  children,
}) {
  return (
    <div className="p-4 sm:p-6">
      <section
        aria-labelledby="form-page-title"
        className="mx-auto w-full max-w-6xl min-w-0 rounded-2xl border border-panel/40 bg-panel/80 p-4 text-text-primary shadow-lg backdrop-blur-md sm:p-8"
      >
        {onBack && (
          <Button variant="cancel" size="sm" onClick={onBack} className="gap-2">
            <ArrowLeft aria-hidden="true" className="size-4" />
            {backLabel}
          </Button>
        )}

        <header className="mb-8 mt-6 flex items-center gap-3 border-b border-border-soft pb-4">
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
        </header>

        {children}
      </section>
    </div>
  );
}

// Distribución del formulario.
// - Con `aside` (plantilla B): columna lateral (foto, rol, estado…) a la izquierda
//   desde 1024 px y arriba en móvil; las secciones ocupan las otras 2 columnas.
// - Sin `aside` (plantilla A): solo las secciones apiladas.
// 40 px entre secciones para que cada grupo se lea como un bloque.
export function FormLayout({ aside, children }) {
  if (!aside) {
    return <div className="space-y-10">{children}</div>;
  }

  return (
    <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-3">
      <div className="min-w-0 space-y-6 rounded-xl border border-border-soft bg-panel-muted p-6">
        {aside}
      </div>

      <div className="min-w-0 space-y-10 lg:col-span-2">{children}</div>
    </div>
  );
}

// Grupo de campos con título. El lector de pantalla anuncia la región con su h2.
// Los campos van en 2 columnas desde 640 px; para ocupar todo el ancho,
// el campo usa className="sm:col-span-2".
export function FormSection({ title, description, children }) {
  const titleId = useId();

  return (
    <section aria-labelledby={titleId} className="space-y-6">
      <div className="border-b border-border-soft pb-2">
        <h2 id={titleId} className="text-subtitle font-heading">
          {title}
        </h2>

        {description && (
          <p className="mt-1 text-small text-text-secondary">{description}</p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">{children}</div>
    </section>
  );
}

// Fila de botones al final del formulario (Cancelar / Guardar).
// En móvil quedan en columna con la acción principal arriba.
export function FormActions({ children }) {
  return (
    <div className="flex flex-col-reverse gap-3 border-t border-border-soft pt-6 sm:flex-row sm:justify-end">
      {children}
    </div>
  );
}