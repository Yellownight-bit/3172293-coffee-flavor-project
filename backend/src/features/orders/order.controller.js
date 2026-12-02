
import { orderService } from "./order.service.js";
import { sendError } from "../../utils/sendError.js";

export const orderController = {
  async create(req, res) {
    try {
      const order = await orderService.createOrder(
        req.body,
        req.user
      );

      return res.status(201).json({
        message: "Orden creada correctamente",
        orderId: order.id,
        total: order.total,
        dishes: order.dishes,
      });
    } catch (err) {
      return sendError(res, err, "No fue posible crear la orden.");
    }
  },

  async getAll(req, res) {
    try {
      const orders = await orderService.getAllOrders();

      return res.status(200).json(orders);
    } catch (err) {
      return sendError(res, err, "No fue posible cargar las órdenes.");
    }
  },

  async update(req, res) {
    try {
      const { id } = req.params;

      const order = await orderService.updateOrder(
        id,
        req.body,
        req.user
      );

      if (!order) {
        return res.status(404).json({
          error: "Orden no encontrada",
        });
      }

      return res.status(200).json({
        message: "Orden actualizada correctamente",
        order,
      });
    } catch (err) {
      return sendError(res, err, "No fue posible actualizar la orden.");
    }
  },

  async updateStatus(req, res) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!["Abierta", "Pagada"].includes(status)) {
        return res.status(400).json({
          error: "El estado debe ser Abierta o Pagada.",
        });
      }

      const order = await orderService.updateOrderStatus(id, status);

      if (!order) {
        return res.status(404).json({
          error: "Orden no encontrada",
        });
      }

      return res.status(200).json({
        message: "Estado de la orden actualizado correctamente",
        order,
      });
    } catch (err) {
      return sendError(res, err, "No fue posible cambiar el estado de la orden.");
    }
  },
};
