
import { orderRepository } from "./order.repository.js";
import {
  ORDER_STATUS,
  ORDER_TRANSITIONS,
  PAYMENT_METHODS,
  PAYMENT_PROVIDERS,
} from "./orderStatus.js";

// Número de aprobación del datáfono o referencia del comprobante
const PAYMENT_REFERENCE_REGEX = /^[A-Za-z0-9-]{4,30}$/;
import { accessService } from "../access/access.service.js";
import { tableService } from "../tables/table.service.js";
import { AppError } from "../../utils/AppError.js";

export const orderService = {
  async createOrder(data, user) {
    await tableService.ensureTableAvailable(data.tableNumber);

    const orderData = { ...data, createdBy: user.id };

    if (user.rol?.toLowerCase().trim() === "mesero") {
      orderData.waiter = user.id;
    }

    return await orderRepository.create(orderData);
  },

  async getAllOrders() {
    const orders = await orderRepository.findAll();

    return orders;
  },

  async getKitchenOrders() {
    return await orderRepository.findKitchenOrders();
  },

  async getOrderProducts() {
    return await orderRepository.findOrderProducts();
  },

  async getWaiters() {
    return await orderRepository.findWaiters();
  },

  async getTables() {
    return await tableService.getActiveTables();
  },

  // El mesero responsable se asigna al crear y no cambia al editar
  async updateOrder(id, data) {
    const order = await orderRepository.findById(id);

    if (!order) {
      return null;
    }

    if (order.status !== ORDER_STATUS.OPEN) {
      throw new AppError(
        `Solo se pueden editar órdenes abiertas. Esta orden está "${order.status}".`,
        409
      );
    }

    await tableService.ensureTableAvailable(data.tableNumber);

    return await orderRepository.update(id, data);
  },

  // Valida el paso siguiente y que el usuario tenga el permiso de ese paso
  async changeOrderStatus(id, nextStatus, user, reason) {
    const order = await orderRepository.findById(id);

    if (!order) {
      return null;
    }

    if (nextStatus === ORDER_STATUS.PAID) {
      throw new AppError(
        "El pago se registra con el cobro de la orden, no cambiando el estado.",
        409
      );
    }

    const permission = ORDER_TRANSITIONS[order.status]?.[nextStatus];

    if (!permission) {
      throw new AppError(
        `No se puede pasar una orden de "${order.status}" a "${nextStatus}".`,
        409
      );
    }

    const allowed = await accessService.hasPermission(user.id, permission);

    if (!allowed) {
      throw new AppError("No tiene permisos para realizar esta acción.", 403);
    }

    const cleanReason = typeof reason === "string" ? reason.trim() : "";

    if (nextStatus === ORDER_STATUS.CANCELLED && !cleanReason) {
      throw new AppError("Debes indicar el motivo de la cancelación.");
    }

    return await orderRepository.updateStatus({
      id,
      fromStatus: order.status,
      toStatus: nextStatus,
      changedBy: user.id,
      reason: cleanReason || null,
    });
  },

  // Cobro: solo órdenes entregadas; en efectivo se valida el monto y se calcula el cambio,
  // con tarjeta o transferencia se exige el proveedor y la referencia
  async payOrder(id, { paymentMethod, amountReceived, paymentProvider, paymentReference }, user) {
    const order = await orderRepository.findById(id);

    if (!order) {
      return null;
    }

    const allowed = await accessService.hasPermission(user.id, "charge_order");

    if (!allowed) {
      throw new AppError("No tiene permisos para realizar esta acción.", 403);
    }

    if (order.status !== ORDER_STATUS.DELIVERED) {
      throw new AppError(
        `Solo se cobran órdenes entregadas. Esta orden está "${order.status}".`,
        409
      );
    }

    if (!PAYMENT_METHODS.includes(paymentMethod)) {
      throw new AppError("Selecciona un método de pago válido.");
    }

    const total = Number(order.total);
    let received = total;
    let change = 0;
    let provider = null;
    let reference = null;

    if (paymentMethod === "Efectivo") {
      received = Number(amountReceived);

      if (!Number.isFinite(received) || received < total) {
        throw new AppError("El monto recibido no alcanza para cubrir el total.");
      }

      change = Math.round((received - total) * 100) / 100;
    } else {
      provider = String(paymentProvider || "").trim();
      reference = String(paymentReference || "").trim();

      if (!PAYMENT_PROVIDERS[paymentMethod].includes(provider)) {
        throw new AppError(
          paymentMethod === "Tarjeta"
            ? "Selecciona la franquicia de la tarjeta."
            : "Selecciona el banco o la app de la transferencia."
        );
      }

      if (!PAYMENT_REFERENCE_REGEX.test(reference)) {
        throw new AppError(
          "La referencia debe tener entre 4 y 30 letras, números o guiones."
        );
      }
    }

    return await orderRepository.registerPayment({
      id,
      paymentMethod,
      amountReceived: received,
      changeGiven: change,
      paymentProvider: provider,
      paymentReference: reference,
      cashierId: user.id,
    });
  },
};
