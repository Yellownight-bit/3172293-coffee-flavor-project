// Estados de una orden: deben coincidir con backend/src/features/orders/orderStatus.js
export const ORDER_STATUS = {
  OPEN: "Abierta",
  PREPARING: "En preparación",
  READY: "Lista para entregar",
  DELIVERED: "Entregada",
  PAID: "Pagada",
  CANCELLED: "Cancelada",
};

const { OPEN, PREPARING, READY, DELIVERED, PAID, CANCELLED } = ORDER_STATUS;

export const ORDER_STATUS_LIST = [OPEN, PREPARING, READY, DELIVERED, PAID, CANCELLED];

// Mientras la orden esté en uno de estos estados, la mesa sigue ocupada
export const ACTIVE_ORDER_STATUSES = [OPEN, PREPARING, READY, DELIVERED];

export const isActiveOrder = (status) => ACTIVE_ORDER_STATUSES.includes(status);

// Color del punto de estado (solo tokens)
export const ORDER_STATUS_DOT = {
  [OPEN]: "bg-info",
  [PREPARING]: "bg-warning",
  [READY]: "bg-brand",
  [DELIVERED]: "bg-accent",
  [PAID]: "bg-success",
  [CANCELLED]: "bg-border-strong",
};

// Siguiente paso de cada estado y el permiso que lo habilita
export const ORDER_NEXT_ACTION = {
  [OPEN]: { status: PREPARING, label: "Iniciar preparación", permission: "prepare_order" },
  [PREPARING]: { status: READY, label: "Marcar como lista", permission: "prepare_order" },
  [READY]: { status: DELIVERED, label: "Marcar como entregada", permission: "deliver_order" },
  [DELIVERED]: { status: PAID, label: "Registrar pago", permission: "charge_order" },
};

export const canCancelOrder = (status) => isActiveOrder(status);

// Métodos de pago: deben coincidir con PAYMENT_METHODS del backend
export const PAYMENT_METHODS = ["Efectivo", "Tarjeta", "Transferencia"];
export const CASH = "Efectivo";
