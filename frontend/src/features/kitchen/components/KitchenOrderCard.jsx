import { Clock, MessageSquareWarning } from "lucide-react";
import { Button } from "@/shared";
import { ORDER_NEXT_ACTION, ORDER_STATUS } from "@/features/order/constants/orderStatus";

const parseDishes = (dishes) => {
  if (Array.isArray(dishes)) return dishes;

  try {
    const parsed = JSON.parse(dishes || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const formatElapsed = (since, now) => {
  const minutes = Math.max(0, Math.floor((now - new Date(since).getTime()) / 60000));

  if (minutes < 1) return "Hace menos de 1 min";
  if (minutes < 60) return `Hace ${minutes} min`;

  return `Hace ${Math.floor(minutes / 60)} h ${minutes % 60} min`;
};

export default function KitchenOrderCard({ order, now, canPrepare, busy, onAdvance }) {
  const dishes = parseDishes(order.dishes);
  const nextAction = ORDER_NEXT_ACTION[order.status];
  const showAction =
    canPrepare && nextAction?.permission === "prepare_order";

  return (
    <li className="flex flex-col gap-3 rounded-xl border border-border-soft bg-surface p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-body font-heading text-text-primary">
            Mesa {order.table_number}
          </p>
          <p className="text-small text-text-secondary">
            Orden #{order.id} · {order.waiter_name || "Sin mesero"}
          </p>
        </div>

        <span className="inline-flex shrink-0 items-center gap-1 text-small text-text-secondary">
          <Clock aria-hidden="true" className="size-4" />
          {formatElapsed(order.status_since, now)}
        </span>
      </div>

      <ul className="flex flex-col gap-1 border-t border-border-soft pt-3">
        {dishes.map((dish, index) => (
          <li key={`${dish.productId}-${index}`} className="flex gap-2 text-medium text-text-primary">
            <span className="font-semibold">{dish.quantity} ×</span>
            <span className="min-w-0">{dish.productName || `Producto #${dish.productId}`}</span>
          </li>
        ))}
      </ul>

      {order.observations && (
        <p className="flex gap-2 rounded-lg border border-border bg-brand-subtle px-3 py-2 text-medium text-text-primary">
          <MessageSquareWarning aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-strong" />
          <span>
            <span className="sr-only">Observación: </span>
            {order.observations}
          </span>
        </p>
      )}

      {showAction && (
        <Button
          variant="primary"
          type="button"
          onClick={() => onAdvance(order)}
          disabled={busy}
          className="w-full"
        >
          {busy ? "Guardando..." : nextAction.label}
        </Button>
      )}

      {order.status === ORDER_STATUS.READY && (
        <p className="text-small text-text-secondary">Esperando al mesero.</p>
      )}
    </li>
  );
}
