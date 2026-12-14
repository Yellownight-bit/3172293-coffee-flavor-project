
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

  async getKitchen(req, res) {
    try {
      const orders = await orderService.getKitchenOrders();

      return res.status(200).json(orders);
    } catch (err) {
      return sendError(res, err, "No fue posible cargar las órdenes de cocina.");
    }
  },

  async pay(req, res) {
    try {
      const order = await orderService.payOrder(req.params.id, req.body, req.user);

      if (!order) {
        return res.status(404).json({
          error: "Orden no encontrada",
        });
      }

      return res.status(200).json({
        message: "Pago registrado correctamente",
        order,
      });
    } catch (err) {
      return sendError(res, err, "No fue posible registrar el pago.");
    }
  },

  async getProductOptions(req, res) {
    try {
      const products = await orderService.getOrderProducts();

      return res.status(200).json(products);
    } catch (err) {
      return sendError(res, err, "No fue posible cargar los productos.");
    }
  },

  async getWaiterOptions(req, res) {
    try {
      const waiters = await orderService.getWaiters();

      return res.status(200).json(waiters);
    } catch (err) {
      return sendError(res, err, "No fue posible cargar los meseros.");
    }
  },

  async getTableOptions(req, res) {
    try {
      const tables = await orderService.getTables();

      return res.status(200).json(tables);
    } catch (err) {
      return sendError(res, err, "No fue posible cargar las mesas.");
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
      const { status, reason } = req.body;

      const order = await orderService.changeOrderStatus(
        id,
        status,
        req.user,
        reason
      );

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
