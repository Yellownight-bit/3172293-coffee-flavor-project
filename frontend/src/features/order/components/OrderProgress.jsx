// Componente OrderProgress
// Barra de avance de la orden (de Abierta a Pagada) para ver de un vistazo en qué paso va.
// - Lista ordenada; el paso actual lleva aria-current="step".
// - En móvil los nombres de los pasos se ocultan (quedan para el lector de pantalla)
//   y se muestra "Paso X de 5" con el estado actual.
// - Cancelada: muestra un aviso en lugar de la barra.
import { Ban, Check } from "lucide-react";
import { ORDER_STATUS } from "../constants/orderStatus";

const { OPEN, PREPARING, READY, DELIVERED, PAID, CANCELLED } = ORDER_STATUS;

const STEPS = [OPEN, PREPARING, READY, DELIVERED, PAID];

export default function OrderProgress({ status }) {
  if (status === CANCELLED) {
    return (
      <p className="flex items-center gap-2 rounded-xl border border-error bg-error-soft px-4 py-3 text-medium font-semibold text-error">
        <Ban aria-hidden="true" className="size-5 shrink-0" />
        Orden cancelada
      </p>
    );
  }

  const current = STEPS.indexOf(status);

  return (
    <div>
      <p className="mb-2 text-small text-text-secondary sm:hidden">
        Paso {current + 1} de {STEPS.length}:{" "}
        <span className="font-semibold text-text-primary">{status}</span>
      </p>

      <ol aria-label="Avance de la orden" className="grid grid-cols-5 gap-1">
        {STEPS.map((step, index) => {
          const isDone = index < current;
          const isCurrent = index === current;

          return (
            <li key={step} aria-current={isCurrent ? "step" : undefined} className="min-w-0">
              <span
                aria-hidden="true"
                className={`block h-1 rounded-full ${index <= current ? "bg-brand" : "bg-border-soft"}`}
              />

              <span
                className={`
                  sr-only sm:not-sr-only sm:mt-2 sm:flex sm:items-center sm:gap-1 text-small
                  ${isCurrent ? "font-semibold text-text-primary" : "text-text-secondary"}
                `}
              >
                {isDone && <Check aria-hidden="true" className="size-3.5 shrink-0 text-brand-strong" />}
                <span className="truncate">{step}</span>
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
