// Estados de una orden y quién puede pasarla de uno a otro
export const ORDER_STATUS = {
  OPEN: "Abierta",
  PREPARING: "En preparación",
  READY: "Lista para entregar",
  DELIVERED: "Entregada",
  PAID: "Pagada",
  CANCELLED: "Cancelada",
};

const { OPEN, PREPARING, READY, DELIVERED, PAID, CANCELLED } = ORDER_STATUS;

export const PAYMENT_METHODS = ["Efectivo", "Tarjeta", "Transferencia"];

// Con tarjeta se pide la franquicia y con transferencia el banco o la app
export const PAYMENT_PROVIDERS = {
  Tarjeta: ["Visa", "Mastercard", "American Express", "Otra"],
  Transferencia: ["Nequi", "Daviplata", "Bancolombia", "Otro"],
};

// Para cada estado: los estados siguientes permitidos y el permiso que exige cada paso
export const ORDER_TRANSITIONS = {
  [OPEN]: { [PREPARING]: "prepare_order", [CANCELLED]: "cancel_order" },
  [PREPARING]: { [READY]: "prepare_order", [CANCELLED]: "cancel_order" },
  [READY]: { [DELIVERED]: "deliver_order", [CANCELLED]: "cancel_order" },
  [DELIVERED]: { [PAID]: "charge_order", [CANCELLED]: "cancel_order" },
  [PAID]: {},
  [CANCELLED]: {},
};
