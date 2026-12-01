// Componente FormPage
// Marco común de los formularios de crear y editar (usuarios, productos,
// inventario, proveedores y órdenes).
// - Colores solo con tokens: la misma tarjeta bg-panel/80 de las listas y el detalle.
// - "Atrás" en la parte de arriba, dentro del flujo (sin absolute).
// - Un solo h1 por pantalla, con ícono lucide (decorativo) en lugar de emoji.
// - 24 px entre secciones (MD3).
// Se importa Button desde su archivo (no desde "@/shared") para no crear un ciclo de imports.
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

        <header className="mb-6 mt-6 flex items-center gap-3 border-b border-border-soft pb-4">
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

// Fila de botones al final del formulario (Cancelar / Guardar).
// En móvil quedan en columna con la acción principal arriba.
export function FormActions({ children }) {
  return (
    <div className="flex flex-col-reverse gap-3 border-t border-border-soft pt-6 sm:flex-row sm:justify-end">
      {children}
    </div>
  );
}