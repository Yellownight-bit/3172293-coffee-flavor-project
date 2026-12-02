// Página KitchenPage (módulo Cocina)

import { useCallback, useState } from "react";
import { ChefHat, RefreshCw } from "lucide-react";
import { Button } from "@/shared";
import usePolling from "@/shared/hooks/usePolling";
import usePermissions from "@/features/access/hooks/usePermissions";
import { showUserErrorAlert } from "@/shared/services/alertService";
import {
  getKitchenOrders,
  updateOrderStatus,
} from "@/features/order/services/orderServices";
import {
  ORDER_STATUS,
  ORDER_STATUS_DOT,
  ORDER_NEXT_ACTION,
} from "@/features/order/constants/orderStatus";
import KitchenColumn from "../components/KitchenColumn";
import KitchenOrderCard from "../components/KitchenOrderCard";

const REFRESH_MS = 15000;

const COLUMNS = [
  { status: ORDER_STATUS.OPEN, title: "Pendientes", empty: "No hay órdenes pendientes." },
  { status: ORDER_STATUS.PREPARING, title: "En preparación", empty: "Nada en preparación." },
  { status: ORDER_STATUS.READY, title: "Listas para entregar", empty: "No hay órdenes listas." },
];

export default function KitchenPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const { permissions } = usePermissions(["prepare_order"]);

  const loadOrders = useCallback(async () => {
    try {
      const data = await getKitchenOrders();
      setOrders(data);
      setError("");
      setLastUpdated(new Date());
    } catch (err) {
      console.error("Error al cargar cocina:", err);
      setError(err.message || "No fue posible cargar las órdenes de cocina.");
    } finally {
      setLoading(false);
    }
  }, []);

  usePolling(loadOrders, REFRESH_MS);

  const handleAdvance = async (order) => {
    const nextAction = ORDER_NEXT_ACTION[order.status];

    try {
      setBusyId(order.id);
      await updateOrderStatus(order.id, nextAction.status);
      await loadOrders();
    } catch (err) {
      await showUserErrorAlert({
        title: "No se pudo actualizar la orden",
        text: err.message || "Inténtalo de nuevo en unos segundos.",
      });
      await loadOrders();
    } finally {
      setBusyId(null);
    }
  };

  // Hora de la última carga: el tiempo de cada orden se recalcula en cada actualización
  const now = lastUpdated ? lastUpdated.getTime() : 0;

  return (
    <div className="p-6">
      <div className="rounded-2xl border border-panel/40 bg-panel/80 p-6 text-text-primary shadow-lg backdrop-blur-md">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span
              aria-hidden="true"
              className="flex size-12 items-center justify-center rounded-xl bg-brand-soft text-brand-strong"
            >
              <ChefHat className="size-6" />
            </span>

            <div>
              <h1 className="text-title font-heading">Cocina</h1>
              <p role="status" aria-live="polite" className="text-small text-text-secondary">
                {lastUpdated
                  ? `Actualizado a las ${lastUpdated.toLocaleTimeString("es-CO")} · se actualiza cada 15 s`
                  : "Cargando órdenes..."}
              </p>
            </div>
          </div>

          <Button variant="secondary" type="button" onClick={loadOrders}>
            <RefreshCw aria-hidden="true" className="size-4" />
            Actualizar
          </Button>
        </header>

        {error && (
          <p
            role="alert"
            className="mb-4 rounded-lg border border-error bg-error-soft px-4 py-3 text-medium text-error"
          >
            {error}
          </p>
        )}

        {!loading && (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {COLUMNS.map((column) => {
              const columnOrders = orders.filter((order) => order.status === column.status);

              return (
                <KitchenColumn
                  key={column.status}
                  id={`kitchen-${column.status}`}
                  title={column.title}
                  dotClass={ORDER_STATUS_DOT[column.status]}
                  count={columnOrders.length}
                  emptyText={column.empty}
                >
                  {columnOrders.map((order) => (
                    <KitchenOrderCard
                      key={order.id}
                      order={order}
                      now={now}
                      canPrepare={permissions.prepare_order}
                      busy={busyId === order.id}
                      onAdvance={handleAdvance}
                    />
                  ))}
                </KitchenColumn>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
